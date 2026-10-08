export function MessageStatus({ status }) {
  if (!status) return null
  const color = status === 'read' ? '#4ADE80' : '#9AA49E'
  return (
    <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
      <path d="M1 5l3 3 5-6" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 5l3 3 5-6" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
