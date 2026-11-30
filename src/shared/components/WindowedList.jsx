import { createElement, useEffect, useRef, useState } from 'react'

const CHUNK_ROWS = 4
const KEEP_ROWS = 3
const SPACER_MARGIN = '200px 0px'
const NONE = []

function groupRows(elements) {
  const rows = []
  const rowOf = new Map()
  let lastTop = null
  elements.forEach((element) => {
    const top = Math.round(element.getBoundingClientRect().top)
    if (lastTop === null || Math.abs(top - lastTop) > 2) {
      rows.push([])
      lastTop = top
    }
    rows[rows.length - 1].push(element)
    rowOf.set(element, rows.length - 1)
  })
  return { rows, rowOf }
}

const totalCount = (chunks) => chunks.reduce((sum, chunk) => sum + chunk.count, 0)

export function WindowedList({
  items,
  renderItem,
  as = 'div',
  className,
  spacerColSpan = 1,
  chunkRows = CHUNK_ROWS,
  keepRows = KEEP_ROWS,
}) {
  const containerRef = useRef(null)
  const seenRef = useRef(new Set())
  const [lead, setLead] = useState([])
  const [trail, setTrail] = useState({ length: items.length, chunks: [] })

  const trailChunks = trail.length === items.length ? trail.chunks : NONE
  const leadCount = totalCount(lead)
  const trailCount = totalCount(trailChunks)
  const valid = leadCount + trailCount <= items.length
  const leadChunks = valid ? lead : NONE
  const trailing = valid ? trailChunks : NONE
  const startIndex = totalCount(leadChunks)
  const endIndex = items.length - totalCount(trailing)
  const isTable = as === 'tbody'

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof IntersectionObserver === 'undefined') return undefined

    const children = Array.from(container.children)
    const leadSpacer = children.find((element) => element.dataset.wlSpacer === 'lead')
    const trailSpacer = children.find((element) => element.dataset.wlSpacer === 'trail')
    const itemElements = children.filter((element) => !element.dataset.wlSpacer)
    const indexOf = new Map(itemElements.map((element, index) => [element, index]))
    const visible = new Set()
    const spacersInView = new Set()

    const measureChunk = (elements, spacer, fromStart) => {
      const first = elements[0].getBoundingClientRect()
      const last = elements[elements.length - 1].getBoundingClientRect()
      if (fromStart) return last.bottom - (spacer ? spacer.getBoundingClientRect().top : first.top)
      return (spacer ? spacer.getBoundingClientRect().bottom : last.bottom) - first.top
    }

    const wasSeen = (elements) => elements.every((element) => seenRef.current.has(startIndex + indexOf.get(element)))

    const evaluate = () => {
      const { rows, rowOf } = groupRows(itemElements)

      if (visible.size === 0) {
        if (spacersInView.has('lead') && leadChunks.length) setLead(leadChunks.slice(0, -1))
        else if (spacersInView.has('trail') && trailing.length) setTrail({ length: items.length, chunks: trailing.slice(0, -1) })
        return
      }

      const indexes = Array.from(visible)
      const rowsAbove = rowOf.get(itemElements[Math.min(...indexes)])
      const rowsBelow = rows.length - 1 - rowOf.get(itemElements[Math.max(...indexes)])

      if (rowsAbove >= chunkRows + keepRows) {
        const elements = rows.slice(0, chunkRows).flat()
        const height = measureChunk(elements, leadSpacer, true)
        if (height > 0 && wasSeen(elements)) setLead([...leadChunks, { count: elements.length, height }])
        return
      }

      if (rowsAbove < keepRows && leadChunks.length) {
        setLead(leadChunks.slice(0, -1))
        return
      }

      if (rowsBelow >= chunkRows + keepRows) {
        const elements = rows.slice(-chunkRows).flat()
        const height = measureChunk(elements, trailSpacer, false)
        if (height > 0 && wasSeen(elements)) setTrail({ length: items.length, chunks: [...trailing, { count: elements.length, height }] })
        return
      }

      if (rowsBelow < keepRows && trailing.length) {
        setTrail({ length: items.length, chunks: trailing.slice(0, -1) })
      }
    }

    const itemObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const index = indexOf.get(entry.target)
        if (entry.isIntersecting) {
          visible.add(index)
          seenRef.current.add(startIndex + index)
        } else {
          visible.delete(index)
        }
      })
      evaluate()
    })

    const spacerObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const name = entry.target.dataset.wlSpacer
        if (entry.isIntersecting) spacersInView.add(name)
        else spacersInView.delete(name)
      })
      evaluate()
    }, { rootMargin: SPACER_MARGIN })

    itemElements.forEach((element) => itemObserver.observe(element))
    if (leadSpacer) spacerObserver.observe(leadSpacer)
    if (trailSpacer) spacerObserver.observe(trailSpacer)

    return () => {
      itemObserver.disconnect()
      spacerObserver.disconnect()
    }
  }, [lead, trail, items.length, chunkRows, keepRows, leadChunks, trailing, startIndex])

  useEffect(() => {
    const restoreAll = () => {
      setLead([])
      setTrail({ length: items.length, chunks: [] })
    }
    window.addEventListener('resize', restoreAll)
    return () => window.removeEventListener('resize', restoreAll)
  }, [items.length])

  const spacer = (name, chunks) => {
    const height = chunks.at(-1).height
    if (isTable) {
      return createElement(
        'tr',
        { key: `wl-${name}`, 'data-wl-spacer': name, 'aria-hidden': 'true', style: { height } },
        createElement('td', { colSpan: spacerColSpan, style: { padding: 0, border: 0 } }),
      )
    }
    return createElement('div', {
      key: `wl-${name}`,
      className: 'windowed-spacer',
      'data-wl-spacer': name,
      'aria-hidden': 'true',
      style: { height, gridColumn: '1 / -1' },
    })
  }

  const children = []
  if (leadChunks.length) children.push(spacer('lead', leadChunks))
  items.slice(startIndex, endIndex).forEach((item, offset) => children.push(renderItem(item, startIndex + offset)))
  if (trailing.length) children.push(spacer('trail', trailing))

  const Tag = as

  return <Tag ref={containerRef} className={className}>{children}</Tag>
}
