import { CheckCircle2, Circle, SlidersHorizontal } from 'lucide-react'
import type { PriorityBand, ScoreRuleBreakdown } from '../../types/crm'
import { AIBadge } from './AIBadge'

export interface ScoreBreakdownProps {
  score: number
  band: PriorityBand
  rules: ScoreRuleBreakdown[]
  overridden: boolean
  overrideReason: string | null
  onRequestOverride?: () => void
}

export function ScoreBreakdown({
  score,
  band,
  rules,
  overridden,
  overrideReason,
  onRequestOverride,
}: ScoreBreakdownProps) {
  return (
    <section
      aria-label="Priority score breakdown"
      className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-white">
            Priority: <span className="tabular-nums text-[#e8822a]">{score}/100</span>
          </h3>
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
            ({band.replace('_', ' ')})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <AIBadge label={overridden ? 'Staff Overridden' : 'Rule-Based Rubric'} compact />
          {onRequestOverride && (
            <button
              type="button"
              onClick={onRequestOverride}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-xs font-medium text-gray-200 hover:text-white hover:border-[#4a4a4a] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            >
              <SlidersHorizontal className="h-3 w-3 text-[#e8822a]" aria-hidden="true" />
              Override
            </button>
          )}
        </div>
      </div>

      {overridden && overrideReason && (
        <p className="text-xs rounded-lg border border-[#e8822a]/30 bg-[#e8822a]/10 px-3 py-2 text-amber-100">
          <span className="font-semibold text-[#e8822a]">Override reason:</span> {overrideReason}
        </p>
      )}

      <ul className="space-y-1.5">
        {rules.map((rule) => (
          <li
            key={rule.rule}
            className="flex items-center justify-between gap-2 text-xs text-[#9ca3af]"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              {rule.matched ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#4ade80] shrink-0" aria-hidden="true" />
              ) : (
                <Circle className="h-3.5 w-3.5 text-[#4a4a4a] shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">{rule.label}</span>
            </span>
            <span className="font-semibold tabular-nums text-white shrink-0">
              {rule.points > 0 ? `+${rule.points}` : '0'}
            </span>
          </li>
        ))}
      </ul>

      <p className="text-[11px] text-[#8a8a8a] border-t border-[#2a2a2a] pt-2">
        Priority orders staff queues only—low-priority leads still receive the same response target.
      </p>
    </section>
  )
}
