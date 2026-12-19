import { CircleAlert, CircleCheck, Clock3 } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { ResponsiveDialog, StatusMessage } from '../../../shared/components/ResponsiveDialog.jsx'
import { PricingRows } from '../../promo/index.js'

export function BookingConfirmedModal({ open, providerName, pricing, onHome, onView, onClose }) {
  return (
    <ResponsiveDialog
      open={open}
      onClose={onClose}
      label="Booking confirmed"
      mobile="center"
      width="max-w-[480px]"
      footer={(
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="outline" onClick={onHome} className="text-primary dark:text-primary-light">Back to home</Button>
          <Button variant="solid" onClick={onView}>View booking</Button>
        </div>
      )}
    >
      <StatusMessage icon={CircleCheck} title="You're booked!">
        {providerName || 'Your provider'} will confirm shortly.
      </StatusMessage>
      {pricing && (
        <div className="mt-6 rounded-2xl border border-border p-4">
          <PricingRows pricing={pricing} totalLabel="Total paid" />
        </div>
      )}
    </ResponsiveDialog>
  )
}

const CHECK_STATES = {
  verifying: { icon: Clock3, tone: 'warning', title: 'Payment being checked', body: 'This can take a moment.' },
  pending: { icon: Clock3, tone: 'warning', title: 'Payment being checked', body: "Your bank hasn't confirmed it yet. Don't pay again." },
  failed: { icon: CircleAlert, tone: 'bad', title: "Payment didn't go through", body: 'You were not charged. You can pay from My Hustles.' },
  review: { icon: CircleAlert, tone: 'warning', title: 'Payment under review', body: null },
  error: { icon: CircleAlert, tone: 'bad', title: "We couldn't check your payment", body: null },
}

export function PaymentCheckModal({ phase, reference, message, onCheck, onClose }) {
  const state = CHECK_STATES[phase]
  const canCheck = phase === 'pending' || phase === 'verifying'

  return (
    <ResponsiveDialog
      open={Boolean(state)}
      onClose={onClose}
      label={state?.title ?? 'Payment'}
      mobile="center"
      width="max-w-[480px]"
      footer={canCheck ? (
        <Button variant="solid" onClick={onCheck} isPending={phase === 'verifying'}>Check payment</Button>
      ) : (
        <Button variant="solid" onClick={onClose}>Close</Button>
      )}
    >
      {state && (
        <StatusMessage icon={state.icon} tone={state.tone} title={state.title}>
          {state.body ?? message}
          {reference && <span className="mt-2 block text-[13px]">Ref: {reference}</span>}
        </StatusMessage>
      )}
    </ResponsiveDialog>
  )
}
