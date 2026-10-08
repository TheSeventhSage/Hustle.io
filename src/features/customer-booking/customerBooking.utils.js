import { formatCurrencyDisplay } from '../../shared/lib/format.js'

/**
 * customerBooking.utils.js
 * Pure helpers for the customer booking flow. Nothing here calculates a price —
 * amounts are always the values the API returned (handover §13).
 */

export const AVAILABILITY_WINDOW_DAYS = 14
export const DEFAULT_DURATION_MINUTES = 60

export const BOOKING_STEPS = [
  { key: 'service', label: 'Service' },
  { key: 'schedule', label: 'Date & time' },
  { key: 'location', label: 'Location' },
  { key: 'review', label: 'Review' },
]

export function getBrowserTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Accra'
  } catch {
    return 'Africa/Accra'
  }
}

const pad = (value) => String(value).padStart(2, '0')

export function toIsoDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// Availability window [start, start + days - 1] as YYYY-MM-DD strings.
export function buildAvailabilityWindow(offsetWindows = 0, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetWindows * AVAILABILITY_WINDOW_DAYS)
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + AVAILABILITY_WINDOW_DAYS - 1)
  return { startDate: toIsoDate(start), endDate: toIsoDate(end) }
}

function zonedParts(value, timeZone) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return null

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  return Object.fromEntries(parts.map((part) => [part.type, part.value]))
}

/**
 * Wall-clock time of an instant in the customer's timezone, in the
 * "YYYY-MM-DDTHH:mm:ss" form the API expects next to `timezone_name`.
 * The backend converts it to UTC itself (verified against /bookings/prepare).
 */
export function toZonedWallTime(value, timeZone) {
  const p = zonedParts(value, timeZone)
  if (!p) return null
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`
}

export function toZonedDateKey(value, timeZone) {
  const p = zonedParts(value, timeZone)
  return p ? `${p.year}-${p.month}-${p.day}` : null
}

export function formatSlotTime(value, timeZone) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString('en-US', { timeZone, hour: 'numeric', minute: '2-digit' })
}

export function formatDayLabel(value, timeZone) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { weekday: '', day: '' }
  return {
    weekday: date.toLocaleDateString('en-US', { timeZone, weekday: 'short' }),
    day: date.toLocaleDateString('en-US', { timeZone, month: 'short', day: 'numeric' }),
  }
}

export function formatSlotDateTime(value, timeZone) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const day = date.toLocaleDateString('en-US', { timeZone, weekday: 'long', month: 'short', day: 'numeric' })
  return `${day} · ${formatSlotTime(value, timeZone)}`
}

export function getSlotDurationMinutes(slot) {
  const start = new Date(slot?.start).getTime()
  const end = new Date(slot?.end).getTime()
  const minutes = Math.round((end - start) / 60000)
  return Number.isFinite(minutes) && minutes > 0 ? minutes : DEFAULT_DURATION_MINUTES
}

/**
 * Group backend slots into days in the customer's timezone. Only returned
 * slots are ever offered (handover §12) — no frontend availability rules.
 */
export function groupSlotsByDay(slots = [], timeZone) {
  const days = new Map()

  for (const slot of slots) {
    const start = slot?.start ?? slot?.display_start
    const key = toZonedDateKey(start, timeZone)
    if (!key) continue

    if (!days.has(key)) days.set(key, { key, ...formatDayLabel(start, timeZone), slots: [] })
    days.get(key).slots.push({ ...slot, start, label: formatSlotTime(start, timeZone) })
  }

  return [...days.values()]
}

// API amounts as "GHS 517.50" — display only, via the shared currency formatter.
export function formatMoney(amount, currency) {
  return formatCurrencyDisplay(amount, currency, 'en-US')
}

// The customer-flow body shared by quote and prepare (handover §16).
export function buildBookingPayload(draft) {
  return {
    provider_service_id: Number(draft.provider_service_id),
    booking_mode: draft.booking_mode ?? 'scheduled',
    scheduled_start_at: draft.scheduled_start_at,
    expected_duration_minutes: draft.expected_duration_minutes ?? DEFAULT_DURATION_MINUTES,
    timezone_name: draft.timezone_name,
    city_id: draft.city_id ? Number(draft.city_id) : null,
    service_location_text: draft.service_location_text?.trim() || null,
    latitude: draft.latitude ?? null,
    longitude: draft.longitude ?? null,
    special_instructions: draft.special_instructions?.trim() || null,
    insurance_selected: Boolean(draft.insurance_selected),
  }
}

/**
 * Body for the existing POST /bookings/direct-payment (Book & Pay Now), in the
 * same shape BookHustlerPanel sends. The insurance rate is the one the quote used.
 */
export function buildDirectBookingPayload(draft, pricing) {
  const insurance = pricing?.insurance_fee
  return {
    provider_service_id: Number(draft.provider_service_id),
    booking_mode: 'scheduled',
    expected_duration_minutes: draft.expected_duration_minutes ?? DEFAULT_DURATION_MINUTES,
    timezone_name: draft.timezone_name,
    city_id: Number(draft.city_id),
    service_location_text: draft.service_location_text?.trim(),
    special_instructions: draft.special_instructions?.trim() || undefined,
    insurance_rate_pct: draft.insurance_selected ? Number(insurance?.percentage) || undefined : undefined,
    scheduled_start_at: new Date(draft.slot_start).toISOString().slice(0, 19).replace('T', ' '),
  }
}

export function isScheduleComplete(draft) {
  return Boolean(draft?.scheduled_start_at && draft?.slot_start)
}

export function isLocationComplete(draft) {
  return Boolean(draft?.city_id && draft?.service_location_text?.trim())
}

// Earliest step the draft can legitimately be on.
export function getFurthestStep(draft) {
  if (!draft?.provider_service_id) return 'service'
  if (!isScheduleComplete(draft)) return 'schedule'
  if (!isLocationComplete(draft)) return 'location'
  return 'review'
}

// HTTP status of an apiClient error (callapi keeps it on the original HTTPError).
export function getErrorStatus(error) {
  return error?.originalError?.response?.status ?? error?.status ?? null
}

/** Actionable copy for API errors (handover §24). */
export function getBookingErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const status = getErrorStatus(error)
  const errors = error?.errorData?.data?.errors
  const fieldErrors = errors && typeof errors === 'object' ? Object.values(errors) : []

  if (status === 401) return 'Please sign in to book this service.'
  if (status === 403) return 'Bookings can only be made from a customer account.'
  if (status === 404) return 'This service is no longer available.'
  if (status === 409) return 'That time was just taken. Please pick another available time.'
  if (status === 422) return fieldErrors[0] || error?.message || 'Please check your booking details.'
  if (status === 503) return 'Booking is temporarily unavailable. Please try again shortly.'
  if (!status && error?.name === 'TypeError') return 'Network problem. Check your connection and try again.'
  return error?.message || fallback
}
