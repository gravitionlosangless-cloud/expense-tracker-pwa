import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CalendarClock,
  Flame,
  Plus,
  Settings2,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
  Zap
} from 'lucide-react';
import { formatJalaliPretty } from '../utils/jalali';
import {
  formatCompactToman,
  formatMoney,
  formatPercent,
  toFaDigits
} from '../utils/persianNumbers';
import { ChartsSection } from '../components/ChartsSection';
import { IconBadge } from '../components/IconBadge';
import { PeriodSelector } from '../components/PeriodSelector';
import { TransactionItem } from '../components/TransactionItem';

export function DashboardView({
  period,
  onPeriodChange,
  customStart,
  customEnd,
  onCustomStartChange,
  onCustomEndChange,
  periodLabel,
  stats,
  categoryBreakdown,
  trendData,
  recentTransactions,
  quickButtons,
  categories,
  onQuickAdd,
  onManageQuickButtons,
  onEditTx,
  onOpenAllTransactions,
  onOpenNewTx
}) {
  const {
    totalIncome,
    totalExpense,
    totalTransfer,
    balance,
    topExpense,
    avgDailyExpense,
    highestDay,
    expenseChangePercent
  } = stats;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Quick Add Strip */}
      <section className="glass-card rounded-3xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-500" />
            ثبت سریع روزانه
          </h2>
          <button
            type="button"
            onClick={onManageQuickButtons}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 px-2.5 py-1 rounded-xl transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5" />
            شخصی‌سازی
          </button>
        </div>

        <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
          {quickButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => onQuickAdd(btn)}
              className="shrink-0 min-w-[116px] flex flex-col items-start gap-2 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/70 hover:border-emerald-400 dark:hover:border-emerald-500/60 hover:-translate-y-0.5 active:scale-[0.97] transition-all text-right group"
            >
              <div className="w-full flex items-center justify-between gap-2">
                <IconBadge icon={btn.icon} color={btn.color} size="sm" />
                <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700/80 text-slate-500 dark:text-slate-300 group-hover:bg-emerald-500 group-hover:text-white flex items-center justify-center transition-colors">
                  <Plus className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="w-full">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                  {btn.title}
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {formatMoney(btn.amount)} <span className="text-[10px]">ت</span>
                </div>
              </div>
            </button>
          ))}

          <button
            type="button"
            onClick={onManageQuickButtons}
            className="shrink-0 min-w-[92px] flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span className="text-[11px] font-semibold">دکمه جدید</span>
          </button>
        </div>
      </section>

      {/* Period Filter */}
      <PeriodSelector
        period={period}
        onPeriodChange={onPeriodChange}
        customStart={customStart}
        customEnd={customEnd}
        onCustomStartChange={onCustomStartChange}
        onCustomEndChange={onCustomEndChange}
      />

      {/* KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Net Balance Hero Card */}
        <div className="col-span-2 lg:col-span-1 relative overflow-hidden rounded-3xl p-5 text-white bg-gradient-to-bl from-emerald-600 via-teal-600 to-cyan-700 shadow-xl shadow-emerald-900/20">
          <div className="absolute -left-6 -bottom-6 w-28 h-28 rounded-full bg-white/10 blur-xl" />
          <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-emerald-300/15 blur-xl" />
          <div className="relative z-10 flex flex-col justify-between h-full gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-50/90">تراز {periodLabel}</span>
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-xl xl:text-2xl font-extrabold tabular-nums" dir="ltr">
                {formatMoney(balance)}
              </div>
              <div className="text-[11px] text-emerald-50/85 mt-0.5">تومان (درآمد − هزینه)</div>
            </div>
          </div>
        </div>

        {/* Income */}
        <div className="glass-card rounded-3xl p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">کل درآمد</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums" dir="ltr">
              {formatMoney(totalIncome)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">تومان</div>
          </div>
        </div>

        {/* Expense */}
        <div className="glass-card rounded-3xl p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">کل هزینه</span>
            <div className="w-8 h-8 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-extrabold text-rose-600 dark:text-rose-400 tabular-nums" dir="ltr">
              {formatMoney(totalExpense)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">تومان</div>
          </div>
        </div>

        {/* Top Expense */}
        <div className="col-span-2 lg:col-span-1 glass-card rounded-3xl p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">بیشترین خرج {periodLabel}</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          {topExpense ? (
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {topExpense.name}
              </div>
              <div className="text-base font-extrabold text-amber-600 dark:text-amber-400 tabular-nums mt-0.5">
                {formatMoney(topExpense.amount, true)}
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400">هنوز هزینه‌ای ثبت نشده</div>
          )}
        </div>
      </section>

      {/* Smart Insights Card */}
      <section className="glass-card rounded-3xl p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-violet-500" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            تحلیل هوشمند {periodLabel}
          </h3>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              میانگین خرج روزانه
            </div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
              {formatMoney(avgDailyExpense, true)}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
              <CalendarClock className="w-3 h-3" />
              پرهزینه‌ترین روز
            </div>
            {highestDay ? (
              <div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {formatCompactToman(highestDay.amount)} تومان
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                  {formatJalaliPretty(highestDay.jalaliDate, false)}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400">—</div>
            )}
          </div>

          <div className="p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              مقایسه با دوره قبل
            </div>
            {expenseChangePercent === null ? (
              <div className="text-xs text-slate-400">داده دوره قبل کافی نیست</div>
            ) : (
              <div
                className={`inline-flex items-center gap-1 text-sm font-extrabold tabular-nums ${
                  expenseChangePercent > 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : expenseChangePercent < 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {expenseChangePercent > 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : expenseChangePercent < 0 ? (
                  <TrendingDown className="w-4 h-4" />
                ) : null}
                <span>
                  {expenseChangePercent === 0
                    ? 'بدون تغییر'
                    : `${formatPercent(expenseChangePercent)} ${
                        expenseChangePercent > 0 ? 'افزایش خرج' : 'کاهش خرج'
                      }`}
                </span>
              </div>
            )}
          </div>

          <div className="p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
              <ArrowLeftRight className="w-3 h-3 text-blue-500" />
              مجموع کارت‌به‌کارت
            </div>
            <div className="text-sm font-extrabold text-blue-600 dark:text-blue-400 tabular-nums">
              {formatMoney(totalTransfer, true)}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Charts */}
      <ChartsSection categoryBreakdown={categoryBreakdown} trendData={trendData} />

      {/* Recent Transactions */}
      <section className="glass-card rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            آخرین تراکنش‌ها
          </h3>
          <button
            type="button"
            onClick={onOpenAllTransactions}
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            مشاهده همه ({toFaDigits(stats.count)})
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="text-center py-8 space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              هنوز در این بازه تراکنشی ثبت نشده است.
            </p>
            <button
              type="button"
              onClick={onOpenNewTx}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-md shadow-emerald-600/25 hover:bg-emerald-500 transition-colors"
            >
              <Plus className="w-4 h-4" />
              ثبت اولین تراکنش
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {recentTransactions.map((tx) => (
              <TransactionItem
                key={tx.id}
                tx={tx}
                categories={categories}
                onEdit={onEditTx}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
