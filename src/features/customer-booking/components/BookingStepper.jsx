import { Check } from 'lucide-react'
import { BOOKING_STEPS } from '../customerBooking.utils.js'

/**
 * BookingStepper
 * Service → Date & time → Location → Review. Completed steps stay clickable
 * so the customer can jump back and edit.
 */
export function BookingStepper({ current, furthest, onSelect }) {
  const currentIndex = BOOKING_STEPS.findIndex((step) => step.key === current)
  const furthestIndex = BOOKING_STEPS.findIndex((step) => step.key === furthest)

  return (
    <ol className="grid grid-cols-4 gap-1.5 sm:gap-3" aria-label="Booking steps">
      {BOOKING_STEPS.map((step, index) => {
        const done = index < currentIndex
        const active = index === currentIndex
        const reachable = index <= Math.max(furthestIndex, currentIndex)

        return (
          <li key={step.key} className="min-w-0">
            <button
              type="button"
              disabled={!reachable || active}
              onClick={() => onSelect(step.key)}
              aria-current={active ? 'step' : undefined}
              className="group flex w-full flex-col items-start gap-2 text-left disabled:cursor-default"
            >
              <span className={`h-1 w-full rounded-full transition-colors ${index <= currentIndex ? 'bg-[var(--color-secondary)]' : 'bg-white/15'}`} />
              <span className="flex min-w-0 items-center gap-1.5">
                <span
                  className={[
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black',
                    done ? 'bg-[var(--color-secondary)] text-[var(--color-green-deep)]' : '',
                    active ? 'bg-white text-[var(--color-green-deep)]' : '',
                    !done && !active ? 'border border-white/30 text-white/60' : '',
                  ].join(' ')}
                >
                  {done ? <Check size={12} strokeWidth={3} /> : index + 1}
                </span>
                <span className={`truncate text-[12px] font-bold sm:text-[13px] ${active ? 'text-white' : 'text-white/60'} ${reachable && !active ? 'group-hover:text-white' : ''} max-sm:hidden`}>
                  {step.label}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
