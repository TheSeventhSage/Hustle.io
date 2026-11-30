import { ArrowRight } from 'lucide-react'
import { formatMoney, formatEntryType, getWithdrawalStatusCopy, isRefundedWithdrawalStatus } from '../../walletData'
import { useWalletEntries } from '../../wallet.hooks.js'
import { useJobs } from '../../../../shared/hustles/jobs.hooks.js'
import { LOAD_MORE_PAGE_SIZE, useLoadMoreList } from '../../../../shared/hooks/useLoadMoreList.js'
import { LoadMoreButton } from '../../../../shared/components/LoadMoreButton.jsx'
import { WindowedList } from '../../../../shared/components/WindowedList.jsx'

function HustleRow({ item, currencyCode = 'NGN' }) {
  return (
    <div className="rounded-[14px] border border-border bg-surface px-4 py-4 sm:px-5 sm:py-[18px]">
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <span className="mb-1 block text-[14px] font-bold text-text-1">
            {item.title}
          </span>
          <span className="block text-[12px] text-text-4">
            Expected finish: {item.expected_completion_at ? new Date(item.expected_completion_at).toLocaleString('en-GB', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }) : '—'}
          </span>
        </div>
        <div className="sm:shrink-0 sm:text-right">
          <span className="mb-1 block text-[12px] text-text-4">
            Amount to receive
          </span>
          <span className="block text-[15px] font-extrabold text-primary">
            {formatMoney(item.amount, currencyCode)}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <span className="text-[12px] font-semibold text-text-3">
          Job #{item.id}
        </span>
        <a
          href="#"
          onClick={(event) => event.preventDefault()}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary no-underline"
        >
          View job <ArrowRight size={14} />
        </a>
      </div>
    </div>
  )
}

function EmptyHustleState({ title = 'No hustle is in progress' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-5 py-[60px]">
      <svg width="120" height="100" viewBox="0 0 120 100" fill="none">
        <rect x="20" y="45" width="80" height="40" rx="8" fill="#FDBA40" opacity="0.9" />
        <rect x="20" y="35" width="80" height="20" rx="4" fill="#F5A623" />
        <rect x="10" y="55" width="6" height="28" fill="#E8940F" />
        <rect x="104" y="55" width="6" height="28" fill="#E8940F" />
        <circle cx="32" cy="85" r="10" fill="#3d3d3d" />
        <circle cx="32" cy="85" r="5" fill="#888" />
        <circle cx="88" cy="85" r="10" fill="#3d3d3d" />
        <circle cx="88" cy="85" r="5" fill="#888" />
        <rect x="28" y="36" width="8" height="18" fill="#E8940F" rx="1" />
        <rect x="44" y="36" width="8" height="18" fill="#E8940F" rx="1" />
        <rect x="60" y="36" width="8" height="18" fill="#E8940F" rx="1" />
        <rect x="76" y="36" width="8" height="18" fill="#E8940F" rx="1" />
        <path d="M55 20 Q60 15 65 20" stroke="#888" strokeWidth="1.5" fill="none" />
        <path d="M62 18 Q65 12 70 16" stroke="#888" strokeWidth="1.5" fill="none" />
      </svg>
      <p className="text-[15px] font-bold text-primary">
        {title}
      </p>
      <p className="max-w-[280px] text-center text-[13px] leading-[1.6] text-text-3">
        In-progress jobs with the payout you will receive are shown here.
      </p>
    </div>
  )
}

const STATUS_CONFIG = {
  Approved: { color: 'var(--color-primary)' },
  Pending: { color: '#f59e0b' },
  Failed: { color: '#ef4444' },
  In_review: { color: '#3b82f6' },
}

export function WorkInProgressTab({ currencyCode = 'NGN' }) {
  const list = useLoadMoreList({
    resetKey: 'in_progress',
    usePage: (page) => {
      const query = useJobs({ status: 'in_progress', page, per_page: LOAD_MORE_PAGE_SIZE })
      return { ...query, items: query.data ?? [], meta: query.data?.meta }
    },
  })
  const { isLoading } = list
  const items = list.items.map((job) => ({
    id: job.id,
    title: job.title || `Job #${job.id}`,
    amount: job.provider_net_estimate ?? job.total_amount_due ?? job.base_amount ?? 0,
    expected_completion_at: job.expected_completion_at || job.scheduled_start_at,
  }))

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 py-6 md:grid-cols-2">
        {[1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-[14px] bg-mist" />)}
      </div>
    )
  }

  if (items.length === 0) return <EmptyHustleState />

  return (
    <>
      <WindowedList
        key={list.resetKey}
        items={items}
        className="grid grid-cols-1 gap-4 py-6 md:grid-cols-2"
        renderItem={(item) => (
          <HustleRow
            key={item.id}
            item={item}
            currencyCode={currencyCode}
          />
        )}
      />
      <LoadMoreButton loadMore={list.loadMore} />
    </>
  )
}

export function WorkInReviewTab({ currencyCode = 'NGN' }) {
  const list = useLoadMoreList({
    resetKey: 'in_review',
    usePage: (page) => {
      const query = useWalletEntries({ status: 'in_review', page, per_page: LOAD_MORE_PAGE_SIZE })
      return { ...query, items: query.data ?? [], meta: query.data?.meta }
    },
  })
  const { isLoading, items: entries } = list

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 py-6 md:grid-cols-2">
        {[1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-[14px] bg-mist" />)}
      </div>
    )
  }

  if (entries.length === 0) return <EmptyHustleState title="No hustle is in review" />

  return (
    <>
      <WindowedList
        key={list.resetKey}
        items={entries}
        className="grid grid-cols-1 gap-4 py-6 md:grid-cols-2"
        renderItem={(item) => (
          <HustleRow
            key={item.id}
            item={{ id: item.id, title: item.description, amount: item.amount }}
            currencyCode={currencyCode}
          />
        )}
      />
      <LoadMoreButton loadMore={list.loadMore} />
    </>
  )
}

export function TransactionHistoryTab({ onViewDetails, currencyCode = 'NGN' }) {
  const list = useLoadMoreList({
    resetKey: 'transactions',
    usePage: (page) => {
      const query = useWalletEntries({ page, per_page: LOAD_MORE_PAGE_SIZE })
      return { ...query, items: query.data ?? [], meta: query.data?.meta }
    },
  })
  const { isLoading, items: entries } = list

  const thStyle = {
    textAlign: 'left', fontSize: '13px', fontWeight: 600,
    color: 'var(--color-text-3)', padding: '12px 16px',
    borderBottom: '1px solid var(--color-border)',
    fontFamily: 'var(--ff-body)',
  }
  const tdStyle = {
    padding: '16px 16px', fontSize: '14px',
    color: 'var(--color-text-1)', fontFamily: 'var(--ff-body)',
    borderBottom: '1px solid var(--color-mist)',
    verticalAlign: 'middle',
  }

  return (
    <div style={{ paddingTop: '8px' }}>
      {isLoading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-4)', fontFamily: 'var(--ff-body)' }}>
          Loading transactions...
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={thStyle}>Amount</th>
                <th style={thStyle}>Date</th>
                <th style={thStyle}>Description</th>
                <th style={thStyle}>Type</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}></th>
              </tr>
            </thead>
            {entries.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={6} style={{ ...tdStyle, textAlign: 'center', color: 'var(--color-text-4)', padding: '40px' }}>
                    No transactions yet
                  </td>
                </tr>
              </tbody>
            ) : (
              <WindowedList
                key={list.resetKey}
                as="tbody"
                items={entries}
                spacerColSpan={6}
                renderItem={(tx) => {
                  const statusKey = tx.status ? tx.status.charAt(0).toUpperCase() + tx.status.slice(1) : 'Pending'
                  const sc = STATUS_CONFIG[statusKey] || STATUS_CONFIG.Pending
                  // Withdrawal rows use the handoff status copy; only `paid` is success.
                  const isWithdrawal = String(tx.entry_type || '').toLowerCase() === 'withdrawal'
                  const rawStatus = String(tx.status || '').toLowerCase()
                  const statusLabel = isWithdrawal ? getWithdrawalStatusCopy(tx.status) : statusKey
                  const statusColor = isWithdrawal
                    ? (rawStatus === 'paid' ? 'var(--color-success)' : isRefundedWithdrawalStatus(rawStatus) ? 'var(--color-error)' : sc.color)
                    : sc.color
                  const date = tx.created_at
                    ? new Date(tx.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                    : '—'

                  return (
                    <tr
                      key={tx.id}
                      style={{ transition: 'background 0.15s' }}
                      onMouseEnter={(event) => { event.currentTarget.style.background = 'var(--color-mist)' }}
                      onMouseLeave={(event) => { event.currentTarget.style.background = 'transparent' }}
                    >
                      <td style={tdStyle}>{formatMoney(tx.amount, currencyCode)}</td>
                      <td style={tdStyle}>{date}</td>
                      <td style={tdStyle}>{tx.description || '—'}</td>
                      <td style={tdStyle}>{formatEntryType(tx.entry_type)}</td>
                      <td style={tdStyle}>
                        <span style={{ color: statusColor, fontWeight: 600 }}>{statusLabel}</span>
                      </td>
                      <td style={{ ...tdStyle, textAlign: 'right' }}>
                        <button
                          onClick={() => onViewDetails(tx)}
                          style={{
                            background: 'var(--color-primary-btn)', color: 'white',
                            border: 'none', borderRadius: '50px',
                            padding: '7px 16px', fontSize: '12px', fontWeight: 700,
                            cursor: 'pointer', fontFamily: 'var(--ff-body)',
                            whiteSpace: 'nowrap', transition: 'background 0.2s',
                          }}
                          onMouseEnter={(event) => { event.currentTarget.style.background = 'var(--color-primary-sat)' }}
                          onMouseLeave={(event) => { event.currentTarget.style.background = 'var(--color-primary-btn)' }}
                        >
                          View details
                        </button>
                      </td>
                    </tr>
                  )
                }}
              />
            )}
          </table>
        </div>
      )}

      <LoadMoreButton loadMore={list.loadMore} />
    </div>
  )
}
