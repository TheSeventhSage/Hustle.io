import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { AuthLayout } from '../../auth/components/AuthLayout.jsx'
import { getDefaultAuthenticatedRoute } from '../../auth/authRedirect.js'
import useAuthStore from '../../auth/auth.store.js'
import { storage } from '../../../services/storage.js'
import { GlassCard } from '../../../shared/components/GlassCard.jsx'
import { Button } from '../../../shared/components/Button.jsx'
import { HustleLogoWhite } from '../../../shared/components/HustleLogo.jsx'
import { useReferralCapture } from '../referral.hooks.js'
import { clearPendingReferral, parseReferralCode } from '../referral.storage.js'

function isInvalidCodeError(error) {
  return [400, 404, 410, 422].includes(error?.status)
}

export default function ReferralLandingPage() {
  const { code: rawCode } = useParams()
  const navigate = useNavigate()
  const storeIsAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const storeUser = useAuthStore((s) => s.user)
  const storedUser = storage.getUser()
  const isAuthenticated = storeIsAuthenticated || Boolean(storage.getToken() && storedUser)
  const user = storeUser ?? storedUser
  const code = parseReferralCode(rawCode)
  const { mutateAsync: captureAsync } = useReferralCapture()
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState(null)
  const attemptedRef = useRef(false)

  const capture = useCallback((value) => {
    captureAsync(value).then(() => setIsSuccess(true), setError)
  }, [captureAsync])

  useEffect(() => {
    if (isAuthenticated) clearPendingReferral()
  }, [isAuthenticated])

  useEffect(() => {
    if (isAuthenticated || !code || attemptedRef.current) return
    attemptedRef.current = true
    capture(code)
  }, [isAuthenticated, code, capture])

  if (isAuthenticated) {
    return <Navigate to={getDefaultAuthenticatedRoute(user?.role)} replace />
  }

  const isInvalid = !code || isInvalidCodeError(error)
  const isFailed = Boolean(error) && !isInvalid
  const goToSignUp = () => navigate('/sign-up', { replace: true, state: { startAt: 'role' } })
  const retry = () => {
    setError(null)
    capture(code)
  }

  return (
    <AuthLayout variant="centered">
      <GlassCard className="relative text-center">
        <div className="mx-auto mb-4 flex w-[60%] justify-center">
          <HustleLogoWhite size="30%" radius="0px" className="text-center" />
        </div>

        {code && !isSuccess && !error && (
          <div role="status" aria-live="polite">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-secondary border-t-transparent" />
            <p className="text-[16px] text-white/70">Opening your invite…</p>
          </div>
        )}

        {isSuccess && (
          <>
            <h2 className="font-display text-[22px] font-bold tracking-tight text-white">
              You're invited to Hustle
            </h2>
            <p className="mt-2 text-[16px] leading-relaxed text-white/65">
              Create your account to get started.
            </p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <Button variant="solid" className="bg-primary-btn text-white sm:w-[65%]" onClick={goToSignUp}>
                Create my account
              </Button>
              <Link to="/services" replace className="py-3 text-[14px] font-medium text-white/70 no-underline hover:text-white">
                Browse services first
              </Link>
            </div>
          </>
        )}

        {isInvalid && (
          <>
            <h2 className="font-display text-[22px] font-bold tracking-tight text-white">
              This invite link isn't valid
            </h2>
            <p className="mt-2 text-[16px] leading-relaxed text-white/65">
              You can still create an account.
            </p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <Button variant="solid" className="bg-primary-btn text-white sm:w-[65%]" onClick={goToSignUp}>
                Create my account
              </Button>
              <Link to="/" replace className="py-3 text-[14px] font-medium text-white/70 no-underline hover:text-white">
                Go to home
              </Link>
            </div>
          </>
        )}

        {isFailed && (
          <>
            <h2 className="font-display text-[22px] font-bold tracking-tight text-white">
              We couldn't open this invite
            </h2>
            <p className="mt-2 text-[16px] leading-relaxed text-white/65">
              Check your connection and try again.
            </p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <Button variant="solid" className="bg-primary-btn text-white sm:w-[65%]" onClick={retry}>
                Try again
              </Button>
              <button
                type="button"
                onClick={goToSignUp}
                className="cursor-pointer border-none bg-transparent py-3 text-[14px] font-medium text-white/70 hover:text-white"
              >
                Continue without invite
              </button>
            </div>
          </>
        )}
      </GlassCard>
    </AuthLayout>
  )
}
