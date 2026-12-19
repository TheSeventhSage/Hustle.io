import { Link } from 'react-router-dom'
import { ChevronRight, CircleDollarSign, Copy, Link2, MessageCircle, Share2, UserRoundCheck } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { PreviewTag } from '../../../shared/components/PreviewTag.jsx'
import useUIStore from '../../../shared/store/ui.store.js'
import { useIssueReferralCode, useMyReferral, useReferralList } from '../referral.hooks.js'
import { copyText, getBlockingMessage, openWhatsApp } from '../referral.share.js'
import { REWARDS_AVAILABLE, useEarnings, useReferredPeople } from '../rewards.hooks.js'
import { Initials, PageBody } from '../components/RewardsUI.jsx'

function InfoRow({ icon: Icon, children, action }) {
  return (
    <li className="flex min-h-[76px] items-center gap-4 py-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EBF5F2] text-primary dark:bg-mist dark:text-primary-light"><Icon size={18} /></span>
      <div className="min-w-0 flex-1">{children}</div>
      {action}
    </li>
  )
}

function Panel({ title, children }) {
  return (
    <section>
      <h2 className="mb-2 text-[14px] font-semibold text-text-2">{title}</h2>
      <ul className="m-0 list-none divide-y divide-border rounded-2xl border border-border bg-surface px-5 py-0">{children}</ul>
    </section>
  )
}

export default function ReferEarnPage() {
  const { toastSuccess, toastError } = useUIStore()
  const shareQuery = useMyReferral()
  const issue = useIssueReferralCode()
  const listQuery = useReferralList()
  const peopleQuery = useReferredPeople()
  const { data: earnings } = useEarnings()

  const share = shareQuery.data
  const shareUrl = share?.shareUrl
  const reward = REWARDS_AVAILABLE && earnings ? `${earnings.currency} ${earnings.rewardAmount}` : null
  const people = REWARDS_AVAILABLE ? peopleQuery.data : listQuery.data?.pages.flatMap((page) => page.items)
  const error = issue.error ?? shareQuery.error
  const errorMessage = error && (getBlockingMessage(error) || 'Could not load your invite link.')

  const copy = async (text, label) => {
    try {
      await copyText(text)
      toastSuccess(`${label} copied.`)
    } catch {
      toastError(`Could not copy the ${label.toLowerCase()}.`)
    }
  }

  const shareLink = async () => {
    if (!navigator.share) return copy(shareUrl, 'Link')
    try {
      await navigator.share({ title: 'Join me on Hustle', url: shareUrl })
    } catch (shareError) {
      if (shareError?.name !== 'AbortError') copy(shareUrl, 'Link')
    }
  }

  const inviteButtons = shareUrl ? (
    <>
      <Button variant="solid" onClick={() => openWhatsApp(`Join me on Hustle: ${shareUrl}`)} className="h-13 bg-primary sm:max-w-[345px]">
        <MessageCircle size={20} /> Invite on WhatsApp
      </Button>
      <button type="button" onClick={shareLink} aria-label="Share another way" className="flex h-13 w-13 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-text-1 hover:bg-mist">
        <Share2 size={20} />
      </button>
    </>
  ) : error ? (
    !getBlockingMessage(error) && <Button variant="solid" onClick={() => { issue.reset(); shareQuery.refetch() }} className="h-13 sm:max-w-[345px]">Try again</Button>
  ) : (
    <Button variant="solid" isPending={shareQuery.isLoading || issue.isPending} onClick={() => issue.mutate()} className="h-13 bg-primary sm:max-w-[345px]">Create my link</Button>
  )

  const copyButton = (text, label) => (
    <button type="button" onClick={() => copy(text, label)} aria-label={`Copy ${label.toLowerCase()}`} className="-mr-3 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-text-1 hover:bg-mist">
      <Copy size={19} />
    </button>
  )

  return (
    <PageBody className="pb-28 sm:pb-10">
      <section className="relative -mx-4 -mt-4 flex items-center justify-between overflow-hidden bg-gradient-to-b from-[#F5DB92] via-[#FAEAC0] to-[#FCF2D6] px-4 py-5 text-[#183E36] sm:mx-0 sm:mt-0 sm:rounded-3xl sm:px-10 sm:py-8">
        <div className="min-w-0 flex-1">
          <h1 className="max-w-[230px] text-[24px] font-bold leading-tight sm:max-w-none lg:text-[32px]">{reward ? `Invite friends. Earn ${reward} each.` : 'Invite friends to Hustle.'}</h1>
          <p className="mt-2 max-w-[240px] text-[15px] leading-snug text-[#4A5A50] sm:max-w-none">{reward ? 'Paid into your wallet when they complete their profile.' : 'Share your link and see who joins.'}</p>
          <div className="mt-6 hidden gap-3 sm:flex">{inviteButtons}</div>
        </div>
        <img src="/images/rewards/gift.webp" alt="" width="164" height="200" className="h-auto w-[104px] shrink-0 sm:w-[170px]" />
      </section>

      {REWARDS_AVAILABLE && <div className="mt-4"><PreviewTag /></div>}
      {errorMessage && <p role="alert" className="mt-4 rounded-2xl border border-border bg-surface p-4 text-[15px] text-text-2">{errorMessage}</p>}

      <Link to="/refer/people" className="mt-5 flex min-h-14 items-center gap-3 rounded-2xl bg-[#EBF5F2] px-4 text-[15px] font-medium text-text-1 hover:brightness-98 dark:bg-mist">
        {people?.length > 0 && (
          <span className="flex">
            {people.slice(0, 2).map((person, index) => <Initials key={person.id} name={person.name} className={`h-8 w-8 bg-[#FAE8AE] text-[12px] ring-2 ring-surface dark:bg-[#FAE8AE] dark:text-[#183E36] ${index ? '-ml-2' : ''}`} />)}
          </span>
        )}
        <span className="flex-1">View all your referrals</span>
        <ChevronRight size={20} />
      </Link>

      <div className="mt-7 grid items-start gap-7 lg:grid-cols-2 lg:gap-6">
        {shareUrl && (
          <Panel title="Share your invite">
            <InfoRow icon={Link2} action={copyButton(shareUrl, 'Link')}>
              <p className="text-[13px] text-text-3">Invite link</p>
              <p className="truncate text-[15px] font-medium text-text-1">{shareUrl.replace(/^https?:\/\//, '')}</p>
            </InfoRow>
            {share.code && (
              <InfoRow icon={Share2} action={copyButton(share.code, 'Code')}>
                <p className="text-[13px] text-text-3">Referral code</p>
                <p className="text-[17px] font-bold tracking-wide text-text-1">{share.code}</p>
              </InfoRow>
            )}
          </Panel>
        )}
        <Panel title="How it works">
          <InfoRow icon={Share2}>
            <p className="text-[15px] font-medium text-text-1">Share your link</p>
            <p className="text-[14px] text-text-3">Send it on WhatsApp or any app.</p>
          </InfoRow>
          <InfoRow icon={UserRoundCheck}>
            <p className="text-[15px] font-medium text-text-1">They join and verify</p>
            <p className="text-[14px] text-text-3">{reward ? 'Phone, name, photo and Ghana Card.' : 'They sign up with your link or code.'}</p>
          </InfoRow>
          {reward && (
            <InfoRow icon={CircleDollarSign}>
              <p className="text-[15px] font-medium text-text-1">You get {reward}</p>
              <p className="text-[14px] text-text-3">Lands in your wallet after a short check.</p>
            </InfoRow>
          )}
        </Panel>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 flex gap-3 border-t border-border bg-surface px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 empty:hidden sm:hidden">{inviteButtons}</div>
    </PageBody>
  )
}
