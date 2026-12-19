import { useState } from 'react'
import { Copy, Share2 } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { LoadMoreButton } from '../../../shared/components/LoadMoreButton.jsx'
import useUIStore from '../../../shared/store/ui.store.js'
import { useIssueReferralCode, useMyReferral, useReferralList, useReferralSummary } from '../referral.hooks.js'
import { copyText, formatDate, formatProgress, getBlockingMessage } from '../referral.share.js'

function ShareLink({ shareUrl }) {
  const { toastSuccess, toastError } = useUIStore()

  const copy = async () => {
    try {
      await copyText(shareUrl)
      toastSuccess('Link copied.')
    } catch {
      toastError('Could not copy the link.')
    }
  }

  const share = async () => {
    if (!navigator.share) {
      copy()
      return
    }

    try {
      await navigator.share({ title: 'Join me on Hustle', url: shareUrl })
    } catch (error) {
      if (error?.name !== 'AbortError') copy()
    }
  }

  return (
    <>
      <div className="flex items-center gap-2 rounded-xl border border-border bg-mist py-1 pl-4 pr-1">
        <span className="min-w-0 flex-1 truncate text-[16px] text-text-1">{shareUrl}</span>
        <button
          type="button"
          onClick={copy}
          aria-label="Copy invite link"
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-text-2 hover:bg-surface"
        >
          <Copy size={18} />
        </button>
      </div>
      <Button variant="solid" onClick={share} className="mt-4 bg-primary-btn text-white sm:w-auto sm:px-8">
        <Share2 size={18} /> Share invite link
      </Button>
    </>
  )
}

function CreateLink() {
  const { mutate: issue, isPending, error } = useIssueReferralCode()
  const message = error ? (getBlockingMessage(error) || error.message || 'Could not create your link. Try again.') : ''

  return (
    <>
      <Button variant="solid" isPending={isPending} onClick={() => issue()} className="bg-primary-btn text-white sm:w-auto sm:px-8">
        Create my link
      </Button>
      {message && <p className="mt-3 text-[14px] text-error">{message}</p>}
    </>
  )
}

function Stats() {
  const { data, isLoading, isError } = useReferralSummary()
  const [showWhy, setShowWhy] = useState(false)
  const tiles = [
    { label: 'Link opens', value: data?.captureSessions },
    { label: 'Sign-ups', value: data?.registeredReferrals },
    { label: 'Active', value: data?.activeReferrals },
    { label: 'Blocked', value: data?.blockedReferrals },
  ]

  return (
    <div className="mt-8">
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-xl bg-mist px-4 py-4">
            <p className="text-[22px] font-bold text-text-1">{isLoading || isError ? '–' : (tile.value ?? 0)}</p>
            <p className="text-[14px] text-text-3">{tile.label}</p>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setShowWhy((open) => !open)}
        aria-expanded={showWhy}
        className="mt-1 cursor-pointer border-none bg-transparent py-3 text-[14px] font-medium text-text-3 hover:text-text-1"
      >
        What do these mean?
      </button>
      {showWhy && (
        <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px] leading-relaxed text-text-3">
          <li>Link opens: visits from separate browsers, not unique people.</li>
          <li>Sign-ups: new accounts that joined with your link.</li>
          <li>Active or Blocked: whether each sign-up still counts for you.</li>
        </ul>
      )}
    </div>
  )
}

function JoinedList() {
  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useReferralList()
  const items = data?.pages.flatMap((page) => page.items) ?? []

  return (
    <div className="mt-8">
      <h4 className="mb-3 text-[16px] font-bold text-text-1">People who joined</h4>

      {isLoading && <p className="text-[14px] text-text-3">Loading…</p>}

      {isError && (
        <p className="text-[14px] text-text-3">
          Could not load this list.{' '}
          <button type="button" onClick={() => refetch()} className="cursor-pointer border-none bg-transparent p-0 font-medium text-primary hover:underline dark:text-primary-light">
            Try again
          </button>
        </p>
      )}

      {!isLoading && !isError && items.length === 0 && (
        <p className="text-[14px] text-text-3">No one has joined with your link yet.</p>
      )}

      {items.length > 0 && (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-[16px] font-medium text-text-1">{item.name}</p>
                <p className="text-[14px] text-text-3">
                  {[formatDate(item.registeredAt), formatProgress(item.progress)].filter(Boolean).join(' · ')}
                </p>
              </div>
              {item.attributionStatus === 'blocked' && (
                <span className="shrink-0 text-[14px] font-medium text-error">Blocked</span>
              )}
            </li>
          ))}
        </ul>
      )}

      <LoadMoreButton
        loadMore={{
          show: Boolean(hasNextPage),
          loading: isFetchingNextPage,
          label: 'Show more',
          onClick: () => fetchNextPage(),
        }}
      />
    </div>
  )
}

export function ReferralsSection() {
  const { data: share, isLoading, error, refetch } = useMyReferral()
  const blockingMessage = getBlockingMessage(error)

  return (
    <div>
      <h3 className="mb-2 text-[16px] font-bold text-text-1">Invite friends</h3>
      <p className="mb-6 text-[16px] leading-relaxed text-text-3">
        Share your link. People who sign up with it show up here.
      </p>

      {isLoading && <p className="text-[14px] text-text-3">Loading…</p>}

      {blockingMessage && <p className="text-[16px] text-text-2">{blockingMessage}</p>}

      {error && !blockingMessage && (
        <p className="text-[14px] text-text-3">
          Could not load your invite link.{' '}
          <button type="button" onClick={() => refetch()} className="cursor-pointer border-none bg-transparent p-0 font-medium text-primary hover:underline dark:text-primary-light">
            Try again
          </button>
        </p>
      )}

      {!isLoading && !error && (share?.shareUrl ? <ShareLink shareUrl={share.shareUrl} /> : <CreateLink />)}

      {!blockingMessage && (
        <>
          <Stats />
          <JoinedList />
        </>
      )}
    </div>
  )
}
