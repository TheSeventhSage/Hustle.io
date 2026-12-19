import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../../services/api.client.js'

const PENDING_GATEWAY = new Set(['pending', 'ongoing', 'processing', 'queued'])
const FAILED_GATEWAY = new Set(['failed', 'declined', 'abandoned'])

export function toCheckoutError(response, fallback = 'Request failed.') {
  const payload = response?.error?.errorData ?? null
  const error = new Error(payload?.message || response?.error?.message || fallback)
  error.status = response?.response?.status ?? response?.error?.response?.status ?? null
  error.payload = payload
  return error
}

export function getErrorReference(error) {
  const reference = error?.payload?.data?.errors?.reference
  return typeof reference === 'string' && reference ? reference : null
}

export function getVerifyOutcome(error) {
  const gateway = String(error?.payload?.data?.errors?.gateway_status ?? '').toLowerCase()
  if (error?.status === 422 && PENDING_GATEWAY.has(gateway)) return 'pending'
  if (error?.status === 422 && FAILED_GATEWAY.has(gateway)) return 'failed'
  if (error?.status === 502) return 'pending'
  if (error?.status === 409) return 'review'
  return 'error'
}

export function createIdempotencyKey(scope) {
  return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${scope}-${Date.now()}`
}

export const checkoutService = {
  async getQuote(kind, id, insuranceSelected) {
    const response = await apiClient(`/${kind}/${id}/payment/quote`, {
      query: insuranceSelected ? { insurance_selected: 1 } : {},
    })
    if (response?.error) throw toCheckoutError(response, 'We could not load the price.')
    return response?.data?.data ?? null
  },

  async verify(reference) {
    const response = await apiClient(`/payments/${encodeURIComponent(reference)}/verify`, { method: 'POST', body: {} })
    if (response?.error) throw toCheckoutError(response, 'We could not check this payment.')
    return response?.data?.data ?? null
  },

  async abandon(reference) {
    const response = await apiClient(`/payments/${encodeURIComponent(reference)}/abandon`, {
      method: 'POST',
      headers: { 'X-Idempotency-Key': createIdempotencyKey('abandon') },
      body: {},
    })
    if (response?.error) throw toCheckoutError(response, 'We could not cancel this checkout.')
    return response?.data?.data ?? null
  },
}

export function usePaymentQuote({ kind = 'bookings', id, insuranceSelected = false, enabled = true }) {
  return useQuery({
    queryKey: ['payment-quote', kind, id, Boolean(insuranceSelected)],
    queryFn: () => checkoutService.getQuote(kind, id, insuranceSelected),
    enabled: Boolean(id) && enabled,
    staleTime: 0,
    retry: false,
  })
}
