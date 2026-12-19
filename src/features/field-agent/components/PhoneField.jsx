import { useState } from 'react'
import { ChevronDown, ChevronUp, CircleCheck, Search } from 'lucide-react'
import { cn } from '../../../shared/utils/cn.js'
import { COUNTRIES } from '../countries.js'
import { normalizePhone } from '../agent.utils.js'

const STAR = 'M12 5.5l.9 2.7h2.8l-2.3 1.6.9 2.7L12 10.9l-2.3 1.6.9-2.7-2.3-1.6h2.8z'

function Flag({ country }) {
  return (
    <svg viewBox="0 0 24 16" width="24" height="16" aria-hidden="true" className="shrink-0 rounded-[3px]">
      {country.stripes.map((color, index) => {
        const size = (country.vertical ? 24 : 16) / country.stripes.length
        return country.vertical
          ? <rect key={index} x={index * size} width={size} height="16" fill={color} />
          : <rect key={index} y={index * size} width="24" height={size} fill={color} />
      })}
      {country.canton && <rect width="9.6" height="9.6" fill={country.canton} />}
      {country.star && <path d={STAR} fill={country.star} transform={country.canton ? 'translate(-7.2 -4.2)' : 'translate(0 -1)'} />}
    </svg>
  )
}

export function PhoneField({ country, onCountryChange, phone, onPhoneChange }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const Chevron = open ? ChevronUp : ChevronDown
  const term = search.trim().toLowerCase()
  const matches = COUNTRIES.filter((item) => item.name.toLowerCase().includes(term) || item.dialCode.includes(term))

  return (
    <div>
      <label htmlFor="agent-phone" className="mb-2 block text-[14px] font-medium">Phone number</label>
      <div className="flex h-13 items-center rounded-xl border border-border bg-surface focus-within:border-primary">
        <button type="button" onClick={() => setOpen((current) => !current)} aria-label={`Country code, ${country.name} ${country.dialCode}`} aria-expanded={open} className="flex h-full cursor-pointer items-center gap-2 border-y-0 border-l-0 border-r border-border bg-transparent px-3.5 text-[16px] text-text-1">
          <Flag country={country} /> {country.dialCode} <Chevron size={17} />
        </button>
        <input id="agent-phone" value={phone} onChange={(event) => onPhoneChange(normalizePhone(event.target.value))} type="tel" inputMode="tel" autoComplete="off" placeholder="24 123 5678" className="h-full min-w-0 flex-1 border-none bg-transparent px-3 text-[16px] text-text-1 outline-none" />
      </div>
      {open && (
        <div className="mt-2 rounded-xl border border-border bg-surface p-2 shadow-lg">
          <label className="mb-1 flex h-11 items-center gap-2 rounded-lg bg-mist px-3">
            <Search size={17} className="text-text-3" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search country or code" placeholder="Search country or code" className="h-full min-w-0 flex-1 border-none bg-transparent text-[16px] text-text-1 outline-none" />
          </label>
          {matches.map((item) => (
            <button key={item.code} type="button" aria-pressed={item.code === country.code} onClick={() => { onCountryChange(item); setOpen(false); setSearch('') }} className={cn('flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg border-none px-3 text-left text-[15px] text-text-1', item.code === country.code ? 'bg-[#EBF5F2] dark:bg-mist' : 'bg-transparent hover:bg-mist')}>
              <Flag country={item} />
              <span className="flex-1 font-medium">{item.name}</span>
              <span className="text-text-3">{item.dialCode}</span>
              {item.code === country.code && <CircleCheck size={18} className="text-primary" />}
            </button>
          ))}
          {!matches.length && <p className="px-3 py-3 text-[15px] text-text-3">No country found.</p>}
        </div>
      )}
    </div>
  )
}
