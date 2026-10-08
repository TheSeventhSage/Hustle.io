export function ConvSkeleton() {
  return (
    <div className="flex items-start gap-3 px-4 py-3.5 animate-pulse">
      <div className="h-10 w-10 flex-shrink-0 rounded-full bg-mist" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-1/2 rounded bg-mist" />
        <div className="h-3 w-3/4 rounded bg-mist" />
      </div>
    </div>
  )
}
