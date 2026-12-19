import { format } from 'date-fns'
import { cn } from '../../../shared/utils/cn.js'
import { getDiscount } from '../promo.utils.js'

function Notch({ side, className, isApplied }) {
  return (
    <span
      aria-hidden="true"
      style={{ clipPath: side === 'top' ? 'inset(11px 0 0 0)' : 'inset(0 0 11px 0)' }}
      className={cn('absolute left-[72px] h-6 w-6 rounded-full border', side === 'top' ? '-top-3' : '-bottom-3', isApplied ? 'border-primary' : 'border-border', className)}
    />
  )
}

function Ticket({ isApplied, amount, currency, title, detail, action, notchClass }) {
  return (
    <div className={cn('relative flex min-h-20 rounded-2xl border bg-surface', isApplied ? 'border-primary' : 'border-border')}>
      <div className={cn(
        'flex w-[84px] shrink-0 flex-col items-center justify-center rounded-l-[15px] text-[12px] font-semibold leading-tight',
        isApplied ? 'bg-primary text-white' : 'border-r-2 border-dashed border-secondary bg-[#FFFAF0] text-[#8A5A12] dark:bg-mist dark:text-secondary'
      )}>
        <span>{isApplied ? 'SAVED' : currency}</span>
        <span className="text-[26px] font-bold leading-7">{amount}</span>
        <span>{isApplied ? currency : 'OFF'}</span>
      </div>
      <Notch side="top" isApplied={isApplied} className={notchClass} />
      <Notch side="bottom" isApplied={isApplied} className={notchClass} />
      <div className="flex min-w-0 flex-1 items-center justify-between gap-2 pl-4 pr-1">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-text-1 first-letter:uppercase">{title}</p>
          <p className="text-[13px] text-text-3">{detail}</p>
        </div>
        {action}
      </div>
    </div>
  )
}

function formatUses(count) {
  return count === 1 ? '1 discounted booking left' : `${count} discounted bookings left`
}

export function PromoSection({ promotion, pricing, notchClass = 'bg-surface', className }) {
  const discount = getDiscount(pricing)
  if (!promotion || !discount) return null

  const expiry = promotion.reservation_expires_at
  const detail = [
    formatUses(promotion.available),
    expiry ? `held until ${format(new Date(expiry), 'd MMM, h:mm a')}` : null,
  ].filter(Boolean).join(' · ')

  return (
    <section className={className} aria-label="Promo offer">
      <p className="mb-2 text-[13px] font-semibold opacity-75">Promo offer</p>
      <Ticket
        isApplied
        amount={discount.amount}
        currency={pricing.currency_code}
        title={`${discount.label} applied`}
        detail={detail}
        notchClass={notchClass}
      />
    </section>
  )
}
