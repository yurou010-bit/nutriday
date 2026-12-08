import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useNutri } from '../context/NutriContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useNutri();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-[70] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none no-print"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          ) : toast.type === 'info' ? (
            <Info className="w-4 h-4 text-[#6FA3C7] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#5F876B] dark:text-[#9FC2A9] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] shadow-lg"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {icon}
              <span className="leading-snug break-words">{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="關閉提示"
              className="p-1 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
