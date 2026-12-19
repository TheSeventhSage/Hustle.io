import { apiClient } from '../../services/api.client.js'
import { storage } from '../../services/storage.js'
import { clearCaptureIdempotencyKey, clearPendingReferral, getCaptureIdempotencyKey, getReferralToken } from './referral.storage.js'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api-v2.hustleapp.info/api/v1'
const RESTART_CODES = new Set(['REFERRAL_CAPTURE_EXPIRED', 'REFERRAL_RETRY_UNAVAILABLE', 'REFERRAL_CAPTURE_CONSUMED'])

function toError(message, status, payload) {
  const error = new Error(payload?.message || message)
  error.status = status ?? null
  error.code = payload?.data?.errors?.code ?? null
  error.payload = payload ?? null
  return error
}

async function postJson(path, body, { headers = {}, withAuth = false } = {}) {
  const token = withAuth ? storage.getToken() : null
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: JSON.stringify(body),
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw toError(`Request failed with status ${response.status}`, response.status, payload)
  }

  return payload
}

async function getJson(path, query = {}) {
  const response = await apiClient(path, { query })

  if (response?.error) {
    throw toError(response.error.message || 'Request failed.', response.response?.status, response.error.errorData)
  }

  return response?.data ?? null
}

function toShare(data = {}) {
  return {
    code: data?.code ? String(data.code) : null,
    shareUrl: data?.share_url || null,
  }
}

function toPage(payload) {
  const meta = payload?.meta ?? {}
  const items = Array.isArray(payload?.data?.items) ? payload.data.items : []

  return {
    items: items.map((item, index) => ({
      id: item.referral_id ?? `${meta.page ?? 1}-${index}`,
      name: item.display_name || 'Hustle member',
      accountType: item.account_type ?? null,
      attributionStatus: item.attribution_status ?? null,
      progress: item.progress ?? null,
      registeredAt: item.registered_at ?? null,
    })),
    meta: {
      page: Number(meta.page ?? 1),
      total: Number(meta.total ?? 0),
      totalPages: Number(meta.total_pages ?? 0),
      hasNextPage: Boolean(meta.has_next_page),
    },
  }
}

export const referralService = {
  async capture(code) {
    const sentToken = getReferralToken()
    const payload = await postJson(
      '/referrals/capture',
      { code, channel: 'web', ...(sentToken ? { existing_referral_token: sentToken } : {}) },
      { headers: { 'X-Idempotency-Key': getCaptureIdempotencyKey(code) } }
    )

    return {
      token: payload?.data?.referral_token ?? null,
      expiresAt: payload?.data?.expires_at ?? null,
      sentToken,
    }
  },

  async captureWithRestart(code) {
    try {
      return await referralService.capture(code)
    } catch (error) {
      if (!RESTART_CODES.has(error?.code)) throw error
      if (error.code === 'REFERRAL_CAPTURE_CONSUMED') clearPendingReferral()
      else clearCaptureIdempotencyKey()
      return referralService.capture(code)
    }
  },

  async issueCode() {
    const payload = await postJson('/referrals/code', {}, { withAuth: true })
    return toShare(payload?.data)
  },

  async getMine() {
    try {
      const payload = await getJson('/referrals/me')
      return toShare(payload?.data)
    } catch (error) {
      if (error.status === 404) return toShare()
      throw error
    }
  },

  async getSummary() {
    const payload = await getJson('/referrals/summary')
    const data = payload?.data ?? {}
    return {
      captureSessions: Number(data.capture_sessions ?? 0),
      registeredReferrals: Number(data.registered_referrals ?? 0),
      activeReferrals: Number(data.active_referrals ?? 0),
      blockedReferrals: Number(data.blocked_referrals ?? 0),
    }
  },

  async list({ page = 1, perPage = 20 } = {}) {
    return toPage(await getJson('/referrals', { page, per_page: perPage }))
  },
}
