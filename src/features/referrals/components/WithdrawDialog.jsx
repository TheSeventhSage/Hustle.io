import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronUp, CircleAlert, CircleCheck, Hourglass, Plus, Smartphone } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { ResponsiveDialog, StatusMessage } from '../../../shared/components/ResponsiveDialog.jsx'
import { cn } from '../../../shared/utils/cn.js'
import { useAddPayoutAccount, usePayoutAccounts, useWithdrawEarnings } from '../rewards.hooks.js'
import { TransactionDetails } from './TransactionDetails.jsx'
import { money } from './RewardsUI.jsx'

const NETWORKS = ['MTN Mobile Money', 'Telecel Cash', 'AirtelTigo Money']
const FIELD = 'h-13 w-full rounded-xl border bg-surface px-4 text-[16px] text-text-1 outline-none focus:border-primary'

function getAmountError(value, earnings) {
  const { available, minWithdrawal, rewardAmount, currency } = earnings
  if (available < minWithdrawal) {
    const friends = Math.ceil((minWithdrawal - available) / rewardAmount)
    return `The minimum withdrawal is ${money(minWithdrawal, currency)}. Invite ${friends === 1 ? 'one more friend' : `${friends} more friends`} to reach it.`
  }
  if (value === '') return null
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return 'Enter a valid amount.'
  if (Number(value) < minWithdrawal) return `The minimum withdrawal is ${money(minWithdrawal, currency)}.`
  if (Number(value) > available) return `You can withdraw up to ${money(available, currency)}.`
  return null
}

function AccountPicker({ accounts, selected, onSelect, onAdd }) {
  const [open, setOpen] = useState(false)
  const Chevron = open ? ChevronUp : ChevronDown

  return (
    <div>
      <button type="button" onClick={() => setOpen((current) => !current)} aria-expanded={open} className={cn(FIELD, 'flex cursor-pointer items-center justify-between gap-3 text-left', open ? 'border-primary' : 'border-border')}>
        <span className="truncate">{selected ? `${selected.network} · ${selected.number}` : 'Choose a number'}</span>
        <Chevron size={20} className="shrink-0 text-text-3" />
      </button>
      {open && (
        <div className="mt-2 rounded-xl border border-border p-1.5">
          {accounts.map((account) => (
            <button key={account.id} type="button" aria-pressed={account.id === selected?.id} onClick={() => { onSelect(account.id); setOpen(false) }} className={cn('flex w-full cursor-pointer items-center gap-3 rounded-lg border-none px-3 py-2.5 text-left', account.id === selected?.id ? 'bg-[#EBF5F2] dark:bg-mist' : 'bg-transparent hover:bg-mist')}>
              <Smartphone size={20} className="shrink-0 text-primary" />
              <span className="min-w-0">
                <span className="block text-[15px] font-medium text-text-1">{account.network}</span>
                <span className="block truncate text-[13px] text-text-3">{account.number} · {account.name}</span>
              </span>
            </button>
          ))}
          <button type="button" onClick={onAdd} className="flex h-13 w-full cursor-pointer items-center gap-3 border-x-0 border-b-0 border-t border-border bg-transparent px-3 text-[15px] font-medium text-primary dark:text-primary-light">
            <Plus size={20} /> Add a mobile money number
          </button>
        </div>
      )}
    </div>
  )
}

function AddAccountForm({ onDone, formId, network, setNetwork, number, setNumber, mutation }) {
  return (
    <form id={formId} onSubmit={(event) => { event.preventDefault(); onDone() }}>
      <fieldset className="m-0 border-none p-0">
        <legend className="mb-2 p-0 text-[14px] font-medium">Network</legend>
        <div className="space-y-2">
          {NETWORKS.map((item) => (
            <label key={item} className={cn('flex h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 text-[15px]', network === item ? 'border-primary bg-[#EBF5F2] dark:bg-mist' : 'border-border')}>
              <input type="radio" name="network" checked={network === item} onChange={() => setNetwork(item)} className="accent-primary" /> {item}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-5 block text-[14px] font-medium">
        Mobile money number
        <input value={number} onChange={(event) => setNumber(event.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" autoComplete="tel-national" placeholder="0551234567" className={cn(FIELD, 'mt-2 border-border')} />
      </label>
      {mutation.error && <p role="alert" className="mt-2 text-[14px] text-error">{mutation.error.message}</p>}
    </form>
  )
}

function WithdrawFlow({ scope, earnings, payoutsTo, onClose }) {
  const navigate = useNavigate()
  const formId = useId()
  const [step, setStep] = useState('form')
  const [amount, setAmount] = useState(earnings.available < earnings.minWithdrawal ? earnings.available.toFixed(2) : '')
  const [accountId, setAccountId] = useState(null)
  const [network, setNetwork] = useState(NETWORKS[0])
  const [number, setNumber] = useState('')
  const accountsQuery = usePayoutAccounts()
  const addAccount = useAddPayoutAccount()
  const withdraw = useWithdrawEarnings()

  const accounts = accountsQuery.data ?? []
  const account = accounts.find((item) => item.id === accountId) ?? accounts[0]
  const { currency, fee } = earnings
  const amountError = getAmountError(amount, earnings)
  const canContinue = amount !== '' && !amountError && Boolean(account)
  const value = Number(amount)
  const destination = account ? `${account.shortName} ${account.number}` : ''

  const rows = [
    { label: 'To', value: account ? `${account.shortName} · ${account.number}` : '' },
    { label: 'Account name', value: account?.name },
    { label: 'Fee', value: money(fee, currency) },
    { label: "You'll receive", value: money(value - fee, currency) },
  ]

  const saveAccount = async () => {
    try {
      const saved = await addAccount.mutateAsync({ network, number })
      setAccountId(saved.id)
      setStep('form')
    } catch {
      // The form shows the error from the mutation.
    }
  }

  const send = async () => {
    setStep('sending')
    try {
      await withdraw.mutateAsync({ scope, amount: value, account })
      setStep('sent')
    } catch {
      setStep('failed')
    }
  }

  if (step === 'add') {
    return (
      <ResponsiveDialog
        open
        onClose={onClose}
        onBack={() => setStep('form')}
        title="Add a mobile money number"
        footer={(
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep('form')} className="hidden sm:flex">Back</Button>
            <Button type="submit" form={formId} variant="solid" disabled={number.length !== 10} isPending={addAccount.isPending}>Save number</Button>
          </div>
        )}
      >
        <AddAccountForm formId={formId} onDone={saveAccount} network={network} setNetwork={setNetwork} number={number} setNumber={setNumber} mutation={addAccount} />
      </ResponsiveDialog>
    )
  }

  if (step === 'confirm') {
    return (
      <ResponsiveDialog
        open
        onClose={onClose}
        title="Confirm withdrawal"
        mobile="sheet"
        footer={(
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep('form')} className="text-primary dark:text-primary-light">Cancel</Button>
            <Button variant="solid" onClick={send}>Withdraw {money(value, currency)}</Button>
          </div>
        )}
      >
        <p className="text-center text-[15px] text-text-3">You&apos;re withdrawing</p>
        <p className="mb-6 mt-1 text-center text-[32px] font-bold tabular-nums">{money(value, currency)}</p>
        <TransactionDetails rows={rows} />
      </ResponsiveDialog>
    )
  }

  if (step === 'sending') {
    return (
      <ResponsiveDialog open onClose={onClose} dismissible={false} label="Sending your money" width="sm:max-w-[440px]">
        <div role="status" className="pb-6">
          <StatusMessage icon={Hourglass} tone="warning" title={`Sending ${money(value, currency)}`}>
            We&apos;re sending your money to {destination}. Please don&apos;t close this page.
          </StatusMessage>
        </div>
      </ResponsiveDialog>
    )
  }

  if (step === 'failed') {
    return (
      <ResponsiveDialog
        open
        onClose={onClose}
        label="Withdrawal failed"
        footer={(
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose}>Close</Button>
            <Button variant="solid" onClick={() => setStep('confirm')}>Try again</Button>
          </div>
        )}
      >
        <StatusMessage icon={CircleAlert} tone="bad" title="Money not sent">{withdraw.error?.message}</StatusMessage>
      </ResponsiveDialog>
    )
  }

  if (step === 'sent') {
    return (
      <ResponsiveDialog
        open
        onClose={onClose}
        label="Money sent"
        footer={(
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <Button variant="outline" onClick={() => navigate(`${payoutsTo}?receipt=${withdraw.data.id}`)} className="text-primary dark:text-primary-light">View receipt</Button>
            <Button variant="solid" onClick={onClose}>Done</Button>
          </div>
        )}
      >
        <StatusMessage icon={CircleCheck} title="Money sent">{money(value, currency)} has been sent to {destination}.</StatusMessage>
        <div className="mt-6">
          <TransactionDetails rows={[...rows, { label: 'Reference', value: withdraw.data.reference }]} />
        </div>
      </ResponsiveDialog>
    )
  }

  return (
    <ResponsiveDialog
      open
      onClose={onClose}
      title="Withdraw earnings"
      footer={(
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="hidden text-primary sm:flex dark:text-primary-light">Cancel</Button>
          <Button type="submit" form={formId} variant="solid" disabled={!canContinue}>Withdraw</Button>
        </div>
      )}
    >
      <form id={formId} onSubmit={(event) => { event.preventDefault(); if (canContinue) setStep('confirm') }} className="space-y-5">
        <div className="rounded-2xl bg-[#FEF1D0] px-5 py-4 text-[#183E36]">
          <p className="text-[14px]">Available earnings</p>
          <p className="mt-1 text-[30px] font-bold tabular-nums">{money(earnings.available, currency)}</p>
        </div>
        <div>
          <label className="block text-[14px] font-medium">
            Amount ({currency})
            <input value={amount} onChange={(event) => setAmount(event.target.value.trim())} inputMode="decimal" autoComplete="off" placeholder="0.00" aria-invalid={Boolean(amountError)} className={cn(FIELD, 'mt-2', amountError ? 'border-error' : 'border-border')} />
          </label>
          <p role={amountError ? 'alert' : undefined} className={cn('mt-2 text-[14px]', amountError ? 'text-error' : 'text-text-3')}>
            {amountError ?? `You can withdraw up to ${money(earnings.available, currency)}.`}
          </p>
        </div>
        <div>
          <p className="mb-2 text-[14px] font-medium">Send to</p>
          <AccountPicker accounts={accounts} selected={account} onSelect={setAccountId} onAdd={() => setStep('add')} />
        </div>
      </form>
    </ResponsiveDialog>
  )
}

export function WithdrawDialog({ open, earnings, ...props }) {
  if (!open || !earnings) return null
  return <WithdrawFlow earnings={earnings} {...props} />
}
