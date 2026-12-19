import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { ResponsiveDialog } from '../../../shared/components/ResponsiveDialog.jsx'
import { buildMonthOptions, formatMonth } from '../agent.utils.js'
import { FilterMenu } from './FilterMenu.jsx'

const EMPTY_MONTH = { signUps: 0, finished: 0, booked: 0, earned: 0, withdrawn: 0 }

function sumMonths(months) {
  return months.reduce((total, month) => Object.fromEntries(Object.keys(EMPTY_MONTH).map((key) => [key, total[key] + month[key]])), EMPTY_MONTH)
}

function Tile({ value, label }) {
  return (
    <div className="min-w-0 rounded-2xl bg-bg px-1 py-5 text-center">
      <p className="text-[22px] font-bold tabular-nums text-text-1">{value}</p>
      <p className="mt-1 text-[13px] text-text-3">{label}</p>
    </div>
  )
}

export function MonthDialog({ initialMonth, months, onClose }) {
  const navigate = useNavigate()
  const [month, setMonth] = useState(initialMonth)
  const isAll = month === 'all'
  const stats = isAll ? sumMonths(months) : months.find((item) => item.key === month) ?? EMPTY_MONTH
  const title = isAll ? 'All months' : formatMonth(month)

  return (
    <ResponsiveDialog
      open
      onClose={onClose}
      title={title}
      subtitle={isAll ? 'Your sign-ups and earnings so far' : 'Your sign-ups and earnings for the month'}
      mobile="sheet"
      width="sm:max-w-[640px]"
      footer={(
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button variant="outline" onClick={onClose} className="text-primary dark:text-primary-light">Close</Button>
          <Button variant="solid" onClick={() => navigate(isAll ? '/field-agent/sign-ups' : `/field-agent/sign-ups?month=${month}`)}>
            {isAll ? 'See all sign-ups' : `See ${formatMonth(month, 'MMMM')}'s sign-ups`}
          </Button>
        </div>
      )}
    >
      <div className="min-h-[330px]">
        <div className="mb-4 w-fit">
          <FilterMenu icon={CalendarDays} label="Choose month" align="left" limit={7} options={buildMonthOptions(months, ' sign-ups')} value={month} onChange={setMonth} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Tile value={stats.signUps} label="Sign-ups" />
          <Tile value={stats.finished} label="Finished profile" />
          <Tile value={stats.booked} label="Booked" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Tile value={`GHS ${stats.earned.toLocaleString('en-US')}`} label="Earned" />
          <Tile value={`GHS ${stats.withdrawn.toLocaleString('en-US')}`} label="Withdrawn" />
        </div>
      </div>
    </ResponsiveDialog>
  )
}
