export interface LoadingSkeletonProps {
  rows?: number
  rowHeightClass?: string
  label?: string
}

export function LoadingSkeleton({
  rows = 3,
  rowHeightClass = 'h-14',
  label = 'Loading content',
}: LoadingSkeletonProps) {
  return (
    <div role="status" aria-label={label} className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className={`${rowHeightClass} rounded-xl border border-slate-200 bg-white p-4 flex items-center gap-3`}
        >
          <div className="h-4 w-1/4 rounded bg-slate-200" />
          <div className="h-4 w-1/2 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  )
}
