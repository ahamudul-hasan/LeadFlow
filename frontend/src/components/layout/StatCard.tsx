import { Info } from 'lucide-react'
import type { StatCardData } from '../../types/layout'

export interface StatCardProps {
  stat: StatCardData
}

export interface StatCardSkeletonProps {
  label?: string
}

export function StatCard({ stat }: StatCardProps) {
  const changeColor =
    stat.trend === 'down'
      ? 'text-[#f87171]'
      : stat.trend === 'neutral'
        ? 'text-[#fbbf24]'
        : 'text-[#4ade80]'

  return (
    <article className="h-[146px] rounded-xl bg-[#222222] border border-[#2a2a2a] p-4 flex flex-col justify-between min-w-0 transition-colors duration-200 hover:border-[#3a3a3a]">
      {/* Top: 10px uppercase tracked gray label */}
      <div className="flex items-center justify-between gap-2 h-4 min-w-0">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] truncate">
          {stat.label}
        </h3>
      </div>

      {/* Middle: 24px bold white value + 5-bar amber Sparkline (h=40px, w=6px, 40%/100% opacity) */}
      <div className="flex items-end justify-between gap-3 h-10">
        <p className="text-2xl font-semibold tracking-tight text-white tabular-nums leading-none">
          {stat.value}
        </p>

        <div
          aria-hidden="true"
          className="h-10 flex items-end gap-[2px] shrink-0"
        >
          {stat.sparkline.map((pct, idx) => {
            const clamped = Math.max(30, Math.min(95, pct))
            const isRecent = idx >= 2
            return (
              <span
                key={idx}
                style={{ height: `${clamped}%` }}
                className={`w-[6px] rounded-sm ${
                  isRecent ? 'bg-[#e8822a]' : 'bg-[#e8822a]/40'
                }`}
              />
            )
          })}
        </div>
      </div>

      {/* Bottom: #2a2a2a separator + info icon + change text */}
      <div className="pt-2.5 border-t border-[#2a2a2a] flex items-center gap-1.5 min-w-0 h-7">
        <Info className="h-3.5 w-3.5 text-[#8a8a8a] shrink-0" aria-hidden="true" />
        <span className={`text-xs font-medium truncate ${changeColor}`}>
          {stat.changeLabel}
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
      className="h-[146px] rounded-xl bg-[#222222] border border-[#2a2a2a] p-4 flex flex-col justify-between min-w-0 animate-pulse"
    >
      <div className="h-3.5 w-24 rounded bg-[#2a2a2a]" />

      <div className="flex items-end justify-between gap-3 h-10">
        <div className="h-7 w-16 rounded bg-[#2a2a2a]" />
        <div className="h-10 flex items-end gap-[2px]">
          {[40, 55, 65, 80, 90].map((h, i) => (
            <span
              key={i}
              style={{ height: `${h}%` }}
              className="w-[6px] rounded-sm bg-[#2a2a2a]"
            />
          ))}
        </div>
      </div>

      <div className="pt-2.5 border-t border-[#2a2a2a] h-7 flex items-center">
        <div className="h-3.5 w-28 rounded bg-[#2a2a2a]" />
      </div>
    </div>
  )
}
