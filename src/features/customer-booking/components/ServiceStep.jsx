import { CheckCircle2 } from 'lucide-react'
import { normalizeService } from '../../../shared/lib/publicServices.js'
import { Card, CardTitle, Eyebrow, InlineError, PrimaryButton, SkeletonBlock, StepActions } from './BookingUI.jsx'
import { GREEN_MEDIA } from './bookingStyles.js'

// Provider-profile services carry a nested `pricing` block; map them onto the
// listing's service shape so labels come from the same shared normalizer.
function fromProfileService(service) {
  const pricing = service.pricing ?? {}
  return normalizeService({
    id: service.id,
    title: service.title,
    short_description: service.description,
    image_url: service.image_url,
    experience_level: service.experience_level,
    category_name: service.category?.name,
    pricing_model_default: pricing.model,
    pricing_display_type: pricing.display_type,
    default_rate_amount: pricing.amount,
    rate_min_amount: pricing.minimum,
    rate_max_amount: pricing.maximum,
    currency_code: pricing.currency_code,
  })
}

function ServiceOption({ service, selected, onSelect }) {
  const meta = [service.categoryName, service.experience_level && service.experienceLabel].filter(Boolean).join(' · ')

  return (
    <button
      type="button"
      onClick={() => onSelect(service.id)}
      aria-pressed={selected}
      className={[
        'flex w-full gap-3.5 rounded-[12px] border-[1.5px] bg-white p-3.5 text-left transition-all sm:p-4',
        selected ? 'border-[#5f875f] shadow-[0_0_0_3px_rgba(95,135,95,0.15)]' : 'border-[#d5dcd0] hover:border-[#5f875f]',
      ].join(' ')}
    >
      <div className="h-[58px] w-[58px] shrink-0 overflow-hidden rounded-[10px]" style={GREEN_MEDIA}>
        {service.image_url && <img src={service.image} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[15px] font-black leading-snug text-[#050505]">{service.title}</span>
          {selected && <CheckCircle2 size={18} className="shrink-0 text-[#5f875f]" />}
        </div>
        {meta && <div className="mt-0.5 truncate text-[12px] text-[#9ca3ad]">{meta}</div>}
        {service.short_description && <p className="mt-1 line-clamp-2 text-[13px] leading-[1.45] text-[#465044]">{service.short_description}</p>}
        <div className="mt-1.5 text-[13.5px] font-black tabular-nums text-[#5f875f]">{service.priceLabel}</div>
      </div>
    </button>
  )
}

/**
 * ServiceStep
 * Confirms the service to book. Other services from the same provider can be
 * picked here; switching resets the time slot (a new availability source).
 */
export function ServiceStep({ serviceId, serviceItem, services, isLoading, error, onRetry, onSelectService, onContinue }) {
  // Prefer the provider-profile list; fall back to the service detail alone.
  const options = services?.length
    ? services.map(fromProfileService)
    : serviceItem ? [normalizeService(serviceItem)] : []

  return (
    <Card>
      <Eyebrow>Step 1 · Service</Eyebrow>
      <CardTitle>What do you need done?</CardTitle>
      <p className="mt-1.5 text-[14px] text-[#5e625f]">Confirm the service you want to book. The final price is calculated at review.</p>

      <div className="mt-5 flex flex-col gap-3">
        {isLoading && !options.length && [1, 2].map((key) => <SkeletonBlock key={key} className="h-[92px]" />)}
        {options.map((service) => (
          <ServiceOption
            key={service.id}
            service={service}
            selected={String(service.id) === String(serviceId)}
            onSelect={onSelectService}
          />
        ))}
      </div>

      {!isLoading && !options.length && <InlineError onRetry={onRetry}>{error || 'This service could not be loaded.'}</InlineError>}

      <StepActions>
        <PrimaryButton onClick={onContinue} disabled={!options.length} className="w-full sm:w-auto sm:min-w-[200px]">
          Choose date & time
        </PrimaryButton>
      </StepActions>
    </Card>
  )
}
