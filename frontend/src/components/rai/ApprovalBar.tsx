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
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] p-3"
      role="region"
      aria-label="Human reply approval controls"
    >
      <p className="text-xs text-[#9ca3af]">
        {isFinal ? (
          <span>
            Decision recorded:{' '}
            <strong className="text-white">{status.replace('_', ' ')}</strong>
          </span>
        ) : (
          <span>Human review required before sending. Nothing is sent automatically.</span>
        )}
      </p>

      {/* Edit & Reject placed before Approve; Approve is never auto-focused or pre-selected */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onEdit}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-xs font-medium text-gray-200 hover:text-white disabled:opacity-50 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit Draft</span>
        </button>

        <button
          type="button"
          onClick={onReject}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#f87171]/30 bg-[#f87171]/15 text-xs font-medium text-[#f87171] hover:bg-[#f87171]/25 disabled:opacity-50 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f87171]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reject</span>
        </button>

        <button
          type="button"
          onClick={onApprove}
          disabled={disabled || status === 'abstained'}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#e8822a] text-xs font-semibold text-[#1a1a1a] hover:bg-[#e8822a]/90 disabled:opacity-50 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Approve &amp; Queue Send</span>
        </button>
      </div>
    </div>
  )
}
