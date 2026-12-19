import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Plus } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { PreviewTag } from '../../../shared/components/PreviewTag.jsx'
import useAuthStore from '../../auth/auth.store.js'
import { CREAM_BUTTON, EarningsCard, LoadState, PageBody, PersonRow } from '../../referrals/components/RewardsUI.jsx'
import { WithdrawDialog } from '../../referrals/components/WithdrawDialog.jsx'
import { useEarnings } from '../../referrals/rewards.hooks.js'
import { useAgentDashboard, useAgentMonths, useAgentStatus } from '../agent.hooks.js'
import { AccessRemoved } from '../components/AccessRemoved.jsx'
import { FilterMenu } from '../components/FilterMenu.jsx'
import { MonthDialog } from '../components/MonthDialog.jsx'
import { SignUpDialog } from '../components/SignUpDialog.jsx'
import { SignUpsChart } from '../components/SignUpsChart.jsx'

const PERIODS = [
  { value: 'this_month', label: 'This month' },
  { value: 'last_month', label: 'Last month' },
  { value: 'last_3_months', label: 'Last 3 months' },
  { value: 'this_year', label: 'This year' },
  { value: 'last_year', label: `Last year (${new Date().getFullYear() - 1})` },
  { value: 'all_time', label: 'All time' },
]

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning,'
  return hour < 17 ? 'Good afternoon,' : 'Good evening,'
}

function Stat({ value, label, detail }) {
  return (
    <div className="min-w-0 px-1 text-center">
      <p className="text-[21px] font-bold tabular-nums text-text-1">{value}</p>
      <p className="mt-0.5 text-[13px] text-text-3">{label}</p>
      <p className="mt-0.5 text-[13px] font-medium text-primary dark:text-primary-light">{detail}</p>
    </div>
  )
}

function StatsCard({ data, months, onViewMonth }) {
  const { signUps, finished, booked, comparison } = data
  const share = (count) => (signUps ? `${Math.round((count / signUps) * 100)}%` : '—')
  const detail = (count) => (signUps ? `${count} of ${signUps}` : 'No data yet')
  const change = comparison ? `${comparison.difference >= 0 ? '+' : '−'}${Math.abs(comparison.difference)} vs ${comparison.label}` : ' '

  return (
    <div className="rounded-2xl border border-border bg-surface">
      <div className="grid grid-cols-3 divide-x divide-border py-4">
        <Stat value={signUps} label="Sign-ups" detail={change} />
        <Stat value={share(finished)} label="Finished profile" detail={detail(finished)} />
        <Stat value={share(booked)} label="Went on to book" detail={detail(booked)} />
      </div>
      {!signUps && <p className="m-0 px-4 pb-4 text-center text-[14px] text-text-3">No sign-ups yet. Your first one will show here.</p>}
      {Boolean(data.chartYear && signUps) && <SignUpsChart key={data.chartYear} year={data.chartYear} months={months} onViewMonth={onViewMonth} />}
    </div>
  )
}

function Dashboard({ rewards }) {
  const user = useAuthStore((state) => state.user)
  const [period, setPeriod] = useState('this_month')
  const [isSigningUp, setIsSigningUp] = useState(false)
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const [openMonth, setOpenMonth] = useState(null)
  const dashboard = useAgentDashboard(period)
  const { data: months = [] } = useAgentMonths()
  const { data: earnings } = useEarnings('agent')
  const recent = dashboard.data?.recent ?? []

  return (
    <>
      <section className="relative -mx-4 -mt-4 overflow-hidden bg-gradient-to-br from-[#2A6B5F] via-[#1C4B42] to-[#0D211D] px-4 py-6 text-white sm:mx-0 sm:mt-0 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:rounded-3xl sm:px-10 sm:py-7">
        <div className="pr-28 sm:pr-0">
          <p className="text-[15px]">{getGreeting()}</p>
          <h1 className="mt-1 break-words text-[24px] font-bold text-[#F1CE6B] lg:text-[32px]">{`${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Field Agent'}</h1>
          <p className="mt-2 flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[13px] font-medium text-[#183E36]"><BadgeCheck size={16} className="text-primary" /> Certified Field Agent</p>
          <p className="mt-3 text-[15px] leading-snug text-white/85">Sign people up in person and earn up to {rewards.currency} {rewards.profile + rewards.firstBooking} each.</p>
        </div>
        <div className="sm:flex sm:shrink-0 sm:items-center sm:gap-6">
          <img src="/images/rewards/agent.webp" alt="" width="124" height="127" className="absolute right-5 top-7 w-[104px] opacity-75 sm:static sm:hidden sm:w-[214px] lg:block lg:absolute lg:right-[25%] lg:top-0" />
          <Button variant="solid" onClick={() => setIsSigningUp(true)} className={`mt-5 h-13 sm:mt-0 sm:w-auto sm:px-7 ${CREAM_BUTTON}`}><Plus size={19} className='text-[#183E36]' /> Sign up someone</Button>
        </div>
      </section>

      <div className="mt-4"><PreviewTag /></div>

      <div className="mt-4 grid items-start gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-[17px] font-semibold text-text-1">Your numbers</h2>
              <FilterMenu label="Choose period" options={PERIODS} value={period} onChange={setPeriod} />
            </div>
            <LoadState query={dashboard}>
              {dashboard.data && <StatsCard data={dashboard.data} months={months} onViewMonth={setOpenMonth} />}
            </LoadState>
          </section>
          <div className="hidden lg:block"><EarningsCard compact earnings={earnings} onWithdraw={() => setIsWithdrawing(true)} payoutsTo="/field-agent/payouts" /></div>
        </div>

        <section className="rounded-3xl border border-border bg-surface px-4 pt-4 sm:px-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-text-1">Recent sign-ups</h2>
            <Link to="/field-agent/sign-ups" className="flex h-11 items-center text-[14px] font-medium text-primary dark:text-primary-light">See all</Link>
          </div>
          {recent.length > 0
            ? <ul className="m-0 list-none divide-y divide-border p-0">{recent.map((person) => <PersonRow key={person.id} person={person} stacked />)}</ul>
            : <p className="py-8 text-center text-[15px] text-text-3">{dashboard.isLoading ? 'Loading…' : 'People you sign up will show here.'}</p>}
        </section>
      </div>

      {isSigningUp && <SignUpDialog rewards={rewards} onClose={() => setIsSigningUp(false)} />}
      {openMonth && <MonthDialog initialMonth={openMonth} months={months} onClose={() => setOpenMonth(null)} />}
      <WithdrawDialog open={isWithdrawing} onClose={() => setIsWithdrawing(false)} earnings={earnings} scope="agent" payoutsTo="/field-agent/payouts" />
    </>
  )
}

export default function FieldAgentPage() {
  const status = useAgentStatus()
  return (
    <PageBody>
      <LoadState query={status}>
        {status.data?.isActive ? <Dashboard rewards={status.data.rewards} /> : <AccessRemoved />}
      </LoadState>
    </PageBody>
  )
}
