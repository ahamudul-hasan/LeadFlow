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
      className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            Priority: <span className="tabular-nums">{score}/100</span>
          </h3>
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
            ({band.replace('_', ' ')})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <AIBadge label={overridden ? 'Staff Overridden' : 'Rule-Based Rubric'} compact />
          {onRequestOverride && (
            <button
              type="button"
              onClick={onRequestOverride}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
            >
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              Override
            </button>
          )}
        </div>
      </div>

      {overridden && overrideReason && (
        <p className="text-xs rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-indigo-900">
          <span className="font-semibold">Override reason:</span> {overrideReason}
        </p>
      )}

      <ul className="space-y-1.5">
        {rules.map((rule) => (
          <li
            key={rule.rule}
            className="flex items-center justify-between gap-2 text-xs text-slate-700"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              {rule.matched ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
              ) : (
                <Circle className="h-3.5 w-3.5 text-slate-300 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">{rule.label}</span>
            </span>
            <span className="font-semibold tabular-nums text-slate-900 shrink-0">
              {rule.points > 0 ? `+${rule.points}` : '0'}
            </span>
          </li>
        ))}
      </ul>

      <p className="text-[11px] text-slate-500 border-t border-slate-100 pt-2">
        Priority orders staff queues only—low-priority leads still receive the same response target.
      </p>
    </section>
  )
}
