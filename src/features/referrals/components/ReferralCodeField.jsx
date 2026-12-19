import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Input } from '../../../shared/components/Input.jsx'
import { Button } from '../../../shared/components/Button.jsx'
import { useReferralCapture } from '../referral.hooks.js'
import { clearPendingReferral, getPendingReferral, parseReferralCode } from '../referral.storage.js'

export function ReferralCodeField() {
  const [pending, setPending] = useState(() => getPendingReferral())
  const [isOpen, setIsOpen] = useState(false)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const { mutate: capture, isPending } = useReferralCapture()

  const apply = () => {
    const code = parseReferralCode(value)
    if (!code) {
      setError("That code isn't valid.")
      return
    }

    setError('')
    capture(code, {
      onSuccess: () => {
        setPending(getPendingReferral())
        setIsOpen(false)
        setValue('')
      },
      onError: (err) => {
        setError([400, 404, 410, 422].includes(err?.status) ? "That code isn't valid." : 'Could not apply the code. Try again.')
      },
    })
  }

  const remove = () => {
    clearPendingReferral()
    setPending(null)
  }

  if (pending) {
    return (
      <div className="mb-6 flex items-center justify-between gap-3 text-[14px]">
        <span className="flex items-center gap-2 text-text-2">
          <CheckCircle2 size={18} className="text-primary dark:text-primary-light" />
          Invite applied
        </span>
        <button
          type="button"
          onClick={remove}
          className="cursor-pointer border-none bg-transparent px-2 py-3 font-medium text-text-3 hover:text-text-1"
        >
          Remove
        </button>
      </div>
    )
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mb-6 cursor-pointer border-none bg-transparent py-3 text-[14px] font-medium text-primary hover:underline dark:text-primary-light"
      >
        Have an invite code?
      </button>
    )
  }

  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="flex-1">
        <Input
          label="Invite code"
          placeholder="Enter code or paste link"
          value={value}
          error={error}
          autoComplete="off"
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return
            event.preventDefault()
            apply()
          }}
        />
      </div>
      <Button
        variant="outline"
        isPending={isPending}
        onClick={apply}
        className="mt-[22px] h-[46px] w-auto shrink-0 rounded-[10px] px-5 text-[14px]"
      >
        Apply
      </Button>
    </div>
  )
}
