import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { customerBookingService } from './customerBooking.service.js'
import { normalizePrimaryProvidersCollection } from '../../shared/lib/publicServices.js'

export const CUSTOMER_BOOKING_KEYS = {
  providers: (params) => ['customer-flow', 'providers', params],
  provider: (id) => ['customer-flow', 'provider', String(id)],
  service: (id) => ['customer-flow', 'service', String(id)],
  availability: (id, window) => ['customer-flow', 'availability', String(id), window],
  quote: (payload) => ['customer-flow', 'quote', payload],
}

/**
 * Public provider discovery (GET /providers). Parent categories already
 * include active descendants — never merge child categories client-side.
 * Same normalizer as the primary listing, so cards are unchanged.
 */
export function useCustomerProviders(params = {}, options = {}) {
  return useQuery({
    queryKey: CUSTOMER_BOOKING_KEYS.providers(params),
    queryFn: () => customerBookingService.getProviders(params),
    select: normalizePrimaryProvidersCollection,
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
    ...options,
  })
}

export function useCustomerProvider(providerId) {
  return useQuery({
    queryKey: CUSTOMER_BOOKING_KEYS.provider(providerId),
    queryFn: () => customerBookingService.getProvider(providerId),
    enabled: Boolean(providerId),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

export function useCustomerService(serviceId) {
  return useQuery({
    queryKey: CUSTOMER_BOOKING_KEYS.service(serviceId),
    queryFn: () => customerBookingService.getService(serviceId),
    enabled: Boolean(serviceId),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

export function useServiceAvailability(serviceId, window) {
  return useQuery({
    queryKey: CUSTOMER_BOOKING_KEYS.availability(serviceId, window),
    queryFn: () => customerBookingService.getAvailability(serviceId, window),
    enabled: Boolean(serviceId),
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
  })
}

/**
 * Authoritative price for the current draft. POST but side-effect free, so it
 * is cached like a read and re-run whenever the booking inputs change.
 */
export function useBookingQuote(payload, { enabled = true } = {}) {
  return useQuery({
    queryKey: CUSTOMER_BOOKING_KEYS.quote(payload),
    queryFn: () => customerBookingService.getQuote(payload),
    enabled: Boolean(payload?.provider_service_id && payload?.scheduled_start_at) && enabled,
    staleTime: 60 * 1000,
    retry: false,
  })
}

export function usePrepareBooking() {
  return useMutation({
    mutationFn: (payload) => customerBookingService.prepare(payload),
  })
}
