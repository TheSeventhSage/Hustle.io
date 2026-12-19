/**
 * directBookingPayment.js
 *
 * Self-contained module for the new "Book and Pay" flow.
 *
 * Flow:
 *   1. POST /bookings/direct-payment         → booking starts as awaiting_payment
 *   2. POST /bookings/{id}/payment/initialize → returns authorization_url + reference
 *   3. window.location.href = authorization_url → user pays on Paystack hosted page
 *   4. Paystack redirects back to the booking page with ?reference=…
 *   5. useDirectBookingPaymentCallback() runs verify immediately on mount
 *
 * The old /bookings endpoint and runPaymentFlow (inline popup) are untouched.
 * Use this module ONLY when the user explicitly chooses "Book and Pay".
 */

import { useState, useCallback, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../services/api.client.js'
import { storage } from '../../services/storage.js'
import useUIStore from '../../shared/store/ui.store.js'
import { checkoutService, createIdempotencyKey, getErrorReference, getVerifyOutcome, toCheckoutError } from './bookingCheckout.js'
import {
  getPaymentPayload,
  getPaymentStatus,
  isCompletedPaymentStatus,
  getPaymentReferenceFromSearchParams,
  cleanupPaymentSearchParams,
} from '../../shared/utils/paymentFlow.js'

const BOOKINGS_KEY = ['bookings', 'mine']

// ─── Service ──────────────────────────────────────────────────────────────────

/**
 * POST /bookings/direct-payment
 *
 * Response data shape:
 * { booking_id, job_id, conversation_id, status: "awaiting_payment",
 *   payment_initialize_endpoint }
 */
export async function createDirectBookingService(payload) {
  const response = await apiClient('/bookings/direct-payment', {
    method: 'POST',
    body: payload,
  })
  if (response?.error) throw response.error
  return response
}

/**
 * Safely extracts booking_id from the direct booking response.
 * The spec returns { data: { booking_id } } but we also guard
 * against { data: { id } } in case the shape shifts.
 */
export function getDirectBookingId(response) {
  const data = response?.data?.data ?? response?.data ?? {}
  return data.booking_id ?? data.id ?? null
}

// ─── Payment flow ─────────────────────────────────────────────────────────────

/**
 * Initializes payment for a direct booking then hard-redirects to Paystack.
 *
 * Per the API spec: "Frontend/mobile should open: authorization_url"
 * This is NOT the inline popup flow — the user navigates away from the page.
 *
 * Before redirecting we write a payment session to localStorage so that
 * reconcileStoredPayment() can pick up the reference when Paystack returns
 * with ?reference=… in the URL (same mechanism the existing booking flow uses).
 *
 * @param {object}        opts
 * @param {string|number} opts.bookingId
 * @param {object}        [opts.extraSessionData]  merged into stored session
 * @param {Function}      [opts.onAlreadyPaid]     (sync or async) fired when
 *                        the backend already shows a completed payment status
 * @param {Function}      [opts.onError]           (sync or async) fired before
 *                        the function re-throws — use for UI feedback
 *
 * @returns {Promise<{ kind: 'redirected' | 'already_paid', reference?, authUrl?, paymentData? }>}
 */
export async function runDirectPaymentRedirect({
  bookingId,
  insuranceSelected = false,
  forceNew = false,
  extraSessionData = {},
  onAlreadyPaid,
  onNeedsVerification,
  onError,
}) {
  if (!bookingId) {
    const err = new Error('Direct payment requires a valid booking ID.')
    await onError?.(err)
    throw err
  }

  // ── Step 1: initialize payment ───────────────────────────────────────────
  let initResponse
  try {
    initResponse = await apiClient(`/bookings/${bookingId}/payment/initialize`, {
      method: 'POST',
      headers: { 'X-Idempotency-Key': createIdempotencyKey(`booking-${bookingId}`) },
      body: { insurance_selected: Boolean(insuranceSelected), force_new: Boolean(forceNew) },
    })
    if (initResponse?.error) throw toCheckoutError(initResponse, 'Could not start payment. Please try again.')
  } catch (err) {
    const stored = storage.payments.getSession('booking')
    const reference = getErrorReference(err)
      ?? (err?.status === 422 && String(stored?.bookingId) === String(bookingId) ? stored?.reference : null)
    if (reference && onNeedsVerification) {
      storage.payments.setSession('booking', { reference, bookingId, timestamp: Date.now(), needsVerification: true, ...extraSessionData })
      await onNeedsVerification({ reference, message: err.message })
      return { kind: 'needs_verification', reference }
    }
    await onError?.(err)
    throw err
  }

  const paymentData = getPaymentPayload(initResponse)
  const status = getPaymentStatus(paymentData)

  // ── Guard: backend already shows this as paid ────────────────────────────
  if (paymentData?.already_approved || isCompletedPaymentStatus(status)) {
    const reference = paymentData?.reference ?? paymentData?.payment?.payment_gateway_reference ?? null
    if (reference) {
      storage.payments.setSession('booking', {
        reference,
        bookingId,
        timestamp: Date.now(),
        needsVerification: true,
        ...extraSessionData,
      })
    } else {
      storage.payments.clearSession('booking')
    }
    await onAlreadyPaid?.({ initResponse, paymentData, status })
    return { kind: 'already_paid', paymentData }
  }

  const reference = paymentData?.reference
  const authUrl = paymentData?.authorization_url

  // ── Guard: missing reference ─────────────────────────────────────────────
  if (!reference) {
    const err = new Error('Payment initialization returned no reference. Cannot proceed.')
    await onError?.(err)
    throw err
  }

  // ── Guard: missing authorization_url ────────────────────────────────────
  // The spec is explicit: frontend should open authorization_url.
  // access_code alone cannot be used here because this is a redirect flow.
  if (!authUrl) {
    const err = new Error('Payment initialization returned no authorization URL. Cannot redirect.')
    await onError?.(err)
    throw err
  }

  // ── Store session BEFORE redirect ────────────────────────────────────────
  // The page unloads immediately after location.href is set.
  // reconcileStoredPayment() reads this session when Paystack returns.
  storage.payments.setSession('booking', {
    reference,
    bookingId,
    timestamp: Date.now(),
    ...extraSessionData,
  })

  window.location.href = authUrl
  return { kind: 'redirected', reference, authUrl }
}

// ─── React hooks ──────────────────────────────────────────────────────────────

/**
 * Mutation for step 1: create a direct booking.
 *
 * Handles error status codes that are specific to this endpoint:
 *   409 — artisan already booked for the requested time window
 *   403 — caller is not a client (artisan/company accounts cannot book)
 *   422 — request body failed backend validation
 */
export function useCreateDirectBooking() {
  const queryClient = useQueryClient()
  const { toastError } = useUIStore()

  return useMutation({
    mutationFn: (payload) => createDirectBookingService(payload),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: BOOKINGS_KEY })
    },
    onError(err) {
      const status = err?.status ?? err?.statusCode
      if (status === 409) {
        toastError('The provider is already booked for that time window.')
      } else if (status === 403) {
        toastError('Only client accounts can create direct bookings.')
      } else if (status === 422) {
        toastError(err?.message ?? 'Invalid booking details. Please check all required fields.')
      } else {
        toastError(err?.message ?? 'Failed to create booking. Please try again.')
      }
    },
  })
}

function openPaymentCheck(reference) {
  window.location.assign(`/my-hustles?reference=${encodeURIComponent(reference)}`)
}

/**
 * Initializes payment for an existing booking and redirects to Paystack.
 * Known references from already-paid or uncertain attempts go to verification.
 */
export function useDirectBookingPayment() {
  const queryClient = useQueryClient()
  const { toastError, toastInfo } = useUIStore()
  const [isPending, setIsPending] = useState(false)

  const run = useCallback(
    async ({ bookingId, insuranceSelected = false, forceNew = false, extraSessionData = {} } = {}) => {
      setIsPending(true)
      try {
        return await runDirectPaymentRedirect({
          bookingId,
          insuranceSelected,
          forceNew,
          extraSessionData,
          async onAlreadyPaid({ paymentData }) {
            queryClient.invalidateQueries({ queryKey: BOOKINGS_KEY })
            const reference = paymentData?.reference ?? paymentData?.payment?.payment_gateway_reference
            if (reference) openPaymentCheck(reference)
            else toastInfo('This booking has already been paid.')
          },
          async onNeedsVerification({ reference }) {
            openPaymentCheck(reference)
          },
          async onError(err) {
            toastError(err?.message ?? 'Could not start payment. Please try again.')
          },
        })
      } finally {
        setIsPending(false)
      }
    },
    [queryClient, toastError, toastInfo]
  )

  return { run, isPending }
}

// ─── Payment return / verification ────────────────────────────────────────────

/**
 * Runs on the page Paystack returns to. Verifies the stored booking reference.
 * phase: idle | verifying | success | pending | failed | review | error.
 * A pending gateway keeps the reference so checkAgain() can verify it again.
 */
export function useDirectBookingPaymentCallback({ onSuccess, onError } = {}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const { toastSuccess } = useUIStore()
  const [phase, setPhase] = useState('idle')
  const [bookingId, setBookingId] = useState(null)
  const [reference, setReference] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const hasRun = useRef(false)

  const verify = useCallback((ref, session) => {
    setPhase('verifying')
    checkoutService
      .verify(ref)
      .then((data) => {
        queryClient.invalidateQueries({ queryKey: BOOKINGS_KEY })
        if (String(data?.status ?? data?.payment_status ?? '').toLowerCase() === 'approved') {
          storage.payments.clearSession('booking')
          setPhase('success')
          if (!onSuccess) toastSuccess('Payment confirmed! Your booking is active.')
          onSuccess?.({ res: data, pricing: data?.pricing ?? null, reference: ref, bookingId: session?.bookingId ?? data?.booking_id ?? null, providerName: session?.providerName ?? null })
          return
        }
        setPhase('pending')
      })
      .catch((err) => {
        const outcome = getVerifyOutcome(err)
        if (outcome !== 'pending') storage.payments.clearSession('booking')
        setPhase(outcome)
        setErrorMessage(err?.message ?? 'We could not check this payment.')
        onError?.(err)
      })
  }, [onSuccess, onError, queryClient, toastSuccess])

  useEffect(() => {
    if (hasRun.current) return

    const ref = getPaymentReferenceFromSearchParams(searchParams)
    if (!ref) return

    const session = storage.payments.getSession('booking')
    if (!session) return

    hasRun.current = true
    setBookingId(session.bookingId ?? null)
    setReference(ref)
    cleanupPaymentSearchParams(searchParams, setSearchParams)
    verify(ref, session)
  }, []) // intentional — must only fire once on mount

  const checkAgain = useCallback(() => {
    if (reference) verify(reference, storage.payments.getSession('booking') ?? { bookingId })
  }, [reference, bookingId, verify])

  const dismiss = useCallback(() => setPhase('idle'), [])

  return { phase, bookingId, reference, errorMessage, checkAgain, dismiss }
}
