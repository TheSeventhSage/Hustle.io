import { Info, Phone } from 'lucide-react'
import { Avatar } from './Avatar.jsx'

export function ChatHeader({ name, avatar, conversationType }) {
  return (
    <div className="flex flex-shrink-0 items-center justify-between border-b border-border bg-[var(--color-surface)] px-4 py-3.5 sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={name} avatar={avatar} size={40} />
        <div className="min-w-0">
          <p className="truncate text-[14px] font-bold leading-tight text-text-1">{name}</p>
          <p className="truncate text-[12px] leading-tight text-text-4">
            {conversationType ? conversationType.replace('_', ' ') : 'Direct message'}
          </p>
        </div>
      </div>
      <div className="ml-3 flex items-center gap-1">
        <button className="flex h-9 w-9 items-center justify-center rounded-xl text-text-3 transition-colors hover:bg-mist">
          <Phone size={17} strokeWidth={1.8} />
        </button>
        <button className="flex h-9 w-9 items-center justify-center rounded-xl text-text-3 transition-colors hover:bg-mist">
          <Info size={17} strokeWidth={1.8} />
        </button>
      </div>
    </div>
  )
}
