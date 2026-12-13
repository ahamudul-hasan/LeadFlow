import { Sparkles } from 'lucide-react'

export interface AIBadgeProps {
  label?: string
  compact?: boolean
}

export function AIBadge({ label = 'AI Suggested', compact = false }: AIBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-[#e8822a]/25 bg-[#e8822a]/10 text-[#e8822a] font-bold uppercase tracking-wider shrink-0 ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[10px]'
      }`}
    >
      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
}
