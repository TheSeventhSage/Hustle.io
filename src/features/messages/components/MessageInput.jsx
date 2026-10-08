import { useState } from 'react'
import { Paperclip, Send } from 'lucide-react'

export function MessageInput({ onSend, sending }) {
  const [value, setValue] = useState('')
  const canSend = Boolean(value.trim()) && !sending

  const submit = () => {
    if (!canSend) return
    onSend(value.trim())
    setValue('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className="flex flex-shrink-0 items-center gap-2 border-t border-border bg-[var(--color-surface)] px-3 py-3.5 sm:gap-3 sm:px-4">
      <button className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-text-4 transition-all hover:bg-mist hover:text-text-1">
        <Paperclip size={17} strokeWidth={1.8} />
      </button>
      <input
        type="text"
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type your message"
        className="h-11 min-w-0 flex-1 rounded-xl border-none bg-mist px-4 text-[13px] font-medium text-text-1 outline-none transition-all placeholder:text-text-4 focus:bg-[var(--color-surface)] focus:ring-2 focus:ring-primary/10"
      />
      <button
        onClick={submit}
        disabled={!canSend}
        className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full transition-all ${canSend
          ? 'bg-primary text-white shadow-sm hover:bg-primary-sat active:scale-95'
          : 'cursor-not-allowed bg-border text-text-3'
          }`}
        aria-label="Send message"
      >
        <Send size={16} strokeWidth={2} />
      </button>
    </div>
  )
}
