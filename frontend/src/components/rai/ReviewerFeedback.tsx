import { Check, Flag, Languages, ShieldAlert } from 'lucide-react'
import type { FeedbackReasonCode } from '../../types/crm'

export interface ReviewerFeedbackProps {
  selectedReason?: FeedbackReasonCode | null
  onSubmitFeedback: (reasonCode: FeedbackReasonCode) => void
}

const FEEDBACK_BUTTONS: Array<{
  reasonCode: FeedbackReasonCode
  label: string
  icon: typeof Check
}> = [
  { reasonCode: 'correct', label: 'Correct', icon: Check },
  { reasonCode: 'wrong_field', label: 'Wrong field', icon: Flag },
  { reasonCode: 'wrong_language', label: 'Wrong language', icon: Languages },
  { reasonCode: 'unsafe', label: 'Unsafe', icon: ShieldAlert },
]

export function ReviewerFeedback({ selectedReason = null, onSubmitFeedback }: ReviewerFeedbackProps) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="AI output feedback">
      <span className="text-xs font-medium text-slate-500 mr-1">Rate AI output:</span>
      {FEEDBACK_BUTTONS.map((item) => {
        const Icon = item.icon
        const isSelected = selectedReason === item.reasonCode
        return (
          <button
            key={item.reasonCode}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSubmitFeedback(item.reasonCode)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ${
              isSelected
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}
