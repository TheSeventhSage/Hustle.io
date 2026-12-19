import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import useAuthStore from '../../auth/auth.store.js'
import { normalizeAccountRole } from '../../auth/authRole.js'
import { getDirectBookingId, useCreateDirectBooking, useDirectBookingPayment } from '../../booking/directBookingPayment.js'
import {
  CUSTOMER_BOOKING_KEYS,
  useBookingQuote,
  useCustomerProvider,
  useCustomerService,
  usePrepareBooking,
} from '../customerBooking.hooks.js'
import {
  buildBookingPath,
  clearBookingDraft,
  createBookingDraft,
  loadBookingDraft,
  saveBookingDraft,
} from '../customerBooking.draft.js'
import {
  BOOKING_STEPS,
  buildBookingPayload,
  buildDirectBookingPayload,
  getBookingErrorMessage,
  getErrorStatus,
  getFurthestStep,
  getSlotDurationMinutes,
  toZonedWallTime,
} from '../customerBooking.utils.js'
import { BookingShell, Card, CardTitle, PrimaryButton } from '../components/BookingUI.jsx'
import { BookingStepper } from '../components/BookingStepper.jsx'
import { BookingSummary, ProviderIdentity } from '../components/BookingSummary.jsx'
import { ServiceStep } from '../components/ServiceStep.jsx'
import { ScheduleStep } from '../components/ScheduleStep.jsx'
import { LocationStep } from '../components/LocationStep.jsx'
import { ReviewStep } from '../components/ReviewStep.jsx'
import { usePaymentQuote } from '../../booking/bookingCheckout.js'

const stepIndex = (key) => BOOKING_STEPS.findIndex((step) => step.key === key)

// Restore a saved draft for this service (reload, or return from login),
// never letting it sit on a step its data doesn't support.
function initDraft(serviceId, resume, isAuthenticated) {
  const stored = loadBookingDraft()
  if (!stored || String(stored.provider_service_id) !== String(serviceId)) return createBookingDraft(serviceId)

  const furthest = getFurthestStep(stored)
  const step = resume || stepIndex(stored.step) > stepIndex(furthest) ? furthest : stored.step
  // Back from auth: the resume marker has done its job.
  return { ...stored, step, awaiting_auth_at: isAuthenticated ? null : stored.awaiting_auth_at }
}

function BookingFlow({ serviceId, resume }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const user = useAuthStore((state) => state.user)
  const role = normalizeAccountRole(user?.role)

  const [draft, setDraft] = useState(() => initDraft(serviceId, resume, isAuthenticated))
  const [actionError, setActionError] = useState(null)
  const [scheduleNotice, setScheduleNotice] = useState(null)

  const serviceQuery = useCustomerService(serviceId)
  const serviceItem = serviceQuery.data?.item ?? null
  const providerId = serviceItem?.artisan_account_id ?? draft.provider_id ?? null
  const providerQuery = useCustomerProvider(providerId)
  const profile = providerQuery.data ?? null
  const provider = profile?.provider ?? null

  const prepareMutation = usePrepareBooking()
  // Existing Book & Pay Now flow — same hooks as BookHustlerPanel.
  const createBookingMutation = useCreateDirectBooking()
  const { run: runPayment, isPending: isPaymentPending } = useDirectBookingPayment()

  // The draft is the only copy of the customer's choices — keep it saved.
  useEffect(() => {
    saveBookingDraft({ ...draft, provider_id: providerId })
  }, [draft, providerId])

  const payload = useMemo(() => buildBookingPayload(draft), [draft])
  const quoteQuery = useBookingQuote(payload, { enabled: draft.step === 'review' })

  const [checkoutBookingId, setCheckoutBookingId] = useState(null)
  const checkoutQuery = usePaymentQuote({
    id: checkoutBookingId,
    insuranceSelected: draft.insurance_selected,
    enabled: draft.step === 'review',
  })

  const serviceTitle = serviceItem?.title ?? profile?.services?.find((s) => String(s.id) === String(serviceId))?.title ?? 'Service'
  const providerName = provider?.name ?? [serviceItem?.first_name, serviceItem?.last_name].filter(Boolean).join(' ')
  const cityName = draft.city_name
    ?? profile?.service_areas?.find((area) => String(area.id) === String(draft.city_id))?.name
    ?? null

  const updateDraft = (patch) => setDraft((current) => ({ ...current, ...patch }))
  const goTo = (step) => {
    setActionError(null)
    setCheckoutBookingId(null)
    updateDraft({ step })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectService = (id) => {
    if (String(id) !== String(serviceId)) navigate(buildBookingPath(id), { replace: true })
  }

  const selectSlot = (slot) => {
    setScheduleNotice(null)
    updateDraft({
      slot_start: slot.start,
      scheduled_start_at: toZonedWallTime(slot.start, draft.timezone_name),
      expected_duration_minutes: getSlotDurationMinutes(slot),
    })
  }

  // Prepare (no write) validates the draft and returns the pricing snapshot
  // that is stored with it before login (handover §14).
  const prepareDraft = async () => {
    const prepared = await prepareMutation.mutateAsync(payload)
    return {
      ...draft,
      provider_id: providerId,
      quote: prepared?.review?.pricing ?? prepared?.draft?.pricing_snapshot ?? quoteQuery.data?.pricing ?? null,
      draft_fingerprint: prepared?.draft_fingerprint ?? null,
    }
  }

  const handleAuth = async (kind) => {
    setActionError(null)
    try {
      const prepared = await prepareDraft()
      const next = { ...prepared, awaiting_auth_at: Date.now() }
      saveBookingDraft(next)
      setDraft(next)
      // Existing auth screens, unchanged. Sign-in honours ?redirect=; every
      // other route back (sign-up → verify → sign-in, Google) uses the resume marker.
      navigate(kind === 'sign-in'
        ? `/sign-in?redirect=${encodeURIComponent(buildBookingPath(serviceId, { resume: true }))}`
        : '/sign-up')
    } catch (error) {
      setActionError(getBookingErrorMessage(error))
    }
  }

  // Signed-in client: create the booking, then show the server's checkout quote.
  const handleSubmit = async () => {
    if (createBookingMutation.isPending || isPaymentPending) return
    setActionError(null)

    try {
      const response = await createBookingMutation.mutateAsync(buildDirectBookingPayload(draft, quoteQuery.data?.pricing))
      setCheckoutBookingId(getDirectBookingId(response))
    } catch (error) {
      if (getErrorStatus(error) === 409) {
        setDraft((current) => ({ ...current, slot_start: null, scheduled_start_at: null, step: 'schedule' }))
        setScheduleNotice(getBookingErrorMessage(error))
        queryClient.invalidateQueries({ queryKey: CUSTOMER_BOOKING_KEYS.availability(serviceId) })
      }
      return
    }

    // The booking now exists — never let the draft create a second one.
    clearBookingDraft()
  }

  const handlePay = async () => {
    if (isPaymentPending || !checkoutBookingId || !checkoutQuery.data) return
    try {
      await runPayment({
        bookingId: checkoutBookingId,
        insuranceSelected: Boolean(checkoutQuery.data.pricing?.insurance_fee?.selected),
        extraSessionData: { providerName: providerName || null },
      })
    } catch {
      // Unpaid bookings can be paid from My Hustles.
      navigate('/my-hustles', { replace: true })
    }
  }

  if (serviceQuery.isError && !serviceItem) {
    return (
      <BookingShell>
        <Card className="mx-auto max-w-[560px] text-center">
          <CardTitle>This service isn't available</CardTitle>
          <p className="mt-2 text-[14px] text-[#5e625f]">{getBookingErrorMessage(serviceQuery.error, 'It may have been removed by the provider.')}</p>
          <PrimaryButton onClick={() => navigate('/services')} className="mt-6">Browse other providers</PrimaryButton>
        </Card>
      </BookingShell>
    )
  }

  const furthest = getFurthestStep(draft)
  const currentIndex = stepIndex(draft.step)
  const activeQuote = checkoutBookingId ? checkoutQuery : quoteQuery
  const quote = {
    data: activeQuote.data,
    isFetching: activeQuote.isFetching,
    error: activeQuote.error ? getBookingErrorMessage(activeQuote.error, 'We could not calculate the price.') : null,
    refetch: activeQuote.refetch,
  }
  const viewer = {
    isAuthenticated,
    isClient: role === 'client',
    roleLabel: role === 'artisan' ? 'Hustler' : role ?? 'different',
  }

  return (
    <BookingShell
      breadcrumb={(
        <>
          <Link to="/services" className="hover:text-white">Providers</Link>
          {providerName && (
            <> / <Link to={`/services/${serviceId}${providerId ? `?artisan=${providerId}` : ''}`} className="hover:text-white">{providerName}</Link></>
          )}
          {' / '}<span className="font-bold text-white">Book</span>
        </>
      )}
    >
      <div className="mb-6 flex flex-col gap-1">
        <span className="text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-[var(--color-secondary)] sm:hidden">
          Step {currentIndex + 1} of {BOOKING_STEPS.length} · {BOOKING_STEPS[currentIndex]?.label}
        </span>
        <h1 className="text-[clamp(24px,3.4vw,34px)] font-black leading-[1.08] tracking-[-0.02em] text-white">
          Book {serviceQuery.isLoading ? 'service' : serviceTitle}
        </h1>
      </div>

      <BookingStepper current={draft.step} furthest={furthest} onSelect={goTo} />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <div className="min-w-0">
          <div className="mb-4 rounded-[14px] bg-[#efffee] p-4 lg:hidden">
            <ProviderIdentity provider={provider} isLoading={providerQuery.isLoading} compact />
          </div>

          {draft.step === 'service' && (
            <ServiceStep
              serviceId={serviceId}
              serviceItem={serviceItem}
              services={profile?.services}
              isLoading={serviceQuery.isLoading || providerQuery.isLoading}
              error={providerQuery.error ? getBookingErrorMessage(providerQuery.error) : null}
              onRetry={() => { serviceQuery.refetch(); providerQuery.refetch() }}
              onSelectService={selectService}
              onContinue={() => goTo('schedule')}
            />
          )}
          {draft.step === 'schedule' && (
            <ScheduleStep
              serviceId={serviceId}
              draft={draft}
              notice={scheduleNotice}
              onSelectSlot={selectSlot}
              onBack={() => goTo('service')}
              onContinue={() => goTo('location')}
            />
          )}
          {draft.step === 'location' && (
            <LocationStep
              serviceAreas={profile?.service_areas}
              draft={draft}
              onChange={updateDraft}
              onBack={() => goTo('schedule')}
              onContinue={() => goTo('review')}
            />
          )}
          {draft.step === 'review' && (
            <ReviewStep
              draft={draft}
              serviceTitle={serviceTitle}
              providerName={providerName}
              cityName={cityName}
              quote={quote}
              isCheckout={Boolean(checkoutBookingId)}
              viewer={viewer}
              actionError={actionError}
              isPreparing={prepareMutation.isPending}
              isSubmitting={createBookingMutation.isPending || isPaymentPending}
              onEdit={goTo}
              onBack={() => goTo('location')}
              onAuth={handleAuth}
              onSubmit={handleSubmit}
              onPay={handlePay}
            />
          )}
        </div>

        <aside className="hidden lg:sticky lg:top-6 lg:block lg:self-start">
          <BookingSummary
            provider={provider}
            providerLoading={providerQuery.isLoading}
            serviceTitle={serviceItem || profile ? serviceTitle : null}
            draft={draft}
            cityName={cityName}
            pricing={draft.step === 'review' ? quote.data?.pricing ?? null : null}
          />
        </aside>
      </div>
    </BookingShell>
  )
}

export default function BookServicePage() {
  const { serviceId } = useParams()
  const [searchParams] = useSearchParams()

  return <BookingFlow key={serviceId} serviceId={serviceId} resume={searchParams.get('resume') === '1'} />
}
