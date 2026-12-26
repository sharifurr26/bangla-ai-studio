import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'info'
  message: string
}

interface ToastProps {
  toast: ToastMessage | null
  onDismiss: () => void
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null

  const styles =
    toast.type === 'success'
      ? {
          bg: 'var(--status-success-bg)',
          color: 'var(--status-success)',
          Icon: CheckCircle2,
        }
      : toast.type === 'error'
        ? {
            bg: 'var(--status-danger-bg)',
            color: 'var(--status-danger)',
            Icon: AlertCircle,
          }
        : {
            bg: 'var(--status-info-bg)',
            color: 'var(--status-info)',
            Icon: Info,
          }

  const Icon = styles.Icon

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-50 animate-fade-in"
    >
      <div
        className="flex items-start gap-2.5 px-4 py-3 rounded-xl border border-[var(--border-subtle)] shadow-lg"
        style={{ backgroundColor: styles.bg, color: styles.color }}
      >
        <Icon className="w-5 h-5 shrink-0 mt-0.5" />
        <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="বন্ধ করুন"
          className="p-0.5 rounded-lg opacity-80 hover:opacity-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
