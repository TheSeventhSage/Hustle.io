import { useNavigate } from 'react-router-dom'
import { LockKeyhole } from 'lucide-react'
import { Button } from '../../../shared/components/Button.jsx'
import { StatusMessage } from '../../../shared/components/ResponsiveDialog.jsx'

export function AccessRemoved() {
  const navigate = useNavigate()
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-[520px] sm:rounded-3xl sm:border sm:border-border sm:bg-surface sm:p-10">
        <StatusMessage icon={LockKeyhole} tone="neutral" title="You're not a Field Agent right now">
          Your Field Agent status has been removed by Hustle. Earnings you already made are safe. Contact support if you think this is a mistake.
        </StatusMessage>
        <div className="mt-8 space-y-2">
          <Button variant="solid" onClick={() => navigate('/contact')}>Contact support</Button>
          <Button variant="outline" onClick={() => navigate('/refer')} className="border-none text-primary dark:text-primary-light">Go to Refer &amp; Earn</Button>
        </div>
      </div>
    </div>
  )
}
