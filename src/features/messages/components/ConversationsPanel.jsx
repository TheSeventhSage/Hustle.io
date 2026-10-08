import { Search } from 'lucide-react'
import { ConversationItem } from './ConversationItem.jsx'
import { ConvSkeleton } from './ConvSkeleton.jsx'

export function ConversationsPanel({
  search,
  setSearch,
  convsLoading,
  convsError,
  filteredConvs,
  activeConvId,
  setActiveConvId,
  currentUserId,
  onConversationSelect,
}) {
  return (
    <div className="flex h-full flex-col border-r border-border bg-[var(--color-surface)]">
      <div className="border-b border-border p-3">
        <label className="flex h-10 cursor-text items-center gap-2.5 rounded-xl bg-mist px-3.5 ring-1 ring-transparent transition-all focus-within:bg-[var(--color-surface)] focus-within:ring-primary/20">
          <Search size={14} className="flex-shrink-0 text-text-4" strokeWidth={2} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search conversations"
            className="min-w-0 flex-1 border-none bg-transparent text-[12px] font-medium text-text-1 outline-none placeholder:text-text-4"
          />
        </label>
      </div>

      <div className="flex-1 overflow-y-auto">
        {convsLoading ? (
          [1, 2, 3, 4].map(i => <ConvSkeleton key={i} />)
        ) : convsError ? (
          <div className="p-4 text-center text-[13px] text-text-4">
            Failed to load conversations
          </div>
        ) : filteredConvs.length === 0 ? (
          <div className="p-6 text-center text-[13px] text-text-4">
            No conversations yet
          </div>
        ) : (
          filteredConvs.map(conv => (
            <ConversationItem
              key={conv.id}
              conv={conv}
              isActive={conv.id === activeConvId}
              onClick={() => {
                setActiveConvId(conv.id)
                onConversationSelect?.()
              }}
              currentUserId={currentUserId}
            />
          ))
        )}
      </div>
    </div>
  )
}
