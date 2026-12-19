import { formatCurrencyDisplay } from '../../../shared/lib/format.js'
import { getDiscount } from '../promo.utils.js'

function Row({ label, value, className = 'text-text-1' }) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-[15px]">
      <span className="text-text-3 first-letter:uppercase">{label}</span>
      <span className={`font-medium tabular-nums ${className}`}>{value}</span>
    </div>
  )
}

export function PricingRows({ pricing, totalLabel = 'Total to pay' }) {
  const money = (value) => formatCurrencyDisplay(value, pricing?.currency_code, 'en-US')
  const platform = pricing?.platform_fee
  const insurance = pricing?.insurance_fee
  const discount = getDiscount(pricing)

  return (
    <div className="space-y-4">
      <Row label="Service amount" value={money(pricing?.base_amount)} />
      {Number(platform?.amount) > 0 && <Row label={`Platform fee${platform.percentage ? ` (${platform.percentage}%)` : ''}`} value={money(platform.amount)} />}
      {insurance?.selected && <Row label={`Insurance${insurance.percentage ? ` (${insurance.percentage}%)` : ''}`} value={money(insurance.amount)} />}
      {discount && <Row label={discount.label} value={`− ${money(discount.amount)}`} className="text-info" />}
      <div className="flex items-baseline justify-between gap-4 border-t border-border pt-4">
        <span className="text-[15px] font-semibold text-text-1">{totalLabel}</span>
        <span className="text-[20px] font-bold tabular-nums text-text-1">{money(pricing?.total_amount)}</span>
      </div>
    </div>
  )
}
