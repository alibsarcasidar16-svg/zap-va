import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/zap';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-xs flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'danger'
              ? AlertCircle
              : Info;
        const containerClass =
          toast.tone === 'success'
            ? 'border-emerald/40 bg-emerald-soft'
            : toast.tone === 'danger'
              ? 'border-danger/30 bg-danger-soft'
              : 'border-hairline bg-card';
        const iconColor =
          toast.tone === 'success'
            ? 'text-emerald-ink'
            : toast.tone === 'danger'
              ? 'text-danger'
              : 'text-muted';
        const titleColor =
          toast.tone === 'success'
            ? 'text-emerald-ink'
            : toast.tone === 'danger'
              ? 'text-danger'
              : 'text-ink';

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 shadow-md ${containerClass}`}
          >
            <Icon
              className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`}
              strokeWidth={1.75}
            />
            <div className="min-w-0 flex-1">
              <p className={`text-xs font-semibold ${titleColor}`}>{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] text-muted">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
