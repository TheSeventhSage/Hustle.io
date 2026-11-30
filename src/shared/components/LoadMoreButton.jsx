import { Loader2 } from 'lucide-react'

const TONES = {
  light: 'border-border bg-surface text-text-1 hover:bg-mist',
  dark: 'border-white/30 bg-white/10 text-white hover:bg-white/20',
}

export function LoadMoreButton({ loadMore, tone = 'light', className = '' }) {
  if (!loadMore.show) return null

  return (
    <div className={`mt-8 flex justify-center ${className}`}>
      <button
        type="button"
        onClick={loadMore.onClick}
        disabled={loadMore.loading}
        className={`inline-flex h-12 min-w-[190px] items-center justify-center gap-2 rounded-full border px-8 text-[14px] font-bold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 ${TONES[tone]}`}
      >
        {loadMore.loading && <Loader2 size={16} className="animate-spin" />}
        {loadMore.loading ? 'Loading…' : loadMore.label}
      </button>
    </div>
  )
}
