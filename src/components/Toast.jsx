import { memo } from 'react';
import { AlertCircle, CheckCircle2, Info, RotateCcw } from 'lucide-react';

export const Toast = memo(function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === 'error';
  const isInfo = toast.type === 'info';

  return (
    <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm animate-slide-up">
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3 rounded-[14px] shadow-2xl border text-xs sm:text-sm font-semibold ${
          isError
            ? 'bg-[#f5f5f4]/95 text-[#0a0a0b] border-black/15 dark:bg-[#18181b]/95 dark:text-[#f5f5f4] dark:border-white/15'
            : isInfo
            ? 'bg-[#f5f5f4]/95 text-[#0a0a0b] border-black/10 dark:bg-[#141417]/95 dark:text-[#f5f5f4] dark:border-white/10'
            : 'bg-[#f5f5f4]/95 text-[#0a0a0b] border-black/10 dark:bg-[#161619]/95 dark:text-[#f5f5f4] dark:border-white/12'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isError ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-current opacity-85" />
          ) : isInfo ? (
            <Info className="w-4 h-4 shrink-0 text-current opacity-85" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-current opacity-85" />
          )}
          <span className="truncate">{toast.message}</span>
        </div>
        {toast.onUndo && (
          <button
            type="button"
            onClick={() => {
              toast.onUndo();
              onDismiss();
            }}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-[9px] bg-black/[0.07] hover:bg-black/[0.12] dark:bg-white/[0.1] dark:hover:bg-white/[0.16] text-current text-xs font-bold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            بازگردانی
          </button>
        )}
      </div>
    </div>
  );
});
