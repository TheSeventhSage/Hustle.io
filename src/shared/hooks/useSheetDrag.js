import { useCallback, useEffect, useRef } from 'react'

const CLOSE_DISTANCE = 90
const CLOSE_VELOCITY = 0.5
const SETTLE_MS = 220

export function useSheetDrag({ onClose }) {
  const sheetRef = useRef(null)
  const backdropRef = useRef(null)
  const dragRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const apply = (dy, animated) => {
    const sheet = sheetRef.current
    const backdrop = backdropRef.current
    if (sheet) {
      sheet.style.transition = animated ? `transform ${SETTLE_MS}ms ease-out` : 'none'
      sheet.style.transform = `translateY(${dy}px)`
    }
    if (backdrop) {
      backdrop.style.transition = animated ? `opacity ${SETTLE_MS}ms ease-out` : 'none'
      backdrop.style.opacity = String(Math.max(0, 1 - dy / (sheet?.offsetHeight || 1)))
    }
  }

  const release = () => {
    const sheet = sheetRef.current
    const backdrop = backdropRef.current
    if (sheet) Object.assign(sheet.style, { transition: '', transform: '' })
    if (backdrop) Object.assign(backdrop.style, { transition: '', opacity: '' })
  }

  const onPointerDown = useCallback((event) => {
    clearTimeout(timerRef.current)
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { startY: event.clientY, startedAt: Date.now(), dy: 0 }
    apply(0, false)
  }, [])

  const onPointerMove = useCallback((event) => {
    const drag = dragRef.current
    if (!drag) return
    drag.dy = Math.max(0, event.clientY - drag.startY)
    apply(drag.dy, false)
  }, [])

  const onPointerEnd = useCallback(() => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag) return

    const velocity = drag.dy / Math.max(1, Date.now() - drag.startedAt)
    const shouldClose = drag.dy > CLOSE_DISTANCE || (drag.dy > 30 && velocity > CLOSE_VELOCITY)

    if (!shouldClose) {
      apply(0, true)
      timerRef.current = setTimeout(release, SETTLE_MS)
      return
    }

    apply(sheetRef.current?.offsetHeight ?? 0, true)
    timerRef.current = setTimeout(() => {
      onClose()
      requestAnimationFrame(() => requestAnimationFrame(release))
    }, SETTLE_MS)
  }, [onClose])

  return {
    sheetRef,
    backdropRef,
    handleProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      style: { touchAction: 'none' },
    },
  }
}
