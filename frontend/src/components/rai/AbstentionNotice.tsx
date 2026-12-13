import { AlertTriangle } from 'lucide-react'

export interface AbstentionNoticeProps {
  reason?: string | null
  actionHint?: string
}

export function AbstentionNotice({
  reason,
  actionHint = 'AI abstained instead of guessing. Please check official policy or confirm with an admin before replying.',
}: AbstentionNoticeProps) {
  return (
    <div
      role="status"
      className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-amber-950 flex items-start gap-3"
    >
      <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold">Not enough evidence — staff confirmation needed</p>
        {reason && <p className="text-xs text-amber-900 bangla-prose">{reason}</p>}
        <p className="text-xs text-amber-800">{actionHint}</p>
      </div>
    </div>
  )
}
