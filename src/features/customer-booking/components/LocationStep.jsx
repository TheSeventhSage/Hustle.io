import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Crosshair, Loader2, MapPin, ShieldCheck } from 'lucide-react'
import { locationService } from '../../../shared/api/location.service.js'
import { requestLocation } from '../../../shared/utils/location.js'
import { isLocationComplete } from '../customerBooking.utils.js'
import { Card, CardTitle, Eyebrow, InlineError, PrimaryButton, StepActions } from './BookingUI.jsx'

const FIELD = 'h-12 w-full rounded-[8px] border-[1.5px] border-[#d5dcd0] bg-white px-4 text-[14.5px] text-[#050505] outline-none transition-colors focus:border-[#5f875f]'
const LABEL = 'mb-2 block text-[13px] font-bold text-[#050505]'
const INSTRUCTIONS_LIMIT = 500

/**
 * LocationStep
 * City (from the provider's service areas), the address the provider should
 * come to, optional GPS pin, notes and the insurance opt-in. Insurance cost is
 * never computed here — the quote returns it.
 */
export function LocationStep({ serviceAreas, draft, onChange, onBack, onContinue }) {
  const [locating, setLocating] = useState(false)
  const [locateError, setLocateError] = useState(null)
  const hasAreas = serviceAreas?.length > 0

  // Fallback only when the provider lists no service areas. Same cache key as
  // the public listing's city filter.
  const { data: citiesResponse } = useQuery({
    queryKey: ['marketplace', 'cities', { all: 1 }],
    queryFn: () => locationService.getCities({ all: 1 }),
    enabled: !hasAreas,
    staleTime: 5 * 60 * 1000,
  })

  const cityOptions = hasAreas
    ? serviceAreas.map((area) => ({ id: area.id, label: [area.name, area.country_name].filter(Boolean).join(', ') }))
    : locationService.unwrapItems(citiesResponse).map((city) => ({ id: city.id, label: city.name }))

  const useCurrentLocation = async () => {
    setLocating(true)
    setLocateError(null)
    try {
      const position = await requestLocation({ enableHighAccuracy: true, timeout: 10000 })
      onChange({ latitude: Number(position.latitude.toFixed(6)), longitude: Number(position.longitude.toFixed(6)) })
    } catch (error) {
      setLocateError(error?.message || 'Could not get your location.')
    } finally {
      setLocating(false)
    }
  }

  const hasPin = draft.latitude !== null && draft.longitude !== null

  return (
    <Card>
      <Eyebrow>Step 3 · Location</Eyebrow>
      <CardTitle>Where should the service happen?</CardTitle>
      <p className="mt-1.5 text-[14px] text-[#5e625f]">Your exact address is only shared with the provider for this booking.</p>

      <div className="mt-6 flex flex-col gap-5">
        <div>
          <label htmlFor="cb-city" className={LABEL}>City</label>
          <select
            id="cb-city"
            value={draft.city_id ?? ''}
            onChange={(event) => {
              const city = cityOptions.find((option) => String(option.id) === event.target.value)
              onChange({ city_id: city ? Number(city.id) : null, city_name: city?.label ?? null })
            }}
            className={`${FIELD} cursor-pointer`}
          >
            <option value="">Select a city</option>
            {cityOptions.map((city) => <option key={city.id} value={city.id}>{city.label}</option>)}
          </select>
          {hasAreas && <p className="mt-1.5 text-[12px] text-[#5e625f]">Cities this provider serves.</p>}
        </div>

        <div>
          <label htmlFor="cb-address" className={LABEL}>Address or area</label>
          <div className="relative flex items-center">
            <MapPin size={17} className="pointer-events-none absolute left-4 text-[#5f875f]" />
            <input
              id="cb-address"
              type="text"
              value={draft.service_location_text ?? ''}
              onChange={(event) => onChange({ service_location_text: event.target.value })}
              placeholder="e.g. 12 Palm Street, East Legon"
              autoComplete="street-address"
              className={`${FIELD} pl-11`}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <button
              type="button"
              onClick={useCurrentLocation}
              disabled={locating}
              className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#5f875f] underline-offset-2 hover:underline disabled:opacity-60"
            >
              {locating ? <Loader2 size={14} className="animate-spin" /> : <Crosshair size={14} />}
              {hasPin ? 'Update my current location' : 'Use my current location'}
            </button>
            {hasPin && (
              <>
                <span className="text-[12px] text-[#5e625f]">Location pin attached</span>
                <button type="button" onClick={() => onChange({ latitude: null, longitude: null })} className="text-[12px] font-bold text-[#9ca3ad] hover:text-[#050505]">
                  Remove
                </button>
              </>
            )}
          </div>
          {locateError && <p className="mt-1.5 text-[12.5px] text-[#a12a2a]">{locateError}</p>}
        </div>

        <div>
          <label htmlFor="cb-notes" className={LABEL}>
            Notes for the provider <span className="font-normal text-[#9ca3ad]">(optional)</span>
          </label>
          <textarea
            id="cb-notes"
            rows={3}
            maxLength={INSTRUCTIONS_LIMIT}
            value={draft.special_instructions ?? ''}
            onChange={(event) => onChange({ special_instructions: event.target.value })}
            placeholder="Gate code, parking, what to bring…"
            className={`${FIELD} h-auto resize-none py-3 leading-relaxed`}
          />
          <p className="mt-1 text-right text-[11.5px] text-[#9ca3ad]">{(draft.special_instructions ?? '').length}/{INSTRUCTIONS_LIMIT}</p>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-[12px] border-[1.5px] border-[#d5dcd0] bg-white p-4">
          <input
            type="checkbox"
            checked={Boolean(draft.insurance_selected)}
            onChange={(event) => onChange({ insurance_selected: event.target.checked })}
            className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer accent-[#5f875f]"
          />
          <span>
            <span className="flex items-center gap-1.5 text-[14px] font-bold text-[#050505]">
              <ShieldCheck size={16} className="text-[#5f875f]" /> Add booking insurance
            </span>
            <span className="mt-0.5 block text-[12.5px] leading-[1.45] text-[#5e625f]">
              Optional cover for this job. The insurance fee is shown in your price at review.
            </span>
          </span>
        </label>
      </div>

      {!cityOptions.length && citiesResponse && <InlineError>No cities are available for this provider yet.</InlineError>}

      <StepActions onBack={onBack}>
        <PrimaryButton onClick={onContinue} disabled={!isLocationComplete(draft)} className="w-full sm:w-auto sm:min-w-[200px]">
          Review booking
        </PrimaryButton>
      </StepActions>
    </Card>
  )
}
