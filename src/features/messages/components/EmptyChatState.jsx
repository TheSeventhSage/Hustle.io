export function EmptyChatState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-mist">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-3)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
        </svg>
      </div>
      <div>
        <p className="mb-1 text-[14px] font-bold text-text-1">Select a conversation</p>
        <p className="text-[12px] text-text-4">Choose a conversation from the list to start messaging</p>
      </div>
    </div>
  )
}
