import { useEffect, useId, useState } from 'react'
import { CircleCheck, TriangleAlert } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { ResponsiveDialog, StatusMessage } from '../../../shared/components/ResponsiveDialog.jsx'
import { cn } from '../../../shared/utils/cn.js'
import { useConfirmSignUpCode, useSendSignUpCode } from '../agent.hooks.js'
import { maskPhone } from '../agent.utils.js'
import { COUNTRIES } from '../countries.js'
import { CodeInput } from './CodeInput.jsx'
import { PhoneField } from './PhoneField.jsx'

const RESEND_SECONDS = 45
const KINDS = [{ value: 'Customer', label: 'Customer' }, { value: 'Provider', label: 'Service provider' }]

export function SignUpDialog({ rewards, onClose }) {
  const formId = useId()
  const [step, setStep] = useState('details')
  const [kind, setKind] = useState('Customer')
  const [name, setName] = useState('')
  const [country, setCountry] = useState(COUNTRIES[0])
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(0)
  const sendCode = useSendSignUpCode()
  const confirmCode = useConfirmSignUpCode()

  const fullName = name.trim()
  const firstName = fullName.split(/\s+/)[0] || ''
  const maskedPhone = maskPhone(country.dialCode, phone)
  const isCounting = step === 'code' && secondsLeft > 0

  useEffect(() => {
    if (!isCounting) return undefined
    const timer = setInterval(() => setSecondsLeft((current) => Math.max(0, current - 1)), 1000)
    return () => clearInterval(timer)
  }, [isCounting])

  const send = async () => {
    try {
      const result = await sendCode.mutateAsync({ name: fullName, kind, dialCode: country.dialCode, phone })
      if (result.alreadyRegistered) return setStep('exists')
      setCode('')
      confirmCode.reset()
      setSecondsLeft(RESEND_SECONDS)
      setStep('code')
    } catch {
      // The current step shows the send error.
    }
  }

  const confirm = async () => {
    try {
      await confirmCode.mutateAsync({ name: fullName, kind, dialCode: country.dialCode, phone, code })
      setStep('done')
    } catch {
      // The code step shows the confirm error.
    }
  }

  const startAgain = () => {
    setName('')
    setPhone('')
    setCode('')
    sendCode.reset()
    confirmCode.reset()
    setStep('details')
  }

  if (step === 'done' || step === 'exists') {
    const isDone = step === 'done'
    const profileText = `You'll earn ${rewards.currency} ${rewards.profile} when they complete their profile`
    return (
      <ResponsiveDialog
        open
        onClose={onClose}
        label={isDone ? 'Account ready' : 'Number already registered'}
        footer={(
          <div className="space-y-2">
            <Button variant="solid" onClick={isDone ? startAgain : () => { setPhone(''); setStep('details') }}>{isDone ? 'Sign up another person' : 'Use a different number'}</Button>
            <Button variant="outline" onClick={onClose} className="border-none text-primary dark:text-primary-light">Back to dashboard</Button>
          </div>
        )}
      >
        {isDone ? (
          <StatusMessage icon={CircleCheck} title={`${firstName}'s account is ready`}>
            {firstName} is now linked to you. {profileText}{kind === 'Customer' ? `, and ${rewards.currency} ${rewards.firstBooking} when they finish their first booking` : ''}.
          </StatusMessage>
        ) : (
          <StatusMessage icon={TriangleAlert} tone="bad" title="This number already has an account">
            {maskedPhone} is already on Hustle, so it can&apos;t be signed up again or linked to you.
          </StatusMessage>
        )}
      </ResponsiveDialog>
    )
  }

  if (step === 'code') {
    const errorMessage = confirmCode.error?.message ?? sendCode.error?.message
    return (
      <ResponsiveDialog
        open
        onClose={onClose}
        onBack={() => setStep('details')}
        title="Confirm with code"
        subtitle={`Ask ${firstName} for the 6-digit code sent to ${maskedPhone}.`}
        footer={(
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep('details')} className="hidden w-2/5 text-primary sm:flex dark:text-primary-light">Back</Button>
            <Button type="submit" form={formId} variant="solid" disabled={code.length !== 6} isPending={confirmCode.isPending}>Confirm and create account</Button>
          </div>
        )}
      >
        <form id={formId} onSubmit={(event) => { event.preventDefault(); if (code.length === 6) confirm() }}>
          <CodeInput value={code} onChange={(next) => { setCode(next); if (confirmCode.error) confirmCode.reset() }} hasError={Boolean(confirmCode.error)} />
          {errorMessage && <p role="alert" className="mt-3 text-[14px] text-error">{errorMessage}</p>}
          <div className="mt-2 flex min-h-11 items-center text-[14px] text-text-3">
            {secondsLeft > 0 && !confirmCode.error
              ? `Resend code in 0:${String(secondsLeft).padStart(2, '0')}`
              : <>Didn&apos;t get it? <button type="button" onClick={send} disabled={sendCode.isPending || secondsLeft > 0} className="h-11 cursor-pointer border-none bg-transparent px-2 text-[14px] font-semibold text-primary disabled:cursor-default disabled:text-text-3 dark:text-primary-light">{secondsLeft > 0 ? `Send a new code in 0:${String(secondsLeft).padStart(2, '0')}` : 'Send a new code'}</button></>}
          </div>
        </form>
      </ResponsiveDialog>
    )
  }

  const canSend = fullName.length > 1 && phone.length >= 7
  return (
    <ResponsiveDialog
      open
      onClose={onClose}
      title="Sign up someone"
      subtitle="Enter their details. We'll text them a code to confirm."
      footer={(
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="hidden text-primary sm:flex dark:text-primary-light">Cancel</Button>
          <Button type="submit" form={formId} variant="solid" disabled={!canSend} isPending={sendCode.isPending}><span className="truncate">Send code{firstName ? ` to ${firstName}` : ''}</span></Button>
        </div>
      )}
    >
      <form id={formId} onSubmit={(event) => { event.preventDefault(); if (canSend) send() }} className="space-y-5">
        <div role="radiogroup" aria-label="Account type" className="flex rounded-full bg-mist p-1">
          {KINDS.map((item) => (
            <label key={item.value} className={cn('flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full text-[15px] has-focus-visible:ring-2 has-focus-visible:ring-primary', kind === item.value ? 'bg-surface font-semibold text-text-1 shadow-sm' : 'text-text-3')}>
              <input type="radio" name="agent-kind" checked={kind === item.value} onChange={() => setKind(item.value)} className="sr-only" />
              {item.label}
            </label>
          ))}
        </div>
        <label className="block text-[14px] font-medium">
          Full name
          <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" className="mt-2 h-13 w-full rounded-xl border border-border bg-surface px-4 text-[16px] font-normal text-text-1 outline-none focus:border-primary" />
        </label>
        <PhoneField country={country} onCountryChange={setCountry} phone={phone} onPhoneChange={setPhone} />
        {sendCode.error ? <p role="alert" className="text-[14px] text-error">{sendCode.error.message}</p> : <p className="-mt-2 text-[14px] text-text-3">We'll text a 6-digit code to this number.</p>}
      </form>
    </ResponsiveDialog>
  )
}
