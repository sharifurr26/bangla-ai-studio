import { AlertTriangle } from 'lucide-react'

interface ConfirmModalProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'নিশ্চিত করুন',
  cancelLabel = 'বাতিল',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="studio-card w-full max-w-sm p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: danger ? 'var(--status-danger-bg)' : 'var(--status-warning-bg)',
              color: danger ? 'var(--status-danger)' : 'var(--status-warning)',
            }}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 id="confirm-modal-title" className="font-bold text-lg text-[var(--text-primary)]">
              {title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button type="button" onClick={onCancel} className="btn-secondary text-sm px-4">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl text-sm font-semibold text-white cursor-pointer"
            style={{ backgroundColor: danger ? '#b91c1c' : 'var(--brand-primary)' }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
