import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, CircleX } from 'lucide-react'
import { cn } from '../utils/cn.js'

export function ResponsiveDialog({
  open,
  onClose,
  onBack,
  title,
  label,
  subtitle,
  footer,
  children,
  mobile = 'full',
  width = 'sm:max-w-[520px]',
  dismissible = true,
}) {
  const panelRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    closeRef.current = dismissible ? onClose : null
  })

  useEffect(() => {
    if (!open) return undefined

    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeRef.current?.()
      if (event.key !== 'Tab') return

      const items = panelRef.current?.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])')
      const visible = [...(items ?? [])].filter((item) => item.getClientRects().length)
      if (!visible.length) return event.preventDefault()
      const edge = event.shiftKey ? visible[0] : visible[visible.length - 1]
      if (document.activeElement === edge || document.activeElement === panelRef.current) {
        event.preventDefault()
        const target = event.shiftKey ? visible[visible.length - 1] : visible[0]
        target.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus?.()
    }
  }, [open])

  if (!open) return null

  const isFull = mobile === 'full'

  return createPortal(
    <div className={cn('fixed inset-0 z-[80] flex bg-[#0d211dcc]/60 sm:items-center sm:justify-center sm:p-6', mobile === 'center' ? 'items-center p-4' : 'items-end')}>
      {dismissible && <button type="button" tabIndex={-1} aria-hidden="true" onClick={onClose} className="absolute inset-0 cursor-default border-none bg-transparent" />}
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title || label}
        className={cn(
          'relative flex w-full flex-col bg-surface text-text-1 shadow-2xl outline-none sm:h-auto sm:max-h-[90dvh] sm:rounded-3xl',
          isFull && 'h-dvh',
          mobile === 'sheet' && 'max-h-[90dvh] rounded-t-3xl',
          mobile === 'center' && 'max-h-[90dvh] rounded-3xl',
          width,
        )}
      >
        {(title || onBack) && (
          <div className="flex shrink-0 items-start justify-between gap-4 px-4 pt-5 sm:px-7 sm:pt-6">
            <div className="min-w-0">
              {isFull && (onBack || dismissible) && (
                <button type="button" onClick={onBack ?? onClose} className="-ml-1 mb-1 flex h-11 cursor-pointer items-center gap-2 border-none bg-transparent px-1 text-[14px] font-medium text-primary sm:hidden dark:text-primary-light">
                  <ArrowLeft size={18} /> Go back
                </button>
              )}
              <h2 className="text-[20px] font-bold leading-tight sm:text-[20px]">{title}</h2>
              {subtitle && <p className="mt-1.5 text-[14px] text-text-3">{subtitle}</p>}
            </div>
            {dismissible && (
              <button type="button" onClick={onClose} aria-label="Close" className={cn('-mr-2 -mt-2 h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-text-2 hover:bg-mist', isFull ? 'hidden sm:flex' : 'flex')}>
                <CircleX size={24} strokeWidth={1.6} />
              </button>
            )}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7">{children}</div>
        {footer && (
          <div className="shrink-0 border-t border-border px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:border-t-0 sm:px-7 sm:pb-7 sm:pt-1">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}

export function StatusMessage({ icon: Icon, tone = 'good', title, children }) {
  const tones = {
    good: 'bg-[#EBF5F2] text-primary dark:bg-mist dark:text-primary-light',
    warning: 'bg-[#FEF1D0] text-[#8A5A12] dark:bg-warning-soft dark:text-secondary',
    bad: 'bg-error-soft text-error',
    neutral: 'bg-mist text-text-2',
  }

  return (
    <div className="flex flex-col items-center px-2 pt-6 text-center sm:pt-3">
      <span className={cn('flex h-18 w-18 items-center justify-center rounded-full', tones[tone])}>
        <Icon size={34} strokeWidth={1.4} />
      </span>
      <h2 className="mt-5 text-[20px] font-bold text-text-1">{title}</h2>
      {children && <p className="mt-3 max-w-[460px] text-[15px] leading-relaxed text-text-3">{children}</p>}
    </div>
  )
}
