import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import type { FeedbackReasonCode } from '../../types/crm'

export interface OverridePayload {
  newValue: string
  reasonCode: FeedbackReasonCode
  comment: string
}

export interface OverrideDialogProps {
  open: boolean
  title: string
  fieldLabel: string
  currentValue: string
  onClose: () => void
  onSubmit: (payload: OverridePayload) => void
}

const REASON_OPTIONS: Array<{ value: FeedbackReasonCode; label: string }> = [
  { value: 'wrong_field', label: 'Wrong extracted field / program' },
  { value: 'wrong_language', label: 'Wrong language detected' },
  { value: 'hallucinated_field', label: 'AI invented unstated info' },
  { value: 'missed_field', label: 'AI missed stated info' },
  { value: 'score_override', label: 'Business priority override' },
  { value: 'unsafe', label: 'Unsafe or policy issue' },
  { value: 'other', label: 'Other reason' },
]

export function OverrideDialog({
  open,
  title,
  fieldLabel,
  currentValue,
  onClose,
  onSubmit,
}: OverrideDialogProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <OverrideDialogContent
      key={currentValue}
      title={title}
      fieldLabel={fieldLabel}
      currentValue={currentValue}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}

interface OverrideDialogContentProps {
  title: string
  fieldLabel: string
  currentValue: string
  onClose: () => void
  onSubmit: (payload: OverridePayload) => void
}

function OverrideDialogContent({
  title,
  fieldLabel,
  currentValue,
  onClose,
  onSubmit,
}: OverrideDialogContentProps) {
  const [newValue, setNewValue] = useState(currentValue)
  const [reasonCode, setReasonCode] = useState<FeedbackReasonCode>('wrong_field')
  const [comment, setComment] = useState('')
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!newValue.trim()) {
      setError('Please enter the corrected value.')
      return
    }
    if (!comment.trim()) {
      setError('Please provide a short reason so this correction is auditable.')
      return
    }
    onSubmit({
      newValue: newValue.trim(),
      reasonCode,
      comment: comment.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="override-dialog-title"
    >
      <div className="w-full max-w-md rounded-xl bg-[#222222] border border-[#3a3a3a] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="override-dialog-title" className="text-base font-semibold text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close override dialog"
            className="p-1.5 rounded-lg text-[#9ca3af] hover:bg-[#2a2a2a] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="override-new-value"
              className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1.5"
            >
              {fieldLabel}
            </label>
            <input
              ref={inputRef}
              id="override-new-value"
              type="text"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              className="w-full rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 py-2 text-sm text-white focus:border-[#e8822a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            />
          </div>

          <div>
            <label
              htmlFor="override-reason-code"
              className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1.5"
            >
              Reason category
            </label>
            <select
              id="override-reason-code"
              value={reasonCode}
              onChange={(e) => setReasonCode(e.target.value as FeedbackReasonCode)}
              className="w-full rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 py-2 text-sm text-white focus:border-[#e8822a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            >
              {REASON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="override-comment"
              className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1.5"
            >
              Audit note (required)
            </label>
            <textarea
              id="override-comment"
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Explain why you changed the AI suggestion..."
              className="w-full rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 py-2 text-sm text-white placeholder:text-[#666666] focus:border-[#e8822a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#f87171] font-medium">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-xs font-medium text-[#9ca3af] hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-[#e8822a] text-xs font-semibold text-[#1a1a1a] hover:bg-[#e8822a]/90 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            >
              Save Override
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
