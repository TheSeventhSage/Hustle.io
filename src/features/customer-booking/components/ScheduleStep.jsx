import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { useServiceAvailability } from '../customerBooking.hooks.js'
import { buildAvailabilityWindow, getBookingErrorMessage, groupSlotsByDay, toZonedDateKey } from '../customerBooking.utils.js'
import { Card, CardTitle, Eyebrow, InlineError, PrimaryButton, SkeletonBlock, StepActions } from './BookingUI.jsx'

/**
 * ScheduleStep
 * Only slots returned by GET /services/{id}/availability can be picked
 * (handover §12). Times are shown in the customer's own timezone.
 */
export function ScheduleStep({ serviceId, draft, notice, onSelectSlot, onBack, onContinue }) {
  const [windowOffset, setWindowOffset] = useState(0)
  const [pickedDay, setPickedDay] = useState(null)
  const availabilityWindow = useMemo(() => buildAvailabilityWindow(windowOffset), [windowOffset])
  const timeZone = draft.timezone_name

  const { data: slots = [], isLoading, isFetching, isError, error, refetch } = useServiceAvailability(serviceId, availabilityWindow)
  const days = useMemo(() => groupSlotsByDay(slots, timeZone), [slots, timeZone])

  const selectedDayKey = draft.slot_start ? toZonedDateKey(draft.slot_start, timeZone) : null
  const activeDay = days.find((day) => day.key === pickedDay)
    ?? days.find((day) => day.key === selectedDayKey)
    ?? days[0]
    ?? null

  const shiftWindow = (delta) => {
    setPickedDay(null)
    setWindowOffset((offset) => Math.max(0, offset + delta))
  }

  return (
    <Card>
      <Eyebrow>Step 2 · Date & time</Eyebrow>
      <CardTitle>When should the provider come?</CardTitle>
      <p className="mt-1.5 flex items-center gap-1.5 text-[13.5px] text-[#5e625f]">
        <Clock size={14} /> Times shown in your timezone ({timeZone})
      </p>

      {notice && <InlineError>{notice}</InlineError>}

      <div className="mt-5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => shiftWindow(-1)}
          disabled={windowOffset === 0 || isFetching}
          className="inline-flex h-9 items-center gap-1 rounded-full border border-[#d5dcd0] bg-white px-3 text-[12.5px] font-bold text-[#465044] disabled:opacity-40"
        >
          <ChevronLeft size={15} /> Earlier
        </button>
        <span className="text-[12.5px] font-bold text-[#5e625f]">
          {isFetching && !isLoading ? 'Updating…' : `${days.length} day${days.length === 1 ? '' : 's'} available`}
        </span>
        <button
          type="button"
          onClick={() => shiftWindow(1)}
          disabled={isFetching}
          className="inline-flex h-9 items-center gap-1 rounded-full border border-[#d5dcd0] bg-white px-3 text-[12.5px] font-bold text-[#465044] disabled:opacity-40"
        >
          Later <ChevronRight size={15} />
        </button>
      </div>

      {isLoading ? (
        <div className="mt-4 space-y-3">
          <div className="flex gap-2">{[1, 2, 3, 4].map((key) => <SkeletonBlock key={key} className="h-[62px] w-[72px] shrink-0" />)}</div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{[1, 2, 3, 4, 5, 6].map((key) => <SkeletonBlock key={key} className="h-11" />)}</div>
        </div>
      ) : isError ? (
        <InlineError onRetry={refetch}>{getBookingErrorMessage(error, 'Availability could not be loaded.')}</InlineError>
      ) : !days.length ? (
        <div className="mt-4 rounded-[12px] border border-dashed border-[#c9d3c4] bg-white/60 px-5 py-8 text-center">
          <p className="text-[14.5px] font-bold text-[#050505]">No open times in these two weeks</p>
          <p className="mt-1 text-[13px] text-[#5e625f]">Check later dates or choose another service.</p>
        </div>
      ) : (
        <>
          <div
            className="-mx-1 mt-4 flex snap-x gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)]"
            role="tablist"
            aria-label="Available days"
          >
            {days.map((day) => {
              const active = day.key === activeDay?.key
              return (
                <button
                  key={day.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPickedDay(day.key)}
                  className={[
                    'flex w-[72px] shrink-0 snap-start flex-col items-center rounded-[10px] border-[1.5px] px-2 py-2.5 transition-all',
                    active ? 'border-[var(--color-green-deep)] bg-[var(--color-green-deep)] text-white shadow-[0_6px_16px_rgba(5,52,40,0.28)]' : 'border-[#d5dcd0] bg-white text-[#050505] hover:border-[#5f875f]',
                  ].join(' ')}
                >
                  <span className={`text-[11px] font-extrabold uppercase tracking-[0.08em] ${active ? 'text-[var(--color-secondary)]' : 'text-[#9ca3ad]'}`}>{day.weekday}</span>
                  <span className="mt-0.5 text-[13.5px] font-black">{day.day}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {activeDay?.slots.map((slot) => {
              const selected = slot.start === draft.slot_start
              return (
                <button
                  key={slot.start}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectSlot(slot)}
                  className={[
                    'h-11 rounded-[8px] border-[1.5px] text-[13.5px] font-bold tabular-nums transition-colors',
                    selected ? 'border-[#5f875f] bg-[#5f875f] text-white' : 'border-[#d5dcd0] bg-white text-[#050505] hover:border-[#5f875f]',
                  ].join(' ')}
                >
                  {slot.label}
                </button>
              )
            })}
          </div>
        </>
      )}

      <StepActions onBack={onBack}>
        <PrimaryButton onClick={onContinue} disabled={!draft.slot_start} className="w-full sm:w-auto sm:min-w-[200px]">
          Set location
        </PrimaryButton>
      </StepActions>
    </Card>
  )
}
