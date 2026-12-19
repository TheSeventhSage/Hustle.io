import { BadgeCheck, CalendarDays, MapPin, Star, Wrench } from 'lucide-react'
import { formatMoney, formatSlotDateTime } from '../customerBooking.utils.js'
import { SkeletonBlock } from './BookingUI.jsx'
import { GOLD, getInitials } from './bookingStyles.js'

export function ProviderIdentity({ provider, isLoading, compact = false }) {
  if (isLoading && !provider) {
    return (
      <div className="flex items-center gap-3">
        <SkeletonBlock className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2"><SkeletonBlock className="h-4 w-2/3" /><SkeletonBlock className="h-3 w-1/2" /></div>
      </div>
    )
  }
  if (!provider) return null

  const rating = Number(provider.rating?.average ?? 0) || 0
  const reviews = Number(provider.rating?.review_count ?? 0) || 0
  const size = compact ? 'h-11 w-11 text-[15px]' : 'h-14 w-14 text-[18px]'

  return (
    <div className="flex items-center gap-3">
      <div className={`${size} shrink-0 overflow-hidden rounded-full`} style={GOLD}>
        {provider.profile_image_url
          ? <img src={provider.profile_image_url} alt={provider.name} className="h-full w-full object-cover" />
          : <div className="flex h-full w-full items-center justify-center font-black text-[var(--color-green-deep)]">{getInitials(provider.name)}</div>}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[15px] font-black text-[#050505]">{provider.name}</span>
          {provider.trust?.has_approved_certification && (
            <BadgeCheck size={16} className="shrink-0 text-[#5f875f]" aria-label="Certified provider" />
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12.5px] text-[#5e625f]">
          <span className="inline-flex items-center gap-1">
            <Star size={12} className="fill-[var(--color-secondary)] text-[var(--color-secondary)]" />
            {rating ? rating.toFixed(1) : 'New'}{reviews ? ` (${reviews})` : ''}
          </span>
          {Number(provider.completed_jobs) > 0 && <span>{provider.completed_jobs} job{Number(provider.completed_jobs) === 1 ? '' : 's'} done</span>}
        </div>
      </div>
    </div>
  )
}

function SummaryLine({ icon, label, value }) {
  return (
    <div className="flex gap-3 border-t border-[#d5dcd0] py-3 text-[13.5px]">
      <span className="mt-0.5 shrink-0 text-[#5f875f]">{icon}</span>
      <div className="min-w-0">
        <div className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#9ca3ad]">{label}</div>
        <div className={`mt-0.5 break-words ${value ? 'font-bold text-[#050505]' : 'text-[#9ca3ad]'}`}>{value || 'Not selected yet'}</div>
      </div>
    </div>
  )
}

/**
 * BookingSummary
 * Desktop sidebar: who, what, when, where and the backend total.
 */
export function BookingSummary({ provider, providerLoading, serviceTitle, draft, cityName, pricing }) {
  return (
    <div className="rounded-[14px] bg-[#efffee] p-6">
      <ProviderIdentity provider={provider} isLoading={providerLoading} />
      <div className="mt-4">
        <SummaryLine icon={<Wrench size={16} />} label="Service" value={serviceTitle} />
        <SummaryLine
          icon={<CalendarDays size={16} />}
          label="Date & time"
          value={draft.slot_start ? formatSlotDateTime(draft.slot_start, draft.timezone_name) : null}
        />
        <SummaryLine
          icon={<MapPin size={16} />}
          label="Location"
          value={[draft.service_location_text?.trim(), cityName].filter(Boolean).join(', ') || null}
        />
      </div>
      {pricing && (
        <div className="flex items-baseline justify-between border-t border-[#d5dcd0] pt-4">
          <span className="text-[13px] font-bold text-[#465044]">Total</span>
          <span className="text-[22px] font-black tabular-nums text-[#050505]">{formatMoney(pricing.total_amount, pricing.currency_code)}</span>
        </div>
      )}
    </div>
  )
}
