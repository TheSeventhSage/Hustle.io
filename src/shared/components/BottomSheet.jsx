import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useSheetDrag } from '../hooks/useSheetDrag.js'

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxHeight = '62vh',
  height,
  hideClass = '',
  bodyClassName = 'overflow-y-auto',
}) {
  const { sheetRef, backdropRef, handleProps } = useSheetDrag({ onClose })

  useEffect(() => {
    if (!open) return undefined
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <div
        ref={backdropRef}
        onClick={onClose}
        aria-hidden="true"
        className={`sheet-backdrop fixed inset-0 z-40 transition-opacity duration-300 ${hideClass} ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />
      <aside
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        aria-hidden={!open}
        className={`fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-hidden rounded-t-[24px] transition-[transform,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${hideClass} ${open ? 'visible [transform:translateY(0)]' : 'invisible [transform:translateY(100%)]'}`}
        style={{
          ...(height ? { height } : { maxHeight }),
          background: 'var(--color-surface)',
          borderTop: '1px solid var(--color-border)',
          boxShadow: '0 -18px 48px rgba(0,0,0,0.22)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        <div {...handleProps} className="flex h-9 shrink-0 cursor-grab justify-center pt-2.5 active:cursor-grabbing" aria-hidden="true">
          <span className="h-1.5 w-11 rounded-full bg-border" />
        </div>

        <div className="flex shrink-0 items-center justify-between border-b border-border px-5 pb-3">
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--color-text-1)' }}>{title}</h2>
            {subtitle && <p className="mt-1 text-xs" style={{ color: 'var(--color-text-3)' }}>{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border"
            style={{ color: 'var(--color-text-2)' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className={`min-h-0 flex-1 ${bodyClassName}`}>{children}</div>
      </aside>
    </>
  )
}
