import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { format } from 'date-fns'
import { Banknote, ChevronRight, ReceiptText } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { PreviewTag } from '../../../shared/components/PreviewTag.jsx'
import { ResponsiveDialog } from '../../../shared/components/ResponsiveDialog.jsx'
import { cn } from '../../../shared/utils/cn.js'
import { EmptyPanel, LoadState, money, PageBody, PageHeading, Tabs } from '../components/RewardsUI.jsx'
import { TransactionDetails } from '../components/TransactionDetails.jsx'
import { formatDate } from '../referral.share.js'
import { usePayouts } from '../rewards.hooks.js'

const TABS = [{ value: 'all', label: 'All' }, { value: 'bonus', label: 'Earned' }, { value: 'withdrawal', label: 'Withdrawn' }]
const STATUS_LABELS = { failed: 'Failed', reversed: 'Reversed', completed: 'Completed' }

function describe(payout) {
  const isWithdrawal = payout.kind === 'withdrawal'
  const sign = payout.status === 'failed' ? '' : isWithdrawal ? '−' : '+'
  return {
    title: isWithdrawal ? 'Withdrawal to MoMo' : 'Referral bonus',
    amount: `${sign}${money(payout.amount)}`,
    tone: payout.status === 'failed' ? 'text-error' : payout.status === 'reversed' ? 'text-text-3 line-through' : isWithdrawal ? 'text-text-1' : 'text-primary dark:text-primary-light',
  }
}

function groupByMonth(payouts) {
  const groups = new Map()
  payouts.forEach((payout) => {
    const label = format(new Date(payout.date), 'MMMM yyyy')
    groups.set(label, [...(groups.get(label) ?? []), payout])
  })
  return [...groups]
}

export default function PayoutHistoryPage({ scope = 'referral' }) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab] = useState('all')
  const query = usePayouts(scope)
  const payouts = (query.data ?? []).filter((payout) => tab === 'all' || payout.kind === tab)
  const selected = query.data?.find((payout) => payout.id === searchParams.get('receipt'))
  const isAgent = scope === 'agent'

  return (
    <PageBody>
      <PageHeading title="Payout history" backTo={isAgent ? '/field-agent' : '/refer/people'} />
      <div className="mb-3"><PreviewTag /></div>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />

      <div className="mt-5">
        <LoadState query={query}>
          {!payouts.length && (
            <EmptyPanel
              title="No payouts yet"
              text={isAgent ? 'When someone you sign up completes their profile, the bonus shows up here.' : 'When a friend you invite completes their profile, the bonus shows up here.'}
              action={<Button variant="solid" onClick={() => navigate(isAgent ? '/field-agent' : '/refer')}>{isAgent ? 'Sign up someone' : 'Invite friends'}</Button>}
            >
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FEF1D0] text-[#8A5A12]"><ReceiptText size={34} strokeWidth={1.4} /></span>
            </EmptyPanel>
          )}
          {groupByMonth(payouts).map(([month, items]) => (
            <section key={month} className="mb-7">
              <h2 className="mb-3 text-[14px] font-medium text-text-2">{month}</h2>
              <ul className="m-0 list-none divide-y divide-border rounded-2xl border border-border bg-surface px-4 py-0 sm:px-6">
                {items.map((payout) => {
                  const view = describe(payout)
                  return (
                    <li key={payout.id}>
                      <button type="button" onClick={() => setSearchParams({ receipt: payout.id })} className="flex min-h-[70px] w-full cursor-pointer items-center gap-3 border-none bg-transparent p-0 text-left sm:gap-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mist text-text-2"><Banknote size={19} /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[15px] font-medium text-text-1">{view.title}</span>
                          <span className="block text-[13px] text-text-3">{formatDate(payout.date)}</span>
                        </span>
                        <span className="text-right">
                          <span className={cn('block whitespace-nowrap text-[15px] font-semibold tabular-nums', view.tone)}>{view.amount}</span>
                          {payout.status !== 'completed' && <span className={cn('block text-[13px]', payout.status === 'failed' ? 'text-error' : 'text-text-3')}>{STATUS_LABELS[payout.status]}</span>}
                        </span>
                        <ChevronRight size={18} className="hidden shrink-0 text-text-3 sm:block" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </LoadState>
      </div>

      <ResponsiveDialog open={Boolean(selected)} onClose={() => setSearchParams({})} title="Transaction details" mobile="sheet">
        {selected && (
          <div className="pb-3">
            <TransactionDetails rows={[
              { label: 'Type', value: describe(selected).title },
              { label: 'Amount', value: money(selected.amount) },
              { label: 'Status', value: STATUS_LABELS[selected.status] },
              { label: 'To', value: selected.account && `${selected.account.shortName} · ${selected.account.number}` },
              { label: 'Account name', value: selected.account?.name },
              { label: 'Date', value: formatDate(selected.date) },
              { label: 'Reference', value: selected.reference },
            ]} />
          </div>
        )}
      </ResponsiveDialog>
    </PageBody>
  )
}
