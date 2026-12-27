import { JalaliDatePicker } from './JalaliDatePicker';

const OPTIONS = [
  { id: 'daily', label: 'امروز' },
  { id: 'weekly', label: 'هفتگی' },
  { id: 'monthly', label: 'ماهانه' },
  { id: 'custom', label: 'دلخواه' }
];

export function PeriodSelector({
  period,
  onPeriodChange,
  customStart,
  customEnd,
  onCustomStartChange,
  onCustomEndChange
}) {
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-slate-200/65 dark:bg-slate-800/80 backdrop-blur">
        {OPTIONS.map((opt) => {
          const active = period === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onPeriodChange(opt.id)}
              className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                active
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {period === 'custom' && (
        <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl glass-card animate-fade-in">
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
}
