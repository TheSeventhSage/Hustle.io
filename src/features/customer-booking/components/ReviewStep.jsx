import { Info, Lock } from 'lucide-react'
import { formatDurationMinutes } from '../../../shared/lib/format.js'
import { PromoSection } from '../../promo/index.js'
import { formatMoney, formatSlotDateTime } from '../customerBooking.utils.js'
import { PriceBreakdown } from './PriceBreakdown.jsx'
import { Card, CardTitle, Eyebrow, InlineError, PrimaryButton, SecondaryButton, StepActions } from './BookingUI.jsx'

function ReviewRow({ label, value, onEdit }) {
  return (
    <div className="flex items-start justify-between gap-4 border-t border-[#d5dcd0] py-3.5 first:border-t-0 first:pt-0">
      <div className="min-w-0">
        <div className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#9ca3ad]">{label}</div>
        <div className="mt-0.5 break-words text-[14.5px] font-bold text-[#050505]">{value}</div>
      </div>
      {onEdit && (
        <button type="button" onClick={onEdit} className="shrink-0 text-[13px] font-bold text-[#5f875f] underline-offset-2 hover:underline">
          Edit
        </button>
      )}
    </div>
  )
}

/**
 * ReviewStep
 * Final check before booking. Guests are handed to the existing
 * sign-in / sign-up screens with the draft saved; signed-in clients book and pay.
 */
export function ReviewStep({
  draft,
  serviceTitle,
  providerName,
  cityName,
  quote,
  isCheckout,
  viewer,
  actionError,
  isPreparing,
  isSubmitting,
  onEdit,
  onBack,
  onAuth,
  onSubmit,
  onPay,
}) {
  const pricing = quote.data?.pricing ?? null
  const location = [draft.service_location_text?.trim(), cityName].filter(Boolean).join(', ')
  const canSubmit = Boolean(pricing) && !quote.isFetching

  return (
    <Card>
      <Eyebrow>Step 4 · Review</Eyebrow>
      <CardTitle>Review your booking</CardTitle>

      <div className="mt-5 rounded-[12px] bg-white p-4 sm:p-5">
        <ReviewRow label="Service" value={`${serviceTitle}${providerName ? ` · ${providerName}` : ''}`} onEdit={() => onEdit('service')} />
        <ReviewRow
          label="Date & time"
          value={`${formatSlotDateTime(draft.slot_start, draft.timezone_name)} (${formatDurationMinutes(draft.expected_duration_minutes)})`}
          onEdit={() => onEdit('schedule')}
        />
        <ReviewRow label="Location" value={location} onEdit={() => onEdit('location')} />
        {draft.special_instructions?.trim() && <ReviewRow label="Notes" value={draft.special_instructions.trim()} onEdit={() => onEdit('location')} />}
        <ReviewRow label="Booking insurance" value={draft.insurance_selected ? 'Added' : 'Not added'} onEdit={() => onEdit('location')} />
      </div>

      {isCheckout && <PromoSection promotion={quote.data?.promotion} pricing={pricing} notchClass="bg-[#efffee]" className="mt-5 text-[#050505]" />}

      <div className="mt-5 rounded-[12px] bg-white p-4 sm:p-5">
        <div className="mb-1 text-[13px] font-black text-[#050505]">Price</div>
        <PriceBreakdown
          pricing={pricing}
          isLoading={quote.isFetching}
          error={quote.error}
          onRetry={quote.refetch}
          priceNote={quote.data?.price_note}
        />
      </div>

      <p className="mt-4 flex gap-2 text-[12.5px] leading-[1.5] text-[#5e625f]">
        <Info size={15} className="mt-0.5 shrink-0 text-[#5f875f]" />
        You'll pay securely with Paystack straight after booking.
      </p>

      <InlineError>{actionError}</InlineError>

      {viewer.isAuthenticated && !viewer.isClient ? (
        <>
          <InlineError>
            You're signed in with a {viewer.roleLabel} account. Bookings are made from a customer account.
          </InlineError>
          <StepActions onBack={onBack} />
        </>
      ) : viewer.isAuthenticated ? (
        <StepActions onBack={onBack}>
          <PrimaryButton onClick={isCheckout ? onPay : onSubmit} pending={isPreparing || isSubmitting} disabled={!canSubmit} className="w-full sm:w-auto sm:min-w-[230px]">
            {isCheckout ? `Pay ${formatMoney(pricing?.total_amount, pricing?.currency_code)}` : 'Book & Pay Now'}
          </PrimaryButton>
        </StepActions>
      ) : (
        <div className="mt-7 border-t border-[#d5dcd0] pt-6">
          <div className="flex items-start gap-2.5 rounded-[12px] bg-white p-4 text-[13.5px] leading-[1.5] text-[#465044]">
            <Lock size={16} className="mt-0.5 shrink-0 text-[#c58f2e]" />
            <span>
              <b className="text-[#050505]">One last step.</b> Sign in or create a free account to book and pay.
              Your booking details are saved and you'll come straight back here.
            </span>
          </div>
          <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SecondaryButton onClick={onBack} className="sm:min-w-[120px]">Back</SecondaryButton>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <SecondaryButton onClick={() => onAuth('sign-up')} disabled={!canSubmit || isPreparing}>
                Create an account
              </SecondaryButton>
              <PrimaryButton onClick={() => onAuth('sign-in')} pending={isPreparing} disabled={!canSubmit} className="sm:min-w-[200px]">
                Sign in to continue
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
