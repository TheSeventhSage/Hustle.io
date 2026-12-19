import { useState } from 'react'
import { format } from 'date-fns'
import { cn } from '../../../shared/utils/cn.js'

export function SignUpsChart({ year, months, onViewMonth }) {
  const [selectedKey, setSelectedKey] = useState(null)
  const bars = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(year, index, 1)
    const key = format(date, 'yyyy-MM')
    return { key, date, value: months.find((month) => month.key === key)?.signUps ?? 0 }
  })
  const highest = Math.max(1, ...bars.map((bar) => bar.value))
  const best = bars.find((bar) => bar.value === highest)
  const selected = bars.find((bar) => bar.key === selectedKey)
  const current = format(new Date(), 'yyyy-MM')

  return (
    <div className="border-t border-border px-4 pb-3 pt-2">
      <div className="flex min-h-11 items-center justify-between gap-3 text-[14px]">
        <p className="font-medium text-text-1">{selected ? `${format(selected.date, 'MMMM')} · ${selected.value} sign-ups` : 'Sign-ups per month'}</p>
        {selected
          ? <button type="button" onClick={() => onViewMonth(selected.key)} className="h-11 cursor-pointer border-none bg-transparent p-0 text-[14px] font-medium text-primary dark:text-primary-light">View {format(selected.date, 'MMMM')} ›</button>
          : best && <p className="text-text-3">Best: {format(best.date, 'MMM')} · {best.value}</p>}
      </div>
      <div className="flex gap-1.5">
        {bars.map((bar) => (
          <button key={bar.key} type="button" disabled={!bar.value} aria-pressed={bar.key === selectedKey} aria-label={`${format(bar.date, 'MMMM')}: ${bar.value} sign-ups`} onClick={() => setSelectedKey(bar.key === selectedKey ? null : bar.key)} className="flex min-w-0 flex-1 cursor-pointer flex-col justify-end border-none bg-transparent p-0 disabled:cursor-default">
            <span className="flex h-16 w-full items-end">
              <span style={{ height: `${(bar.value / highest) * 100}%` }} className={cn('w-full rounded-t', (selected ? bar === selected : bar === best) ? 'bg-primary' : 'bg-[#D5E6E1] dark:bg-border-muted')} />
            </span>
            <span className={cn('pt-2 text-center text-[12px]', bar.key === current || bar === selected ? 'font-semibold text-text-1' : 'text-text-3')}>{format(bar.date, 'MMMMM')}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
