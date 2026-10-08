import { useEffect, useRef } from 'react'
import { ChatBubble } from './ChatBubble.jsx'

export function MessageList({ messages, loading, currentUserId, otherName }) {
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex-1 space-y-4 overflow-y-auto bg-[var(--color-bg)] px-4 py-5 sm:px-5">
      {loading ? (
        <div className="flex items-center justify-center py-10">
          <div className="h-7 w-7 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="mb-1 text-[14px] font-semibold text-text-1">No messages yet</p>
          <p className="text-[12px] text-text-4">Send a message to start the conversation</p>
        </div>
      ) : (
        messages.map(msg => (
          <ChatBubble
            key={msg.id}
            msg={msg}
            currentUserId={currentUserId}
            otherName={otherName}
          />
        ))
      )}
      <div ref={endRef} />
    </div>
  )
}
