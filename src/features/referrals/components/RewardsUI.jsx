import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronRight, ReceiptText } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { cn } from '../../../shared/utils/cn.js'
import { formatDate, remindOnWhatsApp } from '../referral.share.js'

export const money = (value, currency = 'GHS') => {
  const decimals = Math.min(2, (String(value ?? '').split('.')[1] || '').length)
  return Number.isFinite(Number(value)) && value !== null && value !== '' ? new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(Number(value)) : '—'
}

export const CREAM_BUTTON = 'bg-[#FEF1D0] text-[#183E36] hover:bg-[#FBE6B0] dark:text-[#183E36]'

export function PageBody({ children, className }) {
  return <div className={cn('min-h-full bg-bg p-4 pb-10 sm:p-6 lg:p-8', className)}>{children}</div>
}

export function PageHeading({ title, backTo }) {
  const navigate = useNavigate()
  return (
    <>
      {backTo && (
        <button type="button" onClick={() => navigate(backTo)} className="-ml-1 -mt-2 mb-1 flex h-11 cursor-pointer items-center gap-2 border-none bg-transparent px-1 text-[15px] font-medium text-primary sm:mb-3 dark:text-primary-light">
          <ArrowLeft size={18} /> Go back
        </button>
      )}
      <h1 className="mb-4 text-[24px] font-bold tracking-tight text-text-1 sm:hidden">{title}</h1>
    </>
  )
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div role="tablist" className="flex flex-1 border-b border-border">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            '-mb-px h-12 flex-1 cursor-pointer border-x-0 border-b-2 border-t-0 bg-transparent px-2 text-[15px] sm:w-[170px] sm:flex-none',
            value === tab.value ? 'border-primary font-semibold text-text-1' : 'border-transparent text-text-3 hover:text-text-1'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export function EmptyPanel({ children, title, text, action }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl px-4 py-12 text-center sm:min-h-[460px] sm:border sm:border-border sm:bg-surface">
      {children ?? (
        <span className="flex h-28 w-28 items-center justify-center rounded-full bg-[#FAE8AE]">
          <img src="/images/rewards/gift.webp" alt="" width="64" height="78" />
        </span>
      )}
      <h2 className="mt-5 text-[17px] font-bold text-text-1">{title}</h2>
      {text && <p className="mt-2 max-w-[460px] text-[15px] leading-relaxed text-text-3">{text}</p>}
      {action && <div className="mt-5 w-full max-w-[345px]">{action}</div>}
    </div>
  )
}

export function LoadState({ query, children }) {
  if (query.isLoading) return <div className="h-40 animate-pulse rounded-2xl bg-mist" aria-label="Loading" />
  if (!query.isError) return children
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 text-center text-[15px] text-text-2">
      <p className="mb-3">Could not load this.</p>
      <Button variant="outline" onClick={() => query.refetch()} className="mx-auto w-auto px-8">Try again</Button>
    </div>
  )
}

export function EarningsCard({ earnings, onWithdraw, payoutsTo, compact = false }) {
  if (!earnings) return <div className="h-[190px] animate-pulse rounded-3xl bg-mist" />
  const { currency } = earnings
  const canWithdraw = earnings.available > 0

  return (
    <section aria-label="Earnings" className={cn('rounded-3xl bg-[#173F37] p-5 text-white', !compact && 'lg:grid lg:grid-cols-[1fr_auto_auto] lg:items-center lg:gap-x-8 lg:px-7')}>
      <div className={cn('flex items-start justify-between gap-4', !compact && 'lg:contents')}>
        <div className={cn(!compact && 'lg:row-span-2')}>
          <p className="text-[13px] text-white/75">Total earned</p>
          <p className={cn('mt-1 text-[26px] font-bold tabular-nums', !compact && 'lg:text-[32px]')}>{money(earnings.totalEarned, currency)}</p>
        </div>
        <Button
          onClick={onWithdraw}
          disabled={!canWithdraw}
          variant="solid"
          className={cn('h-11 w-auto px-6 text-[15px]', CREAM_BUTTON, !compact && 'lg:order-3 lg:h-13 lg:w-[180px]')}
        >
          Withdraw
        </Button>
      </div>
      <dl className={cn('mt-5 flex justify-between gap-4 border-t border-white/15 pt-4', !compact && 'lg:order-2 lg:row-span-2 lg:mt-0 lg:gap-0 lg:border-none lg:pt-0')}>
        <div className={cn(!compact && 'lg:border-l lg:border-white/20 lg:px-7')}>
          <dt className="text-[13px] text-white/75">Available for withdrawal</dt>
          <dd className="mt-1 text-[16px] font-semibold tabular-nums">{money(earnings.available, currency)}</dd>
        </div>
        <div className={cn('text-right', !compact && 'lg:border-l lg:border-white/20 lg:px-7 lg:text-left')}>
          <dt className="text-[13px] text-white/75">Total paid</dt>
          <dd className="mt-1 text-[16px] font-semibold tabular-nums">{money(earnings.paid, currency)}</dd>
        </div>
      </dl>
      <Link to={payoutsTo} className={cn('-mb-3 mt-2 flex h-11 items-center justify-between text-[14px] font-medium text-[#F6DE83]', !compact && 'lg:order-4 lg:col-start-3 lg:mb-0 lg:mt-0 lg:justify-center lg:gap-2')}>
        <span className="flex items-center gap-2"><ReceiptText size={17} /> See payout history</span>
        <ChevronRight size={18} />
      </Link>
    </section>
  )
}

export function Initials({ name, className }) {
  const letters = String(name || '').split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  return (
    <span aria-hidden="true" className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFEFEF] text-[13px] font-semibold text-[#183E36] dark:bg-mist dark:text-text-1', className)}>
      {letters}
    </span>
  )
}

function StepBar({ steps }) {
  return (
    <div className="w-full">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3].map((step) => <span key={step} className={cn('h-1 flex-1 rounded-full', step <= steps ? 'bg-primary' : 'bg-border')} />)}
      </div>
      <p className="mt-1.5 text-[13px] font-medium text-[#8A5A12] dark:text-secondary">Completed {steps} {steps === 1 ? 'step' : 'steps'}</p>
    </div>
  )
}

export function PersonRow({ person, stacked = false }) {
  const isDone = Boolean(person.completedAt)
  const detail = [person.kind, person.joinedAt && `Joined ${formatDate(person.joinedAt)}`].filter(Boolean).join(' · ')

  return (
    <li className={cn('grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-x-3 py-4', !stacked && 'sm:grid-cols-[44px_minmax(0,1fr)_160px_90px] sm:gap-x-4')}>
      <Initials name={person.name} />
      <div className="min-w-0">
        <p className="truncate text-[15px] font-medium text-text-1">{person.name}</p>
        <p className="text-[13px] text-text-3">{detail}</p>
      </div>
      {!isDone && person.steps && (
        <div className={cn('col-span-2 col-start-2 row-start-2 mt-2', !stacked && 'sm:col-span-1 sm:col-start-3 sm:row-start-1 sm:mt-0')}>
          <StepBar steps={person.steps} />
        </div>
      )}
      {!isDone && person.steps && (
        <button type="button" onClick={() => remindOnWhatsApp(person.name)} aria-label={`Remind ${person.name}`} className={cn('col-start-3 row-start-1 flex h-11 cursor-pointer items-center justify-end border-none bg-transparent p-0', !stacked && 'sm:col-start-4')}>
          <span className="rounded-full border border-primary px-3.5 py-1.5 text-[13px] font-medium text-primary hover:bg-mist dark:text-primary-light">Remind</span>
        </button>
      )}
      {isDone && (
        <p className={cn('col-span-2 col-start-2 mt-1 text-right text-[13px] text-text-3', !stacked && 'sm:col-start-3 sm:row-start-1 sm:mt-0')}>Completed on {formatDate(person.completedAt)}</p>
      )}
      {!person.steps && person.status && (
        <p className={cn('text-right text-[13px]', person.isBlocked ? 'font-medium text-error' : 'text-text-3', !stacked && 'sm:col-span-2')}>{person.status}</p>
      )}
    </li>
  )
}

export function PeopleList({ people }) {
  return (
    <ul className="m-0 list-none divide-y divide-border rounded-2xl border border-border bg-surface px-4 py-0 sm:px-6">
      {people.map((person) => <PersonRow key={person.id} person={person} />)}
    </ul>
  )
}
