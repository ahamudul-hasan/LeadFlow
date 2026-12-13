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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="override-dialog-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="override-dialog-title" className="text-base font-semibold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close override dialog"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="override-new-value" className="block text-xs font-medium text-slate-700 mb-1">
              {fieldLabel}
            </label>
            <input
              ref={inputRef}
              id="override-new-value"
              type="text"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            />
          </div>

          <div>
            <label htmlFor="override-reason-code" className="block text-xs font-medium text-slate-700 mb-1">
              Reason category
            </label>
            <select
              id="override-reason-code"
              value={reasonCode}
              onChange={(e) => setReasonCode(e.target.value as FeedbackReasonCode)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              {REASON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="override-comment" className="block text-xs font-medium text-slate-700 mb-1">
              Audit note (required)
            </label>
            <textarea
              id="override-comment"
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Explain why you changed the AI suggestion..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-700 font-medium">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              Save Override
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
