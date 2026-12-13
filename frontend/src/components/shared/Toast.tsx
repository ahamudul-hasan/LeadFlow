import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'

export type ToastVariant = 'success' | 'info' | 'warning' | 'error'

export interface ToastProps {
  message: string
  variant?: ToastVariant
  onDismiss: () => void
}

const TOAST_STYLES: Record<ToastVariant, { classes: string; icon: typeof Info }> = {
  success: { classes: 'border-[#4ade80]/30 bg-[#222222] text-[#4ade80]', icon: CheckCircle2 },
  info: { classes: 'border-[#e8822a]/30 bg-[#222222] text-[#e8822a]', icon: Info },
  warning: { classes: 'border-[#fbbf24]/30 bg-[#222222] text-[#fbbf24]', icon: AlertTriangle },
  error: { classes: 'border-[#f87171]/30 bg-[#222222] text-[#f87171]', icon: AlertTriangle },
}

export function Toast({ message, variant = 'info', onDismiss }: ToastProps) {
  const cfg = TOAST_STYLES[variant]
  const Icon = cfg.icon

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border px-4 py-3 flex items-center gap-3 ${cfg.classes}`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="text-xs font-medium text-white flex-1">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-1 rounded text-[#9ca3af] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
