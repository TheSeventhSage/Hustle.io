import { normalizeAccountRole } from './authRole.js'
import { getPendingBookingResumePath } from '../customer-booking/customerBooking.draft.js'

export function getDashboardRoute(role) {
  return normalizeAccountRole(role) === 'artisan' ? '/hustler' : '/feed'
}

export function getDefaultAuthenticatedRoute(role) {
  const normalizedRole = normalizeAccountRole(role)

  // A client who left the booking review to sign in / register goes back to
  // it (covers Google, Apple and sign-up → verify → sign-in, which carry no
  // ?redirect=). Null unless a fresh booking draft is waiting on auth.
  if (normalizedRole === 'client') {
    const bookingResumePath = getPendingBookingResumePath()
    if (bookingResumePath) return bookingResumePath
  }

  return getDashboardRoute(role)
}

export function getAllowedAuthRedirect(requestedPath, role) {
  // Only honor same-origin internal paths. Reject '/', protocol-relative
  // ('//host'), and absolute URLs ('http://…') to prevent open redirects.
  if (
    typeof requestedPath === 'string' &&
    requestedPath.startsWith('/') &&
    !requestedPath.startsWith('//') &&
    !requestedPath.includes('://') &&
    requestedPath !== '/'
  ) {
    return requestedPath
  }

  return getDefaultAuthenticatedRoute(role)
}
