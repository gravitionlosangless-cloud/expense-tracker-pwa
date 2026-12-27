import { memo, useMemo, useState } from 'react';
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

export const JalaliDatePicker = memo(function JalaliDatePicker({ value, onChange, label, compact = false }) {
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
  const startOffset = getPersianWeekdayIndex(firstGStr);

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
        <label className="block text-xs font-medium text-[#686870] dark:text-[#97979f] mb-1.5">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={openPicker}
        className={`w-full flex items-center justify-between gap-2 rounded-[12px] border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] hover:border-black/25 dark:hover:border-[#3a3a42] transition-colors text-right ${
          compact ? 'px-3 py-2 text-xs' : 'px-3.5 py-2.5 text-sm'
        }`}
      >
        <span className="font-medium text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums">
          {value ? formatJalaliPretty(value, false) : 'انتخاب تاریخ'}
        </span>
        <Calendar className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-[#7b7b84] shrink-0`} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xs rounded-[20px] bg-white dark:bg-[#101012] border border-black/10 dark:border-white/[0.09] shadow-2xl p-4 animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">
                انتخاب تاریخ شمسی
              </h4>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-[9px] text-[#7b7b84] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4] hover:bg-black/5 dark:hover:bg-white/[0.06]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between bg-black/[0.04] dark:bg-[#121215] border border-black/[0.06] dark:border-[#1d1d21] rounded-[12px] p-1.5 mb-3">
              <button
                type="button"
                onClick={nextMonth}
                className="p-1.5 rounded-[8px] hover:bg-white dark:hover:bg-[#1a1a1e] text-[#3f3f46] dark:text-[#c9c9cd] transition-colors"
                title="ماه بعد"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums">
                {JALALI_MONTHS[viewMonth - 1]} {toFaDigits(viewYear)}
              </span>
              <button
                type="button"
                onClick={prevMonth}
                className="p-1.5 rounded-[8px] hover:bg-white dark:hover:bg-[#1a1a1e] text-[#3f3f46] dark:text-[#c9c9cd] transition-colors"
                title="ماه قبل"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
              {JALALI_WEEKDAYS_SHORT.map((wd) => (
                <span key={wd} className="text-[11px] font-semibold text-[#7b7b84] py-1">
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
                    className={`h-9 rounded-[9px] text-xs font-semibold tabular-nums transition-all ${
                      isSelected
                        ? 'bg-[#0a0a0b] text-[#f5f5f4] dark:bg-[#f5f5f4] dark:text-[#0a0a0b] shadow-sm'
                        : isToday
                        ? 'bg-black/[0.05] dark:bg-white/[0.08] text-[#0a0a0b] dark:text-[#f5f5f4] ring-1 ring-black/15 dark:ring-white/20'
                        : 'text-[#3f3f46] dark:text-[#c9c9cd] hover:bg-black/5 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    {toFaDigits(day)}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-black/[0.06] dark:border-[#1d1d21]">
              <button
                type="button"
                onClick={() => {
                  onChange(todayStr);
                  setOpen(false);
                }}
                className="flex-1 py-2 rounded-[10px] text-xs font-semibold bg-black/[0.05] dark:bg-white/[0.08] text-[#0a0a0b] dark:text-[#f5f5f4] hover:bg-black/[0.09] dark:hover:bg-white/[0.12] transition-colors"
              >
                امروز
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(yesterdayStr);
                  setOpen(false);
                }}
                className="flex-1 py-2 rounded-[10px] text-xs font-semibold bg-black/[0.04] dark:bg-[#1a1a1e] text-[#3f3f46] dark:text-[#c9c9cd] hover:bg-black/[0.08] dark:hover:bg-[#222227] transition-colors"
              >
                دیروز
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
