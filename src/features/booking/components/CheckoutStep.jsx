import { Clock, MapPin, ShieldCheck, Star } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { formatCurrencyDisplay, formatDurationMinutes } from '../../../shared/lib/format.js'
import { PricingRows, PromoSection } from '../../promo/index.js'

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 text-[15px]">
      <span className="flex shrink-0 items-center gap-2.5 text-text-3"><Icon size={17} strokeWidth={1.6} /> {label}</span>
      <span className="min-w-0 break-words text-right font-medium text-text-1">{value}</span>
    </div>
  )
}

export function CheckoutStep({ booking, provider, pricing, promotion, isPricingLoading, pricingError, onRetry, isPending, onEdit, onPay }) {
  const currency = pricing?.currency_code
  const money = (value) => formatCurrencyDisplay(value, currency, 'en-US')
  const insurance = pricing?.insurance_fee

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1 space-y-6 p-4 sm:p-6">
        <section className="rounded-2xl bg-[#FFFAF0] p-4 sm:p-5 dark:bg-mist">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-[17px] font-bold text-text-1">{booking.title}</h3>
              <p className="mt-1 text-[14px] text-text-2">{booking.when}</p>
            </div>
            <button type="button" onClick={onEdit} disabled={isPending} className="-mr-2 -mt-2.5 h-11 shrink-0 cursor-pointer border-none bg-transparent px-2 text-[14px] font-medium text-primary underline underline-offset-4 dark:text-primary-light">Edit</button>
          </div>
          <div className="mt-4 space-y-3 border-t border-border pt-4">
            <DetailRow icon={Clock} label="Duration" value={formatDurationMinutes(booking.durationMinutes)} />
            <DetailRow icon={MapPin} label="Location" value={booking.location} />
            <DetailRow
              icon={ShieldCheck}
              label="Insurance"
              value={insurance?.selected ? `Covered${insurance.percentage ? ` · ${insurance.percentage}%` : ''}` : 'Not added'}
            />
          </div>
          {provider.name && (
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-[14px]">
              <span className="text-text-3">by <span className="font-medium text-primary dark:text-primary-light">{provider.name}</span></span>
              {provider.rating != null && (
                <span className="flex items-center gap-1.5 font-medium text-text-1"><Star size={14} className="fill-secondary-dark text-secondary-dark" /> {Number(provider.rating).toFixed(1)}</span>
              )}
            </div>
          )}
        </section>

        <PromoSection promotion={promotion} pricing={pricing} className="text-text-1" />

        <section>
          <h3 className="mb-2 text-[13px] font-semibold text-text-3">Payment summary</h3>
          <div className="rounded-2xl border border-border p-4" aria-live="polite">
            {isPricingLoading && !pricing ? (
              <div className="space-y-4">
                {[0, 1, 2].map((row) => <div key={row} className="h-5 animate-pulse rounded bg-mist" />)}
              </div>
            ) : pricing ? (
              <PricingRows pricing={pricing} />
            ) : (
              <div role="alert" className="flex items-center justify-between gap-3 text-[15px] text-error">
                <span>{pricingError || 'We could not load the price.'}</span>
                {onRetry && <button type="button" onClick={onRetry} className="h-11 shrink-0 cursor-pointer border-none bg-transparent px-2 font-semibold text-primary underline underline-offset-4 dark:text-primary-light">Try again</button>}
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="sticky bottom-0 flex gap-3 border-t border-border bg-surface p-4 sm:px-6">
        <Button variant="outline" onClick={onEdit} disabled={isPending} className="text-primary dark:text-primary-light">Back</Button>
        <Button variant="solid" onClick={onPay} isPending={isPending} disabled={!pricing || isPricingLoading}>
          {pricing ? `Pay ${money(pricing.total_amount)}` : 'Pay'}
        </Button>
      </div>
    </div>
  )
}
