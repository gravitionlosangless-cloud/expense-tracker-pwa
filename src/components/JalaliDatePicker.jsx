import { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  JALALI_MONTHS,
  JALALI_WEEKDAYS_SHORT,
  addDaysGregorian,
  formatJalaliPretty,
  formatJalaliStr,
  getJalaliMonthLength,
  getPersianWeekdayIndex,
  gregorianStrToJalaliStr,
  pad2,
  parseJalaliStr,
  toGregorian,
  todayGregorianStr,
  todayJalali
} from '../utils/jalali';
import { toFaDigits } from '../utils/persianNumbers';

export function JalaliDatePicker({ value, onChange, label, compact = false }) {
  const [open, setOpen] = useState(false);

  const initial = useMemo(() => {
    const parsed = parseJalaliStr(value);
    return parsed || todayJalali();
  }, [value]);

  const [viewYear, setViewYear] = useState(initial.jy);
  const [viewMonth, setViewMonth] = useState(initial.jm);

  const openPicker = () => {
    const parsed = parseJalaliStr(value) || todayJalali();
    setViewYear(parsed.jy);
    setViewMonth(parsed.jm);
    setOpen(true);
  };

  const monthDays = getJalaliMonthLength(viewYear, viewMonth);
  const firstG = toGregorian(viewYear, viewMonth, 1);
  const firstGStr = `${firstG.gy}-${pad2(firstG.gm)}-${pad2(firstG.gd)}`;
  const startOffset = getPersianWeekdayIndex(firstGStr); // 0=Sat

  const todayJ = todayJalali();
  const todayStr = formatJalaliStr(todayJ.jy, todayJ.jm, todayJ.jd);
  const yesterdayStr = gregorianStrToJalaliStr(addDaysGregorian(todayGregorianStr(), -1));

  const prevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectDay = (day) => {
    onChange(formatJalaliStr(viewYear, viewMonth, day));
    setOpen(false);
  };

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= monthDays; d++) cells.push(d);

  return (
    <div className="relative">
      {label && (
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={openPicker}
        className={`w-full flex items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-800/70 hover:border-emerald-400 dark:hover:border-emerald-500/60 transition-colors text-right ${
          compact ? 'px-3 py-2 text-xs' : 'px-3.5 py-2.5 text-sm'
        }`}
      >
        <span className="font-medium text-slate-800 dark:text-slate-100 tabular-nums">
          {value ? formatJalaliPretty(value, false) : 'انتخاب تاریخ'}
        </span>
        <Calendar className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-emerald-600 dark:text-emerald-400 shrink-0`} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm animate-fade-in"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xs rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-4 animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                انتخاب تاریخ شمسی
              </h4>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 rounded-2xl p-1.5 mb-3">
              <button
                type="button"
                onClick={nextMonth}
                className="p-1.5 rounded-xl hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                title="ماه بعد"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                {JALALI_MONTHS[viewMonth - 1]} {toFaDigits(viewYear)}
              </span>
              <button
                type="button"
                onClick={prevMonth}
                className="p-1.5 rounded-xl hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                title="ماه قبل"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
              {JALALI_WEEKDAYS_SHORT.map((wd) => (
                <span key={wd} className="text-[11px] font-semibold text-slate-400 py-1">
                  {wd}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, idx) => {
                if (day === null) return <span key={`e-${idx}`} />;
                const dateStr = formatJalaliStr(viewYear, viewMonth, day);
                const isSelected = value === dateStr;
                const isToday = dateStr === todayStr;
                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => selectDay(day)}
                    className={`h-9 rounded-xl text-xs font-semibold tabular-nums transition-all ${
                      isSelected
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                        : isToday
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/40'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {toFaDigits(day)}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onChange(todayStr);
                  setOpen(false);
                }}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors"
              >
                امروز
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(yesterdayStr);
                  setOpen(false);
                }}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                دیروز
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
