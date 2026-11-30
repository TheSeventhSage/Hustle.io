import { useEffect, useState } from 'react'

export const LOAD_MORE_PAGE_SIZE = 20
const REVEAL_SIZE = 10
const STORE_PREFIX = 'loadmore:'
const STORE_TTL_MS = 15 * 60 * 1000

const idKey = (items) => items.map((item) => item?.id ?? '').join('|')

function hasNextPage(meta, page) {
  if (!meta) return false
  if (meta.has_next_page != null) return meta.has_next_page === true || meta.has_next_page === 'true'
  const totalPages = Number(meta.total_pages ?? 0)
  return totalPages > 0 && page < totalPages
}

function freshState(resetKey, revealSize) {
  return { key: resetKey, page: 1, visible: revealSize, pages: {} }
}

function readStored(storeKey, resetKey) {
  if (!storeKey) return null
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE_PREFIX + storeKey) ?? 'null')
    if (!saved || saved.key !== resetKey || Date.now() - saved.savedAt > STORE_TTL_MS) return null
    return { key: saved.key, page: saved.page, visible: saved.visible, pages: saved.pages }
  } catch {
    return null
  }
}

function writeStored(storeKey, state) {
  if (!storeKey) return
  try {
    sessionStorage.setItem(STORE_PREFIX + storeKey, JSON.stringify({ ...state, savedAt: Date.now() }))
  } catch {
    sessionStorage.removeItem(STORE_PREFIX + storeKey)
  }
}

export function useLoadMoreList({ resetKey, usePage, revealSize = REVEAL_SIZE, storeKey }) {
  const [state, setState] = useState(() => readStored(storeKey, resetKey) ?? freshState(resetKey, revealSize))
  let current = state

  if (state.key !== resetKey) {
    current = freshState(resetKey, revealSize)
    setState(current)
  }

  const result = usePage(current.page)
  const { items = [], meta = null, isFetching = false, isPlaceholderData = false } = result
  const loaded = !isPlaceholderData && (meta?.page != null ? Number(meta.page) === current.page : !isFetching)
  const stored = current.pages[current.page]

  if (loaded && (!stored || idKey(stored.items) !== idKey(items))) {
    current = { ...current, pages: { ...current.pages, [current.page]: { items, meta } } }
    setState(current)
  }

  useEffect(() => {
    writeStored(storeKey, current)
  }, [storeKey, current])

  const storedPages = Object.keys(current.pages).map(Number).sort((a, b) => a - b)
  const lastStored = storedPages.at(-1) ?? 0
  const flat = storedPages.flatMap((number) => current.pages[number].items)
  const lastMeta = lastStored ? current.pages[lastStored].meta : null

  const hasUnrevealed = flat.length > current.visible
  const hasNext = lastStored > 0 && hasNextPage(lastMeta, lastStored)
  const fetchingNext = current.page > lastStored && lastStored > 0 && !result.isError
  const total = Number(lastMeta?.total ?? 0) || flat.length

  const onClick = () => {
    if (hasUnrevealed) {
      setState({ ...current, visible: current.visible + revealSize })
      return
    }
    if (current.page > lastStored) {
      result.refetch?.()
      return
    }
    if (hasNext) {
      setState({ ...current, page: current.page + 1, visible: Math.max(current.visible, flat.length) + revealSize })
    }
  }

  const refetch = () => {
    if (lastStored <= 1) return result.refetch?.()
    setState(freshState(resetKey, revealSize))
    return undefined
  }

  return {
    items: flat.slice(0, current.visible),
    resetKey,
    total,
    isLoading: !current.pages[1] && !result.isError && (result.isLoading || isPlaceholderData),
    isError: result.isError && flat.length === 0,
    isFetching,
    refetch,
    loadMore: {
      show: hasUnrevealed || hasNext || fetchingNext,
      label: hasUnrevealed ? 'Show more' : 'Load more',
      loading: fetchingNext && !hasUnrevealed,
      onClick,
    },
  }
}
