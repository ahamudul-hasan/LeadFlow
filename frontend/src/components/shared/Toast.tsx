import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'

export type ToastVariant = 'success' | 'info' | 'warning' | 'error'

export interface ToastProps {
  message: string
  variant?: ToastVariant
  onDismiss: () => void
}

const TOAST_STYLES: Record<ToastVariant, { classes: string; icon: typeof Info }> = {
  success: { classes: 'border-emerald-200 bg-emerald-50 text-emerald-900', icon: CheckCircle2 },
  info: { classes: 'border-indigo-200 bg-indigo-50 text-indigo-900', icon: Info },
  warning: { classes: 'border-amber-200 bg-amber-50 text-amber-900', icon: AlertTriangle },
  error: { classes: 'border-rose-200 bg-rose-50 text-rose-900', icon: AlertTriangle },
}

export function Toast({ message, variant = 'info', onDismiss }: ToastProps) {
  const cfg = TOAST_STYLES[variant]
  const Icon = cfg.icon

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-center gap-3 ${cfg.classes}`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="text-sm font-medium flex-1">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-1 rounded hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
