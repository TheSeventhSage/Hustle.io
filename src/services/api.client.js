import { createFetchClient } from '@zayne-labs/callapi'
import { logAuthDebug } from '../features/auth/authDebug.js'
import { storage } from './storage.js'

/**
 * Base API client.
 * All feature services import THIS — never import callapi directly.
 * Swap the base URL here and nothing else changes.
 */
export const apiClient = createFetchClient({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://api-v2.hustleapp.info/api/v1',

  headers: {
    'Accept': 'application/json',
  },

  // Inject auth token on every request
  onRequest({ request }) {
    const token = storage.getToken()
    logAuthDebug('apiClient.onRequest', {
      url: request.url,
      hasToken: Boolean(token),
    })
    // Always a fresh headers object: callapi writes Content-Type into the one
    // it is given, and for guests that was this client's shared defaults —
    // after one guest JSON POST, later object bodies went out unserialized.
    request.headers = {
      ...request.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
  },

  // Global error hook — feature services handle specific errors,
  // this catches anything that slips through
  onResponseError({ response }) {
    logAuthDebug('apiClient.onResponseError', {
      status: response.status,
      url: response.url,
    })
    if (response.status === 401) {
      // Only force a re-login when a real session was rejected. Anonymous
      // visitors on public pages (e.g. the landing page's /services/primary
      // fetch) can receive a 401 too — they must NOT be bounced to sign-in.
      const hadSession = Boolean(storage.getToken())
      if (hadSession) {
        storage.clearAll()
        window.location.href = '/sign-in'
      }
    }
  },

  // Retry once on network failure (not on 4xx/5xx)
  retry: {
    times: 1,
    when: ({ error }) => error instanceof TypeError, // network errors only
  },
})
