import { Loader2 } from 'lucide-react'
import SubHeader from '../../../pages/public/components/SubHeader.jsx'
import { GOLD } from './bookingStyles.js'

export function BookingShell({ breadcrumb, children }) {
  return (
    <div className="min-h-screen bg-[var(--color-green-dark)]">
      <SubHeader />
      <div className="px-3 pb-14 pt-6 sm:px-2 md:pt-9">
        <div className="mx-auto max-w-[1180px] rounded-[22px] bg-[var(--color-green-deep)] px-4 pb-10 pt-7 sm:px-8 md:pb-14 lg:px-12">
          {breadcrumb && <p className="pb-5 text-[12.5px] text-white/60">{breadcrumb}</p>}
          {children}
        </div>
      </div>
    </div>
  )
}

export function Card({ className = '', children }) {
  return <section className={`rounded-[16px] bg-[#efffee] p-5 shadow-[0_10px_30px_rgba(0,15,31,0.12)] sm:p-7 ${className}`}>{children}</section>
}

export function Eyebrow({ children }) {
  return <div className="text-[11.5px] font-extrabold uppercase tracking-[0.15em] text-[#5f875f]">{children}</div>
}

export function CardTitle({ children }) {
  return <h2 className="mt-2 text-[20px] font-black tracking-[-0.01em] text-[#050505] sm:text-[22px]">{children}</h2>
}

export function PrimaryButton({ children, pending = false, className = '', ...props }) {
  return (
    <button
      type="button"
      style={GOLD}
      {...props}
      disabled={props.disabled || pending}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-[6px] px-6 text-[14.5px] font-black text-white transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
    >
      {pending && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  )
}

export function SecondaryButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-[6px] border-[1.5px] border-[#050505] px-6 text-[14.5px] font-bold text-[#050505] transition-colors hover:bg-[#050505] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  )
}

export function StepActions({ onBack, children }) {
  return (
    <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#d5dcd0] pt-6 sm:flex-row sm:items-center sm:justify-between">
      {onBack ? <SecondaryButton onClick={onBack} className="sm:min-w-[120px]">Back</SecondaryButton> : <span />}
      {children}
    </div>
  )
}

export function InlineError({ children, onRetry }) {
  if (!children) return null
  return (
    <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#f1c7c7] bg-[#fff4f4] px-4 py-3 text-[13.5px] text-[#a12a2a]">
      <span>{children}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="font-bold underline underline-offset-2">
          Try again
        </button>
      )}
    </div>
  )
}

export function SkeletonBlock({ className = '' }) {
  return <div className={`animate-pulse rounded-[10px] bg-[#dce8d8] ${className}`} />
}
