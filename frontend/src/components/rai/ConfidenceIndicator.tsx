import { AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react'
import type { ConfidenceLevel } from '../../types/crm'

export interface ConfidenceIndicatorProps {
  level: ConfidenceLevel
  contextLabel?: string
}

const CONFIDENCE_CONFIG: Record<
  ConfidenceLevel,
  { text: string; classes: string; icon: typeof CheckCircle2 }
> = {
  high: {
    text: 'High certainty',
    classes: 'bg-[#4ade80]/10 text-[#4ade80] border-[#4ade80]/20',
    icon: CheckCircle2,
  },
  medium: {
    text: 'Medium certainty — verify details',
    classes: 'bg-[#fbbf24]/10 text-[#fbbf24] border-[#fbbf24]/20',
    icon: AlertCircle,
  },
  low: {
    text: 'Low certainty — human review needed',
    classes: 'bg-[#f87171]/10 text-[#f87171] border-[#f87171]/20',
    icon: HelpCircle,
  },
}

export function ConfidenceIndicator({ level, contextLabel }: ConfidenceIndicatorProps) {
  const cfg = CONFIDENCE_CONFIG[level]
  const Icon = cfg.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${cfg.classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{contextLabel ? `${contextLabel}: ${cfg.text}` : cfg.text}</span>
    </span>
  )
}
