import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarDays, UserRound } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { LoadMoreButton } from '../../../shared/components/LoadMoreButton.jsx'
import { PreviewTag } from '../../../shared/components/PreviewTag.jsx'
import { EarningsCard, EmptyPanel, LoadState, PageBody, PageHeading, PeopleList, Tabs } from '../../referrals/components/RewardsUI.jsx'
import { WithdrawDialog } from '../../referrals/components/WithdrawDialog.jsx'
import { useEarnings } from '../../referrals/rewards.hooks.js'
import { useAgentMonths, useAgentSignUps, useAgentStatus } from '../agent.hooks.js'
import { buildMonthOptions } from '../agent.utils.js'
import { AccessRemoved } from '../components/AccessRemoved.jsx'
import { FilterMenu } from '../components/FilterMenu.jsx'
import { SignUpDialog } from '../components/SignUpDialog.jsx'

const PAGE_SIZE = 20

function SignUps({ rewards }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab] = useState('pending')
  const [kind, setKind] = useState('all')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const [isSigningUp, setIsSigningUp] = useState(false)
  const { data: earnings } = useEarnings('agent')
  const { data: months = [] } = useAgentMonths()
  const query = useAgentSignUps()

  const monthOptions = buildMonthOptions(months)
  const requestedMonth = searchParams.get('month')
  const month = monthOptions.some((option) => option.value === requestedMonth) ? requestedMonth : 'all'
  const inMonth = (query.data ?? []).filter((person) => month === 'all' || person.joinedAt.startsWith(month))
  const matching = inMonth.filter((person) => kind === 'all' || person.kind === kind)
  const completed = matching.filter((person) => person.completedAt)
  const pending = matching.filter((person) => !person.completedAt)
  const shown = tab === 'completed' ? completed : pending
  const isFiltered = month !== 'all' || kind !== 'all'
  const countKind = (value) => inMonth.filter((person) => person.kind === value).length

  const changeMonth = (value) => {
    setLimit(PAGE_SIZE)
    setSearchParams(value === 'all' ? {} : { month: value }, { replace: true })
  }

  return (
    <>
      <div className="mb-3"><PreviewTag /></div>
      <EarningsCard earnings={earnings} onWithdraw={() => setIsWithdrawing(true)} payoutsTo="/field-agent/payouts" />

      <div className="mb-5 mt-6 lg:flex lg:items-end lg:border-b lg:border-border">
        <Tabs
          value={tab}
          onChange={(value) => { setTab(value); setLimit(PAGE_SIZE) }}
          tabs={[
            { value: 'pending', label: isFiltered ? `Pending · ${pending.length}` : 'Pending' },
            { value: 'completed', label: isFiltered ? `Completed · ${completed.length}` : 'Completed' },
          ]}
        />
        <div className="mt-4 flex justify-end gap-2 lg:mb-2 lg:mt-0">
          <FilterMenu icon={CalendarDays} label="Filter by month" limit={6} options={monthOptions} value={month} onChange={changeMonth} onClear={month !== 'all' ? () => changeMonth('all') : undefined} />
          <FilterMenu
            icon={UserRound}
            label="Filter by account type"
            value={kind}
            onChange={(value) => { setKind(value); setLimit(PAGE_SIZE) }}
            options={[
              { value: 'all', label: 'Everyone', count: inMonth.length },
              { value: 'Customer', label: 'Customers', count: countKind('Customer') },
              { value: 'Provider', label: 'Service providers', count: countKind('Provider') },
            ]}
          />
        </div>
      </div>

      <LoadState query={query}>
        {shown.length > 0 && <PeopleList people={shown.slice(0, limit)} />}
        {!shown.length && (tab === 'completed'
          ? <EmptyPanel title="No completed sign-ups yet." />
          : <EmptyPanel title="No sign-ups yet." text="People you sign up in person will appear here." action={<Button variant="solid" onClick={() => setIsSigningUp(true)}>Sign up someone</Button>} />)}
        <LoadMoreButton loadMore={{ show: shown.length > limit, loading: false, label: 'Show more', onClick: () => setLimit((current) => current + PAGE_SIZE) }} />
      </LoadState>

      {isSigningUp && <SignUpDialog rewards={rewards} onClose={() => setIsSigningUp(false)} />}
      <WithdrawDialog open={isWithdrawing} onClose={() => setIsWithdrawing(false)} earnings={earnings} scope="agent" payoutsTo="/field-agent/payouts" />
    </>
  )
}

export default function YourSignUpsPage() {
  const status = useAgentStatus()
  return (
    <PageBody>
      <PageHeading title="Your sign-ups" backTo="/field-agent" />
      <LoadState query={status}>
        {status.data?.isActive ? <SignUps rewards={status.data.rewards} /> : <AccessRemoved />}
      </LoadState>
    </PageBody>
  )
}
