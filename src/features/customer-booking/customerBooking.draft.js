import { getBrowserTimezone, DEFAULT_DURATION_MINUTES } from './customerBooking.utils.js'

export const BOOKING_DRAFT_KEY = 'hustle_booking_draft_v1'

const DRAFT_TTL_MS = 24 * 60 * 60 * 1000

const RESUME_TTL_MS = 2 * 60 * 60 * 1000

function readJSON(key) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or blocked — the in-memory flow still works.
  }
}

function removeKey(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

export function createBookingDraft(serviceId, providerId = null) {
  return {
    version: 1,
    provider_id: providerId,
    provider_service_id: Number(serviceId),
    booking_mode: 'scheduled',
    scheduled_start_at: null,
    slot_start: null,
    expected_duration_minutes: DEFAULT_DURATION_MINUTES,
    timezone_name: getBrowserTimezone(),
    city_id: null,
    city_name: null,
    service_location_text: '',
    latitude: null,
    longitude: null,
    special_instructions: '',
    insurance_selected: false,
    quote: null,
    draft_fingerprint: null,
    step: 'service',
    awaiting_auth_at: null,
    saved_at: Date.now(),
  }
}

export function loadBookingDraft() {
  const draft = readJSON(BOOKING_DRAFT_KEY)
  if (!draft?.provider_service_id) return null
  if (Date.now() - Number(draft.saved_at ?? 0) > DRAFT_TTL_MS) {
    removeKey(BOOKING_DRAFT_KEY)
    return null
  }
  return draft
}

export function saveBookingDraft(draft) {
  writeJSON(BOOKING_DRAFT_KEY, { ...draft, saved_at: Date.now() })
}

export function clearBookingDraft() {
  removeKey(BOOKING_DRAFT_KEY)
}

export function buildBookingPath(serviceId, { resume = false } = {}) {
  return `/book/${serviceId}${resume ? '?resume=1' : ''}`
}

export function getPendingBookingResumePath() {
  const draft = loadBookingDraft()
  if (!draft?.awaiting_auth_at) return null
  if (Date.now() - Number(draft.awaiting_auth_at) > RESUME_TTL_MS) return null
  return buildBookingPath(draft.provider_service_id, { resume: true })
}
