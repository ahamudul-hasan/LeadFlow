import { Check, Pencil, X } from 'lucide-react'
import type { DraftApprovalStatus } from '../../types/crm'

export interface ApprovalBarProps {
  status: DraftApprovalStatus
  disabled?: boolean
  onEdit: () => void
  onReject: () => void
  onApprove: () => void
}

export function ApprovalBar({
  status,
  disabled = false,
  onEdit,
  onReject,
  onApprove,
}: ApprovalBarProps) {
  const isFinal = status === 'approved' || status === 'edited_approved' || status === 'rejected'

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
      role="region"
      aria-label="Human reply approval controls"
    >
      <p className="text-xs text-slate-600">
        {isFinal ? (
          <span>
            Decision recorded: <strong className="text-slate-900">{status.replace('_', ' ')}</strong>
          </span>
        ) : (
          <span>Human review required before sending. Nothing is sent automatically.</span>
        )}
      </p>

      {/* Secondary / Reject placed before Approve; Approve is never auto-focused or pre-selected */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onEdit}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit Draft</span>
        </button>

        <button
          type="button"
          onClick={onReject}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-1"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reject</span>
        </button>

        <button
          type="button"
          onClick={onApprove}
          disabled={disabled || status === 'abstained'}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Approve &amp; Queue Send</span>
        </button>
      </div>
    </div>
  )
}
