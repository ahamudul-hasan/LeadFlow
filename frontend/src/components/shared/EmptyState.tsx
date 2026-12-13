import { Inbox } from 'lucide-react'

export interface EmptyStateProps {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-[#3a3a3a] bg-[#222222] p-8 text-center space-y-2.5">
      <Inbox className="h-8 w-8 text-[#8a8a8a] mx-auto" aria-hidden="true" />
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <p className="text-xs text-[#9ca3af] max-w-sm mx-auto">{description}</p>
      {actionLabel && onAction && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onAction}
            className="px-3.5 py-1.5 rounded-lg bg-[#e8822a] text-xs font-semibold text-[#1a1a1a] hover:bg-[#e8822a]/90 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  )
}
