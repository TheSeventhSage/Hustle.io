import { useEffect, useRef } from 'react'
import { cn } from '../../../shared/utils/cn.js'

const LENGTH = 6

export function CodeInput({ value, onChange, hasError }) {
  const refs = useRef([])
  const latest = useRef(value)

  useEffect(() => { latest.current = value }, [value])

  const commit = (next) => {
    latest.current = next
    onChange(next)
  }

  const update = (index, text) => {
    const digits = text.replace(/\D/g, '')
    if (!digits && text) return
    const next = digits
      ? `${latest.current.slice(0, index)}${digits}${latest.current.slice(index + digits.length)}`.slice(0, LENGTH)
      : latest.current.slice(0, index)
    commit(next)
    if (digits) refs.current[Math.min(index + digits.length, LENGTH - 1)]?.focus()
  }

  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
      {Array.from({ length: LENGTH }, (_, index) => (
        <input
          key={index}
          ref={(element) => { refs.current[index] = element }}
          value={value[index] ?? ''}
          onChange={(event) => update(index, event.target.value)}
          onPaste={(event) => { event.preventDefault(); update(index, event.clipboardData.getData('text')) }}
          onFocus={(event) => {
            if (index > latest.current.length) refs.current[latest.current.length]?.focus()
            else event.target.select()
          }}
          onKeyDown={(event) => {
            if (event.key === 'Backspace' && !value[index] && index > 0) {
              event.preventDefault()
              commit(latest.current.slice(0, index - 1))
              refs.current[index - 1]?.focus()
            }
          }}
          aria-label={`Digit ${index + 1}`}
          aria-invalid={hasError}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          className={cn('h-14 w-full min-w-0 rounded-xl border text-center text-[22px] font-bold outline-none sm:h-16', hasError ? 'border-error bg-error-soft text-error' : 'border-border bg-surface text-text-1 focus:border-primary')}
        />
      ))}
    </div>
  )
}
