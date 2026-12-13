import { Sparkles } from 'lucide-react'

export interface AIBadgeProps {
  label?: string
  compact?: boolean
}

export function AIBadge({ label = 'AI Suggested', compact = false }: AIBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-700 font-medium shrink-0 ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
      }`}
    >
      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
}
