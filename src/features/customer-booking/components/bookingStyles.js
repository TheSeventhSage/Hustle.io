// Same visual language as the public provider pages (JobDetailsPage).
export const GOLD = { background: 'var(--color-gold-gradient)' }
export const GREEN_MEDIA = { background: 'linear-gradient(150deg, var(--color-green-dark), var(--color-green-deep))' }

export function getInitials(name) {
  return String(name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('') || 'HP'
}
