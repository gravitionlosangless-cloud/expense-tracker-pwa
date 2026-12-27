import { memo, useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  Download,
  FileSpreadsheet,
  Store,
  Users
} from 'lucide-react';
import { TRANSACTION_TYPES } from '../data/defaults';
import { exportToCSV, exportToExcel } from '../services/exportService';
import { JALALI_WEEKDAYS, getPersianWeekdayIndex } from '../utils/jalali';
import { formatMoney, formatPercent, toFaDigits } from '../utils/persianNumbers';
import { PeriodSelector } from '../components/PeriodSelector';

function WeekdayTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#121215]/95 text-[#f5f5f4] px-3.5 py-2.5 text-xs shadow-2xl border border-[#2d2d33]">
      <div className="font-bold text-[#c9c9cd]">{label}</div>
      <div className="tabular-nums mt-1 font-bold text-[#ee6a3c]">
        {formatMoney(payload[0].value, true)}
      </div>
    </div>
  );
}

export const ReportsView = memo(function ReportsView({
  periodTransactions,
  allTransactions,
  categoryBreakdown,
  period,
  onPeriodChange,
  customStart,
  customEnd,
  onCustomStartChange,
  onCustomEndChange,
  periodLabel,
  isDark = true,
  onNotify
}) {
  const topTargets = useMemo(() => {
    const map = {};
    for (const tx of periodTransactions) {
      if (tx.type === TRANSACTION_TYPES.INCOME) continue;
      const key = (tx.target || '').trim();
      if (!key) continue;
      if (!map[key]) {
        map[key] = { name: key, amount: 0, count: 0, hasTransfer: false };
      }
      map[key].amount += Number(tx.amount) || 0;
      map[key].count += 1;
      if (tx.type === TRANSACTION_TYPES.TRANSFER) map[key].hasTransfer = true;
    }
    return Object.values(map).sort((a, b) => b.amount - a.amount).slice(0, 8);
  }, [periodTransactions]);

  const weekdayData = useMemo(() => {
    const totals = [0, 0, 0, 0, 0, 0, 0];
    for (const tx of periodTransactions) {
      if (tx.type !== TRANSACTION_TYPES.EXPENSE) continue;
      const idx = getPersianWeekdayIndex(tx.gregorianDate);
      totals[idx] += Number(tx.amount) || 0;
    }
    return JALALI_WEEKDAYS.map((name, i) => ({ name, amount: totals[i] }));
  }, [periodTransactions]);

  const accountSummary = useMemo(() => {
    const map = {};
    for (const tx of periodTransactions) {
      const acc = tx.account || 'نامشخص';
      if (!map[acc]) map[acc] = { name: acc, income: 0, expense: 0, transfer: 0 };
      const val = Number(tx.amount) || 0;
      if (tx.type === TRANSACTION_TYPES.INCOME) map[acc].income += val;
      else if (tx.type === TRANSACTION_TYPES.TRANSFER) map[acc].transfer += val;
      else map[acc].expense += val;
    }
    return Object.values(map).sort((a, b) => b.expense - a.expense);
  }, [periodTransactions]);

  const maxTargetAmount = topTargets[0]?.amount || 1;
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(10,10,11,0.07)';
  const tickColor = isDark ? '#7b7b84' : '#686870';
  const cursorFill = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(10,10,11,0.04)';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 animate-rise">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            <span className="text-[#7b7b84]">گزارش‌ها و</span>{' '}
            <span className="text-[#0a0a0b] dark:text-[#f5f5f4]">تحلیل مالی</span>
          </h2>
          <p className="text-xs text-[#686870] dark:text-[#8e8e96] mt-1">
            بررسی عمیق هزینه‌ها در بازه {periodLabel}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportToCSV(periodTransactions);
              onNotify?.('خروجی CSV این بازه دانلود شد');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-xs font-semibold bg-white/80 dark:bg-[#0d0d0f] border border-black/10 dark:border-[#2d2d33] text-[#3f3f46] dark:text-[#c9c9cd] hover:border-black/25 dark:hover:border-[#3a3a42] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            CSV بازه
          </button>
          <button
            type="button"
            onClick={() => {
              exportToExcel(allTransactions);
              onNotify?.('فایل اکسل کامل دانلود شد');
            }}
            className="btn-primary-adex inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs font-bold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            اکسل کامل
          </button>
        </div>
      </div>

      <div className="animate-rise delay-1">
        <PeriodSelector
          period={period}
          onPeriodChange={onPeriodChange}
          customStart={customStart}
          customEnd={customEnd}
          onCustomStartChange={onCustomStartChange}
          onCustomEndChange={onCustomEndChange}
        />
      </div>

      {/* Weekday Spending */}
      <section className="glass-card glass-card-hover rounded-[18px] p-4 sm:p-5 animate-rise delay-2">
        <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] mb-4">
          الگوی خرج‌کرد <span className="text-[#7b7b84] font-medium text-xs">در روزهای هفته</span>
        </h3>
        <div className="w-full h-60" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekdayData} margin={{ top: 6, right: 8, left: 10, bottom: 2 }}>
              <defs>
                <linearGradient id="weekdayBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff8a52" />
                  <stop offset="100%" stopColor="#cf4a20" />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                width={100}
                tickFormatter={(v) => formatMoney(v)}
                tick={{ fill: tickColor, fontSize: 10, fontFamily: 'Vazirmatn' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<WeekdayTooltip />} cursor={{ fill: cursorFill }} />
              <Bar
                dataKey="amount"
                fill="url(#weekdayBarGrad)"
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
                isAnimationActive
                animationDuration={650}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-rise delay-3">
        {/* Category Breakdown Progress Bars */}
        <section className="glass-card glass-card-hover rounded-[18px] p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] mb-4">
            رتبه‌بندی دسته‌بندی هزینه‌ها
          </h3>
          {categoryBreakdown.length === 0 ? (
            <p className="text-xs text-[#7b7b84] text-center py-8">
              در این بازه هزینه‌ای ثبت نشده است.
            </p>
          ) : (
            <div className="space-y-3.5">
              {categoryBreakdown.map((item) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center gap-2 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="tabular-nums text-[#0a0a0b] dark:text-[#f5f5f4] font-bold shrink-0">
                      {formatMoney(item.value, true)}{' '}
                      <span className="text-[11px] font-medium text-[#7b7b84]">
                        ({formatPercent(item.percent)})
                      </span>
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(3, item.percent)}%`,
                        backgroundColor: item.color
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Top Merchants & Recipients */}
        <section className="glass-card glass-card-hover rounded-[18px] p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] mb-4 flex items-center gap-2">
            <Store className="w-4 h-4 text-[#ee6a3c]" />
            بیشترین فروشگاه‌ها و گیرنده‌های کارت‌به‌کارت
          </h3>
          {topTargets.length === 0 ? (
            <p className="text-xs text-[#7b7b84] text-center py-8">
              هنوز نام فروشگاه یا گیرنده‌ای در این بازه ثبت نشده است.
            </p>
          ) : (
            <div className="space-y-3">
              {topTargets.map((item, idx) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-[6px] bg-black/[0.05] dark:bg-[#1a1a1e] border border-black/[0.07] dark:border-[#2d2d33] text-[10px] font-bold text-[#7b7b84] flex items-center justify-center shrink-0 tabular-nums">
                        {toFaDigits(idx + 1)}
                      </span>
                      <span className="font-semibold text-[#0a0a0b] dark:text-[#f5f5f4] truncate">
                        {item.name}
                      </span>
                      {item.hasTransfer && (
                        <Users className="w-3 h-3 text-[#6f9bea] shrink-0" title="شامل کارت‌به‌کارت" />
                      )}
                      <span className="text-[10px] text-[#7b7b84] shrink-0 tabular-nums">
                        {toFaDigits(item.count)} بار
                      </span>
                    </div>
                    <span className="font-bold text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums shrink-0">
                      {formatMoney(item.amount, true)}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.hasTransfer ? 'bg-[#6f9bea]' : 'bg-[#ee6a3c]'}`}
                      style={{ width: `${Math.max(4, (item.amount / maxTargetAmount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Account / Card Breakdown */}
      <section className="glass-card rounded-[18px] p-4 sm:p-5 animate-rise delay-4">
        <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] mb-3.5">
          گردش حساب‌ها و کارت‌های بانکی
        </h3>
        {accountSummary.length === 0 ? (
          <p className="text-xs text-[#7b7b84] text-center py-6">داده‌ای موجود نیست.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {accountSummary.map((acc) => (
              <div
                key={acc.name}
                className="p-4 rounded-[14px] bg-black/[0.03] dark:bg-white/[0.03] backdrop-blur-sm border border-black/[0.07] dark:border-white/[0.07] hover:border-black/15 dark:hover:border-white/[0.14] transition-colors space-y-2.5"
              >
                <div className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">{acc.name}</div>
                <div className="flex justify-between text-xs border-t border-black/[0.06] dark:border-white/[0.06] pt-2">
                  <span className="text-[#7b7b84]">درآمد</span>
                  <span className="font-bold text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums">
                    +{formatMoney(acc.income, true)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#7b7b84]">هزینه</span>
                  <span className="font-bold text-[#e05a2d] dark:text-[#ee6a3c] tabular-nums">
                    −{formatMoney(acc.expense, true)}
                  </span>
                </div>
                {acc.transfer > 0 && (
                  <div className="flex justify-between text-xs">
                    <span className="text-[#7b7b84]">کارت‌به‌کارت</span>
                    <span className="font-bold text-[#4a7cd6] dark:text-[#6f9bea] tabular-nums">
                      {formatMoney(acc.transfer, true)}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
});
