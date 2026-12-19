import { apiClient } from '../../../services/api.client.js'
import { toCheckoutError } from '../../../features/booking/bookingCheckout.js'

async function getJson(path, query) {
  const response = await apiClient(path, { query })
  if (response?.error) throw toCheckoutError(response)
  return response?.data ?? null
}

export const contentService = {
  async getBlogArticles({ page = 1, perPage = 12, category, q } = {}) {
    const query = { page, per_page: perPage }
    if (category) query.category = category
    if (q?.trim()) query.q = q.trim()
    const payload = await getJson('/blog', query)
    return {
      items: payload?.data?.items ?? [],
      categories: payload?.data?.categories ?? [],
      meta: payload?.meta ?? null,
    }
  },

  async getBlogArticle(slug) {
    const payload = await getJson(`/blog/${encodeURIComponent(slug)}`)
    return payload?.data?.item ?? null
  },

  async getFaq() {
    const payload = await getJson('/faq')
    return payload?.data?.item ?? null
  },
}
