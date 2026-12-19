import { format } from 'date-fns'

const PROGRESS_LABELS = {
  awaiting_verification: 'Awaiting verification',
  registered: 'Registered',
  account_unavailable: 'Account unavailable',
}

const NOT_ELIGIBLE_MESSAGE = 'Verify your account to get an invite link.'
const UNAVAILABLE_MESSAGE = "Invites aren't available right now. Please check back later."

export function getBlockingMessage(error) {
  if (error?.status === 403) return NOT_ELIGIBLE_MESSAGE
  if (error?.status === 503) return UNAVAILABLE_MESSAGE
  return null
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.appendChild(field)
  field.select()
  document.execCommand('copy')
  document.body.removeChild(field)
}

export function formatDate(value) {
  const date = value ? new Date(value) : null
  return date && !Number.isNaN(date.getTime()) ? format(date, 'd MMM yyyy') : ''
}

export function formatProgress(value) {
  if (!value) return ''
  if (PROGRESS_LABELS[value]) return PROGRESS_LABELS[value]
  const text = String(value).replace(/_/g, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function openWhatsApp(text) {
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
}

export function remindOnWhatsApp(name) {
  const firstName = String(name || '').split(' ')[0]
  openWhatsApp(`Hi ${firstName}, finish setting up your Hustle account here: ${window.location.origin}/sign-in`)
}
