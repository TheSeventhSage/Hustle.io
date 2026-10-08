import { formatMessageTimestamp, getConversationDisplayName } from '../messages.utils.js'
import { Avatar } from './Avatar.jsx'

export function ConversationItem({ conv, isActive, onClick, currentUserId }) {
  const displayName = getConversationDisplayName(conv, currentUserId)
  const participantAvatar = conv?.participant?.avatar ?? conv?.participant?.profile_image_url ?? null

  const lastMsg = conv.last_message ?? conv.lastMessage ?? ''
  const timestamp = formatMessageTimestamp(conv.last_message_at ?? conv.updated_at)
  const unread = conv.unread_count ?? 0
  const avatar = participantAvatar ?? conv.other_participant_profile_image_url

  return (
    <button
      onClick={onClick}
      className={`w-full px-4 py-3.5 text-left transition-colors ${isActive ? 'bg-mist' : 'hover:bg-mist/50'}`}
    >
      <div className="flex items-start gap-3">
        <Avatar name={displayName} avatar={avatar} size={42} />
        <div className="min-w-0 flex-1">
          <div className="mb-0.5 flex items-center justify-between">
            <p className="truncate text-[13px] font-bold text-text-1">{displayName}</p>
            <span className="ml-2 flex-shrink-0 text-[11px] text-text-3">{timestamp}</span>
          </div>
          <p className="line-clamp-2 text-[12px] leading-relaxed text-text-2">{lastMsg}</p>
        </div>
        {unread > 0 && (
          <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </div>
    </button>
  )
}
