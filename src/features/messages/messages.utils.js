export function parseApiDate(dateStr) {
  if (!dateStr) return null

  const raw = String(dateStr).trim()
  const match = raw.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T])(\d{2}):(\d{2}):(\d{2})$/
  )

  if (match) {
    const [, year, month, day, hour, minute, second] = match
    const parsed = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
    )
    return Number.isNaN(parsed.getTime()) ? null : parsed
  }

  const fallback = new Date(raw)
  return Number.isNaN(fallback.getTime()) ? null : fallback
}

export function formatDateLabel(date) {
  if (!date) return ''

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const dayDiff = Math.round((today - target) / (24 * 60 * 60 * 1000))

  if (dayDiff === 0) return 'today'
  if (dayDiff === 1) return 'yesterday'

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatMessageTimestamp(dateStr) {
  const date = parseApiDate(dateStr)
  if (!date) return ''

  const time = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
  const dateLabel = formatDateLabel(date)

  return dateLabel ? `${dateLabel} - ${time}` : time
}

export function getInitials(name) {
  if (!name) return '?'
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

export function getConversationDisplayName(conv, currentUserId) {
  const participant = conv?.participant
  const participantName = participant?.name?.trim?.()
    || [participant?.first_name, participant?.last_name].filter(Boolean).join(' ')
  const other = conv?.participants?.find(p => p.account_id !== currentUserId)
  const otherName = other ? `${other.first_name ?? ''} ${other.last_name ?? ''}`.trim() : ''
  const patchedName = conv?.other_participant_name
    || [conv?.other_participant_first_name, conv?.other_participant_last_name].filter(Boolean).join(' ')
    || conv?.other_participant_company_name

  return participantName || patchedName || otherName || conv?.title || 'Conversation'
}
