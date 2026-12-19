import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, CircleCheck, CircleX } from 'lucide-react'
import { cn } from '../../../shared/utils/cn.js'

export function FilterMenu({ icon: Icon, label, options, value, onChange, onClear, align = 'right', limit }) {
  const [open, setOpen] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const rootRef = useRef(null)
  const Chevron = open ? ChevronUp : ChevronDown
  const selected = options.find((option) => option.value === value)
  const shown = limit && !showAll ? options.slice(0, limit) : options

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      setOpen(false)
    }
    const root = rootRef.current
    document.addEventListener('pointerdown', onPointerDown)
    root.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      root.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <div className={cn('flex h-11 items-center rounded-full border text-[14px] font-medium text-text-1', onClear ? 'border-primary bg-[#EBF5F2] dark:bg-mist' : open ? 'border-primary bg-surface' : 'border-border bg-surface')}>
        <button type="button" aria-label={`${label}: ${selected?.longLabel ?? selected?.label}`} aria-expanded={open} onClick={() => { setOpen((current) => !current); setShowAll(false) }} className={cn('flex h-full cursor-pointer items-center gap-2 border-none bg-transparent pl-4', onClear ? 'pr-1' : 'pr-3.5')}>
          {Icon && <Icon size={16} />}
          <span className="whitespace-nowrap">{selected?.longLabel ?? selected?.label}</span>
          {!onClear && <Chevron size={16} />}
        </button>
        {onClear && (
          <button type="button" onClick={onClear} aria-label="Clear filter" className="flex h-11 w-10 cursor-pointer items-center justify-center border-none bg-transparent text-primary dark:text-primary-light"><CircleX size={18} /></button>
        )}
      </div>
      {open && (
        <div className={cn('absolute top-full z-30 mt-2 max-h-[360px] w-[min(280px,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-border bg-surface p-1.5 shadow-xl', align === 'right' ? 'right-0' : 'left-0')}>
          {shown.map((option, index) => (
            <div key={option.value}>
              {option.group && option.group !== shown[index - 1]?.group && <p className="px-3 pb-1 pt-2 text-[13px] font-semibold text-text-3">{option.group}</p>}
              <button type="button" aria-pressed={option.value === value} onClick={() => { onChange(option.value); setOpen(false) }} className={cn('flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-xl border-none px-3 text-left text-[15px] text-text-1', option.value === value ? 'bg-[#EBF5F2] font-medium dark:bg-mist' : 'bg-transparent hover:bg-mist')}>
                <span className="flex-1">{option.label}</span>
                {option.badge && <span className="rounded-full bg-[#FEF1D0] px-2 py-0.5 text-[12px] font-medium text-[#183E36]">{option.badge}</span>}
                {option.count != null && <span className="text-[13px] font-normal text-text-3">{option.count}</span>}
                {option.value === value && <CircleCheck size={18} className="text-primary dark:text-primary-light" />}
              </button>
            </div>
          ))}
          {limit && !showAll && options.length > limit && (
            <button type="button" onClick={() => setShowAll(true)} className="mt-1 flex h-11 w-full cursor-pointer items-center justify-between border-x-0 border-b-0 border-t border-border bg-transparent px-3 text-[15px] font-medium text-primary dark:text-primary-light">
              Earlier months <ChevronDown size={18} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
