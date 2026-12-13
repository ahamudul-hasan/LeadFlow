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
      <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mr-1">
        Rate AI:
      </span>
      {FEEDBACK_BUTTONS.map((item) => {
        const Icon = item.icon
        const isSelected = selectedReason === item.reasonCode
        return (
          <button
            key={item.reasonCode}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSubmitFeedback(item.reasonCode)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a] ${
              isSelected
                ? 'bg-[#e8822a]/15 border-[#e8822a]/40 text-[#e8822a]'
                : 'bg-[#2a2a2a] border-[#3a3a3a] text-[#9ca3af] hover:text-white hover:border-[#4a4a4a]'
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
