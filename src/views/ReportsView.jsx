import { useMemo } from 'react';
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
import {
  formatCompactToman,
  formatMoney,
  formatPercent,
  toFaDigits
} from '../utils/persianNumbers';
import { PeriodSelector } from '../components/PeriodSelector';

function WeekdayTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl bg-slate-900/95 text-white px-3 py-2 text-xs shadow-xl border border-slate-700">
      <div className="font-bold">{label}</div>
      <div className="tabular-nums mt-0.5 text-emerald-300">
        {formatMoney(payload[0].value, true)}
      </div>
    </div>
  );
}

export function ReportsView({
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

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            گزارش‌ها و تحلیل مالی
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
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
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50"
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
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            اکسل کامل
          </button>
        </div>
      </div>

      <PeriodSelector
        period={period}
        onPeriodChange={onPeriodChange}
        customStart={customStart}
        customEnd={customEnd}
        onCustomStartChange={onCustomStartChange}
        onCustomEndChange={onCustomEndChange}
      />

      {/* Weekday Spending */}
      <section className="glass-card rounded-3xl p-4 sm:p-5">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">
          الگوی خرج‌کرد در روزهای هفته
        </h3>
        <div className="w-full h-56" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekdayData} margin={{ top: 6, right: 8, left: -12, bottom: 2 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'Vazirmatn' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatCompactToman}
                tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'Vazirmatn' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<WeekdayTooltip />} cursor={{ fill: 'rgba(16,185,129,0.08)' }} />
              <Bar dataKey="amount" fill="#10b981" radius={[8, 8, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Category Breakdown Progress Bars */}
        <section className="glass-card rounded-3xl p-4 sm:p-5">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">
            رتبه‌بندی دسته‌بندی هزینه‌ها
          </h3>
          {categoryBreakdown.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">
              در این بازه هزینه‌ای ثبت نشده است.
            </p>
          ) : (
            <div className="space-y-3.5">
              {categoryBreakdown.map((item) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="tabular-nums text-slate-600 dark:text-slate-300 font-bold">
                      {formatMoney(item.value, true)}{' '}
                      <span className="text-[11px] font-medium text-slate-400">
                        ({formatPercent(item.percent)})
                      </span>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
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
        <section className="glass-card rounded-3xl p-4 sm:p-5">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Store className="w-4 h-4 text-blue-500" />
            بیشترین فروشگاه‌ها و گیرنده‌های کارت‌به‌کارت
          </h3>
          {topTargets.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">
              هنوز نام فروشگاه یا گیرنده‌ای در این بازه ثبت نشده است.
            </p>
          ) : (
            <div className="space-y-3">
              {topTargets.map((item, idx) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 flex items-center justify-center shrink-0 tabular-nums">
                        {toFaDigits(idx + 1)}
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {item.name}
                      </span>
                      {item.hasTransfer && (
                        <Users className="w-3 h-3 text-blue-500 shrink-0" title="شامل کارت‌به‌کارت" />
                      )}
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {toFaDigits(item.count)} بار
                      </span>
                    </div>
                    <span className="font-bold text-slate-800 dark:text-slate-100 tabular-nums shrink-0">
                      {formatMoney(item.amount, true)}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.hasTransfer ? 'bg-blue-500' : 'bg-amber-500'}`}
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
      <section className="glass-card rounded-3xl p-4 sm:p-5">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">
          گردش حساب‌ها و کارت‌های بانکی
        </h3>
        {accountSummary.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">داده‌ای موجود نیست.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {accountSummary.map((acc) => (
              <div
                key={acc.name}
                className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-2"
              >
                <div className="text-sm font-bold text-slate-900 dark:text-white">{acc.name}</div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">درآمد</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    +{formatMoney(acc.income)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">هزینه</span>
                  <span className="font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                    −{formatMoney(acc.expense)}
                  </span>
                </div>
                {acc.transfer > 0 && (
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">کارت‌به‌کارت</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                      {formatMoney(acc.transfer)}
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
}
