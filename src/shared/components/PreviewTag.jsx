import { IS_PREVIEW } from '../lib/preview.js'

export function PreviewTag() {
  if (!IS_PREVIEW) return null
  return (
    <span className="inline-flex w-fit items-center rounded-full bg-warning-soft px-3 py-1 text-[12px] font-semibold text-secondary-dark">
      Sample data
    </span>
  )
}
