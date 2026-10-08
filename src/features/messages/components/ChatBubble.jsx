import { formatMessageTimestamp } from '../messages.utils.js'
import { Avatar } from './Avatar.jsx'
import { MessageStatus } from './MessageStatus.jsx'
import { TypingIndicator } from './TypingIndicator.jsx'

export function ChatBubble({ msg, currentUserId, otherName }) {
  const isMe = msg.sender_account_id === currentUserId || msg.senderId === 'me'

  if (msg.isTyping) {
    return (
      <div className="flex items-end gap-2.5 justify-start">
        <Avatar name={otherName} size={32} />
        <div className="rounded-2xl rounded-bl-sm border border-border bg-surface shadow-sm">
          <TypingIndicator />
        </div>
      </div>
    )
  }

  const content = msg.message_body ?? msg.content ?? ''
  const timestamp = formatMessageTimestamp(msg.sent_at ?? msg.timestamp)

  return (
    <div className={`flex items-end gap-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}>
      {!isMe && <Avatar name={otherName} size={32} />}
      <div className={`flex max-w-[85%] flex-col sm:max-w-[65%] ${isMe ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${isMe
            ? 'bg-primary text-white rounded-br-sm'
            : 'rounded-bl-sm border border-border bg-surface text-text-1 shadow-sm'
            }`}
        >
          {content}
        </div>
        <div className="mt-1 flex items-center gap-1 px-1">
          <span className="text-[10px] text-text-3">{timestamp}</span>
          {isMe && <MessageStatus status={msg.status} />}
        </div>
      </div>
    </div>
  )
}
