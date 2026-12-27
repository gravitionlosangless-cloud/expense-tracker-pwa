import { memo } from 'react';
import { JalaliDatePicker } from './JalaliDatePicker';

const OPTIONS = [
  { id: 'daily', label: 'امروز' },
  { id: 'weekly', label: 'هفتگی' },
  { id: 'monthly', label: 'ماهانه' },
  { id: 'custom', label: 'دلخواه' }
];

export const PeriodSelector = memo(function PeriodSelector({
  period,
  onPeriodChange,
  customStart,
  customEnd,
  onCustomStartChange,
  onCustomEndChange
}) {
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-4 gap-1 p-1 rounded-[13px] bg-black/[0.045] dark:bg-[#0d0d0f] border border-black/[0.08] dark:border-[#1d1d21]">
        {OPTIONS.map((opt) => {
          const active = period === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onPeriodChange(opt.id)}
              className={`py-2 px-2 rounded-[9px] text-xs sm:text-[13px] font-semibold transition-all duration-200 ${
                active
                  ? 'bg-white dark:bg-[#1a1a1f] text-[#0a0a0b] dark:text-[#f5f5f4] shadow-sm border border-black/[0.06] dark:border-white/[0.09]'
                  : 'text-[#686870] dark:text-[#8e8e96] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4] border border-transparent'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {period === 'custom' && (
        <div className="grid grid-cols-2 gap-2.5 p-3 rounded-[16px] glass-card animate-fade-in">
          <JalaliDatePicker
            compact
            label="از تاریخ"
            value={customStart}
            onChange={onCustomStartChange}
          />
          <JalaliDatePicker
            compact
            label="تا تاریخ"
            value={customEnd}
            onChange={onCustomEndChange}
          />
        </div>
      )}
    </div>
  );
});
