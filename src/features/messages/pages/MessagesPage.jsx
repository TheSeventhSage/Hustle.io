import { useState, useEffect } from 'react'
import { Menu } from 'lucide-react'
import { useParams, useSearchParams } from 'react-router-dom'
import useAuthStore from '../../auth/auth.store.js'
import { BottomSheet } from '../../../shared/components/BottomSheet.jsx'
import { useConversations, useConversationThread, useSendMessage } from '../messages.hooks.js'
import { getConversationDisplayName } from '../messages.utils.js'
import { ChatHeader } from '../components/ChatHeader.jsx'
import { ConversationsPanel } from '../components/ConversationsPanel.jsx'
import { EmptyChatState } from '../components/EmptyChatState.jsx'
import { MessageInput } from '../components/MessageInput.jsx'
import { MessageList } from '../components/MessageList.jsx'

export default function MessagesPage() {
  const currentUser = useAuthStore(s => s.user)
  const currentUserId = currentUser?.id ?? currentUser?.account_id
  const { id: routeConvId } = useParams()
  const [searchParams] = useSearchParams()

  const [activeConvId, setActiveConvId] = useState(null)
  const [search, setSearch] = useState('')
  const [mobileListOpen, setMobileListOpen] = useState(false)

  const {
    data: conversations = [],
    isLoading: convsLoading,
    isError: convsError,
  } = useConversations()

  useEffect(() => {
    setSearch(searchParams.get('q') || '')
  }, [searchParams])

  useEffect(() => {
    if (!activeConvId && conversations.length > 0) {
      setActiveConvId(conversations[0].id)
    }
  }, [conversations, activeConvId])

  useEffect(() => {
    if (routeConvId) {
      setActiveConvId(Number.isNaN(Number(routeConvId)) ? routeConvId : Number(routeConvId))
    }
  }, [routeConvId])

  useEffect(() => {
    if (routeConvId || activeConvId) {
      setMobileListOpen(false)
    }
  }, [routeConvId, activeConvId])

  const { data: threadMessages = [], isLoading: threadLoading } = useConversationThread(activeConvId)
  const { mutate: sendMsg, isPending: sending } = useSendMessage(activeConvId)

  const activeConvMeta = conversations.find(c => c.id === activeConvId)
  const otherName = getConversationDisplayName(activeConvMeta, currentUserId)
  const otherAvatar = activeConvMeta?.other_participant_profile_image_url

  const handleSend = (body) => {
    if (!activeConvId) return
    sendMsg({ convId: activeConvId, body })
  }

  const filteredConvs = conversations.filter(conv => {
    if (!search) return true
    const name = getConversationDisplayName(conv, currentUserId)
    return name.toLowerCase().includes(search.toLowerCase())
  })

  const conversationsPanel = (onConversationSelect) => (
    <ConversationsPanel
      search={search}
      setSearch={setSearch}
      convsLoading={convsLoading}
      convsError={convsError}
      filteredConvs={filteredConvs}
      activeConvId={activeConvId}
      setActiveConvId={setActiveConvId}
      currentUserId={currentUserId}
      onConversationSelect={onConversationSelect}
    />
  )

  return (
    <div className="mx-auto flex h-full max-w-screen-xl flex-col p-4 sm:p-6 lg:p-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold tracking-tight text-text-1">Messages</h1>
        <button
          type="button"
          onClick={() => setMobileListOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 md:hidden"
          style={{ background: 'var(--color-surface)', color: 'var(--color-text-1)' }}
        >
          <Menu size={18} />
          <span className="text-sm font-semibold">Chats</span>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden rounded-2xl border border-border bg-[var(--color-surface)] shadow-sm">
        <div className="hidden flex-shrink-0 w-[250px] md:flex xl:w-[320px]">
          {conversationsPanel()}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          {activeConvId ? (
            <>
              <ChatHeader
                name={otherName}
                avatar={otherAvatar}
                conversationType={activeConvMeta?.conversation_type}
              />
              <MessageList
                messages={threadMessages}
                loading={threadLoading}
                currentUserId={currentUserId}
                otherName={otherName}
              />
              <MessageInput onSend={handleSend} sending={sending} />
            </>
          ) : (
            <EmptyChatState />
          )}
        </div>
      </div>

      <BottomSheet
        open={mobileListOpen}
        onClose={() => setMobileListOpen(false)}
        title="Conversations"
        subtitle={`${filteredConvs.length} chat${filteredConvs.length === 1 ? '' : 's'}`}
        height="72vh"
        hideClass="md:hidden"
        bodyClassName="overflow-hidden"
      >
        {conversationsPanel(() => setMobileListOpen(false))}
      </BottomSheet>
    </div>
  )
}
