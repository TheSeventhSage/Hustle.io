import { formatMoney } from '../customerBooking.utils.js'
import { InlineError, SkeletonBlock } from './BookingUI.jsx'
import { getDiscount } from '../../promo/index.js'

function Row({ label, value, strong = false }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 py-2 ${strong ? 'text-[16px] font-black text-[#050505]' : 'text-[14px] text-[#465044]'}`}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  )
}

/**
 * PriceBreakdown
 * Renders the API's pricing block exactly as returned — base, platform fee,
 * insurance and total all come from the quote/submit response.
 */
export function PriceBreakdown({ pricing, isLoading, error, onRetry, priceNote }) {
  if (isLoading && !pricing) {
    return (
      <div className="flex flex-col gap-2.5">
        <SkeletonBlock className="h-5" />
        <SkeletonBlock className="h-5" />
        <SkeletonBlock className="h-7" />
      </div>
    )
  }

  if (!pricing) {
    return <InlineError onRetry={onRetry}>{error || 'We could not calculate the price.'}</InlineError>
  }

  const currency = pricing.currency_code
  const platform = pricing.platform_fee ?? {}
  const insurance = pricing.insurance_fee ?? {}
  const discount = getDiscount(pricing)

  return (
    <div>
      <Row label="Service price" value={formatMoney(pricing.base_amount, currency)} />
      <Row
        label={`Platform fee${platform.percentage ? ` (${platform.percentage}%)` : ''}`}
        value={formatMoney(platform.amount ?? 0, currency)}
      />
      {insurance.selected && (
        <Row
          label={`Booking insurance${insurance.percentage ? ` (${insurance.percentage}%)` : ''}`}
          value={formatMoney(insurance.amount ?? 0, currency)}
        />
      )}
      {discount && <Row label={<span className="first-letter:uppercase inline-block">{discount.label}</span>} value={`− ${formatMoney(discount.amount, currency)}`} />}
      <div className="-mx-2 mt-2 rounded-[10px] bg-[#efffee] px-2 py-0.5">
        <Row label="Total" value={formatMoney(pricing.total_amount, currency)} strong />
      </div>
      {priceNote && <p className="mt-1 text-[12.5px] text-[#5e625f]">{priceNote}</p>}
      {isLoading && <p className="mt-1 text-[12px] text-[#5e625f]">Updating price…</p>}
      {error && <InlineError onRetry={onRetry}>{error}</InlineError>}
    </div>
  )
}
