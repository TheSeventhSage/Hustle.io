import { apiClient } from '../../services/api.client.js'
import { getApiEnvelopeData } from '../../shared/utils/apiResponse.js'

/**
 * customerBooking.service.js
 * Customer Flow API — public discovery, availability, quote and prepare. The
 * booking itself is created and paid on the primary API (existing direct-payment flow).
 */
export const CUSTOMER_FLOW_BASE_URL = import.meta.env.VITE_CUSTOMER_FLOW_API_URL
  || 'https://customer-api-v2.hustleapp.info/api/v1/customer-flow'

// apiClient keeps absolute URLs as-is, so token injection and session-expiry
// handling apply to this second base URL too.
async function request(path, options) {
  const response = await apiClient(`${CUSTOMER_FLOW_BASE_URL}${path}`, options)
  if (response?.error) throw response.error
  return response
}

export const customerBookingService = {
  // GET /providers — raw response, mapped by the shared primary-provider normalizer.
  async getProviders(params = {}) {
    return request('/providers', { query: params })
  },

  // GET /providers/{id} — marketplace-safe profile, services and service areas.
  async getProvider(providerId) {
    return getApiEnvelopeData(await request(`/providers/${providerId}`))
  },

  // GET /services/{id} — authoritative service detail and pricing.
  async getService(serviceId) {
    return getApiEnvelopeData(await request(`/services/${serviceId}`))
  },

  // GET /services/{id}/availability — bookable slots in the given window.
  async getAvailability(serviceId, { startDate, endDate } = {}) {
    const data = getApiEnvelopeData(await request(`/services/${serviceId}/availability`, {
      query: { start_date: startDate, end_date: endDate },
    }))
    return Array.isArray(data?.items) ? data.items : []
  },

  // POST /bookings/quote — backend-calculated price; writes nothing.
  async getQuote(body) {
    return getApiEnvelopeData(await request('/bookings/quote', { method: 'POST', body }))?.quote ?? null
  },

  // POST /bookings/prepare — validates the draft that must survive login; writes nothing.
  async prepare(body) {
    return getApiEnvelopeData(await request('/bookings/prepare', { method: 'POST', body }))
  },
}
