import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import type { StatCardData } from '../../types/layout'

export interface StatCardProps {
  stat: StatCardData
}

export interface StatCardSkeletonProps {
  label?: string
}

export function StatCard({ stat }: StatCardProps) {
  const Icon = stat.icon

  const trendConfig = {
    up: {
      icon: ArrowUpRight,
      classes: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    },
    down: {
      icon: ArrowDownRight,
      classes: 'text-rose-700 bg-rose-50 border-rose-200',
    },
    neutral: {
      icon: Minus,
      classes: 'text-slate-700 bg-slate-100 border-slate-200',
    },
  }[stat.trend]

  const TrendIcon = trendConfig.icon

  return (
    <article className="h-36 rounded-xl bg-white border border-slate-200 p-4 xl:p-5 shadow-xs flex flex-col justify-between min-w-0">
      <div className="flex items-center justify-between gap-2 h-6 min-w-0">
        <h3 className="text-sm font-medium text-slate-600 truncate">{stat.label}</h3>
        <span className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      <p className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums h-8 flex items-center">
        {stat.value}
      </p>

      <div className="flex items-center gap-2 h-6 min-w-0">
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium max-w-full min-w-0 ${trendConfig.classes}`}
        >
          <TrendIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{stat.changeLabel}</span>
        </span>
      </div>
    </article>
  )
}

export function StatCardSkeleton({ label = 'Loading metric' }: StatCardSkeletonProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className="h-36 rounded-xl bg-white border border-slate-200 p-4 xl:p-5 shadow-xs flex flex-col justify-between min-w-0 animate-pulse"
    >
      <div className="flex items-center justify-between gap-2 h-6">
        <div className="h-4 w-28 rounded bg-slate-200" />
        <div className="h-8 w-8 rounded-lg bg-slate-100 shrink-0" />
      </div>

      <div className="h-8 w-20 rounded bg-slate-200" />

      <div className="h-6 flex items-center">
        <div className="h-5 w-32 rounded-full bg-slate-100" />
      </div>
    </div>
  )
}
