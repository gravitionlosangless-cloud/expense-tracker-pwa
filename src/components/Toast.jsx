import { memo } from 'react';
import { AlertCircle, CheckCircle2, Info, RotateCcw } from 'lucide-react';

export const Toast = memo(function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === 'error';
  const isInfo = toast.type === 'info';

  return (
    <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm animate-slide-up">
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3 rounded-[14px] shadow-2xl border backdrop-blur-xl text-xs sm:text-sm font-semibold ${
          isError
            ? 'bg-[#1a1110]/95 text-[#f5f5f4] border-[#ee6a3c]/45'
            : isInfo
            ? 'bg-[#121215]/95 text-[#f5f5f4] border-[#2d2d33]'
            : 'bg-[#f5f5f4]/95 text-[#0a0a0b] border-white/60 dark:bg-[#161619]/95 dark:text-[#f5f5f4] dark:border-white/15'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isError ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-[#ee6a3c]" />
          ) : isInfo ? (
            <Info className="w-4 h-4 shrink-0 text-[#6f9bea]" />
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
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-[9px] bg-[#ee6a3c]/20 hover:bg-[#ee6a3c]/30 text-[#ee6a3c] text-xs font-bold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            بازگردانی
          </button>
        )}
      </div>
    </div>
  );
});
