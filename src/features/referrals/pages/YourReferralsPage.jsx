import { useState } from 'react'
import { LoadMoreButton } from '../../../shared/components/LoadMoreButton.jsx'
import { PreviewTag } from '../../../shared/components/PreviewTag.jsx'
import { EarningsCard, EmptyPanel, LoadState, PageBody, PageHeading, PeopleList, Tabs } from '../components/RewardsUI.jsx'
import { WithdrawDialog } from '../components/WithdrawDialog.jsx'
import { useReferralList } from '../referral.hooks.js'
import { formatProgress } from '../referral.share.js'
import { REWARDS_AVAILABLE, useEarnings, useReferredPeople } from '../rewards.hooks.js'

const EMPTY_TEXT = 'People you invite will appear here when they sign up.'

function LiveReferrals() {
  const query = useReferralList()
  const people = (query.data?.pages.flatMap((page) => page.items) ?? []).map((item) => {
    const isBlocked = item.attributionStatus === 'blocked'
    return { id: item.id, name: item.name, joinedAt: item.registeredAt, isBlocked, status: isBlocked ? 'Blocked' : formatProgress(item.progress) }
  })

  return (
    <LoadState query={query}>
      {people.length ? <PeopleList people={people} /> : <EmptyPanel title="No referrals yet." text={EMPTY_TEXT} />}
      <LoadMoreButton loadMore={{ show: Boolean(query.hasNextPage), loading: query.isFetchingNextPage, label: 'Show more', onClick: () => query.fetchNextPage() }} />
    </LoadState>
  )
}

function RewardedReferrals() {
  const [tab, setTab] = useState('pending')
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const { data: earnings } = useEarnings()
  const query = useReferredPeople()
  const people = (query.data ?? []).filter((person) => Boolean(person.completedAt) === (tab === 'completed'))

  return (
    <>
      <div className="mb-3"><PreviewTag /></div>
      <EarningsCard earnings={earnings} onWithdraw={() => setIsWithdrawing(true)} payoutsTo="/refer/payouts" />
      <div className="mb-5 mt-6"><Tabs value={tab} onChange={setTab} tabs={[{ value: 'pending', label: 'Pending' }, { value: 'completed', label: 'Completed' }]} /></div>
      <LoadState query={query}>
        {people.length > 0 && <PeopleList people={people} />}
        {!people.length && (tab === 'pending'
          ? <EmptyPanel title="No referrals yet." text={EMPTY_TEXT} />
          : <EmptyPanel title="No completed referrals yet." />)}
      </LoadState>
      <WithdrawDialog open={isWithdrawing} onClose={() => setIsWithdrawing(false)} earnings={earnings} scope="referral" payoutsTo="/refer/payouts" />
    </>
  )
}

export default function YourReferralsPage() {
  return (
    <PageBody>
      <PageHeading title="Your referrals" backTo="/refer" />
      {REWARDS_AVAILABLE ? <RewardedReferrals /> : <LiveReferrals />}
    </PageBody>
  )
}
