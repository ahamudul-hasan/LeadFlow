import { Settings, Sparkles } from 'lucide-react'

export interface AIInsightBarProps {
  text: string
  onActionClick?: () => void
  actionLabel?: string
}

export function AIInsightBar({
  text,
  onActionClick,
  actionLabel = 'Open AI Quality settings',
}: AIInsightBarProps) {
  return (
    <div className="flex items-center gap-[10px] rounded-lg bg-[#2a2a2a] border border-[#3a3a3a] px-3 py-2.5">
      <Sparkles className="h-4 w-4 text-[#e8822a] shrink-0" aria-hidden="true" />
      <p className="text-xs text-gray-300 flex-1 min-w-0 leading-relaxed">{text}</p>
      {onActionClick ? (
        <button
          type="button"
          onClick={onActionClick}
          aria-label={actionLabel}
          className="p-1 rounded text-[#8a8a8a] hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a] shrink-0"
        >
          <Settings className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : (
        <Settings className="h-3.5 w-3.5 text-[#8a8a8a] shrink-0" aria-hidden="true" />
      )}
    </div>
  )
}
