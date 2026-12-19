const PENDING_KEY = 'hustle_referral'
const CAPTURE_KEY = 'hustle_referral_capture'
const CODE_PATTERN = /^[A-Za-z0-9]{6,24}$/
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://api-v2.hustleapp.info/api/v1'
const memory = new Map()

function readRaw(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return memory.get(key) ?? null
  }
}

function writeRaw(key, value) {
  try {
    localStorage.setItem(key, value)
    memory.delete(key)
  } catch {
    memory.set(key, value)
  }
}

function removeRaw(key) {
  memory.delete(key)
  try {
    localStorage.removeItem(key)
  } catch {
    return
  }
}

function readJSON(key) {
  try {
    return JSON.parse(readRaw(key) ?? 'null')
  } catch {
    removeRaw(key)
    return null
  }
}

function writeJSON(key, value) {
  writeRaw(key, JSON.stringify(value))
}

function createKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`
}

export function parseReferralCode(value) {
  const raw = String(value ?? '').trim()
  const fromLink = raw.match(/\/r\/([^/?#\s]+)/)
  const code = fromLink ? decodeURIComponent(fromLink[1]) : raw
  return CODE_PATTERN.test(code) ? code : null
}

export function getPendingReferral(now = Date.now()) {
  const pending = readJSON(PENDING_KEY)
  if (!pending?.token || pending.apiBase !== API_BASE) return null

  const expiresAt = Date.parse(pending.expiresAt)
  if (Number.isFinite(expiresAt) && expiresAt <= now) {
    clearPendingReferral()
    return null
  }

  return pending
}

export function getReferralToken() {
  return getPendingReferral()?.token ?? null
}

export function savePendingReferral({ token, expiresAt, code, sentToken = null }) {
  if (!token) return getPendingReferral()

  const existing = getPendingReferral()
  if (existing && existing.token !== token && existing.token !== sentToken) return existing

  const pending = { apiBase: API_BASE, token, expiresAt: expiresAt ?? null, code: code ?? null }
  writeJSON(PENDING_KEY, pending)
  return pending
}

export function clearPendingReferral() {
  removeRaw(PENDING_KEY)
  removeRaw(CAPTURE_KEY)
}

export function getCaptureIdempotencyKey(code) {
  const saved = readJSON(CAPTURE_KEY)
  if (saved?.apiBase === API_BASE && saved?.code === code && saved?.key) return saved.key

  const key = createKey()
  writeJSON(CAPTURE_KEY, { apiBase: API_BASE, code, channel: 'web', key })
  return key
}

export function clearCaptureIdempotencyKey() {
  removeRaw(CAPTURE_KEY)
}
