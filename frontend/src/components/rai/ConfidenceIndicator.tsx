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
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
  medium: {
    text: 'Medium certainty — verify details',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: AlertCircle,
  },
  low: {
    text: 'Low certainty — human review needed',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: HelpCircle,
  },
}

export function ConfidenceIndicator({ level, contextLabel }: ConfidenceIndicatorProps) {
  const cfg = CONFIDENCE_CONFIG[level]
  const Icon = cfg.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{contextLabel ? `${contextLabel}: ${cfg.text}` : cfg.text}</span>
    </span>
  )
}
