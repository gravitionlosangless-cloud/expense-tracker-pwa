import { memo } from 'react';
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
import { formatMoney, formatPercent, toFaDigits } from '../utils/persianNumbers';
import { ChartsSection } from '../components/ChartsSection';
import { IconBadge } from '../components/IconBadge';
import { PeriodSelector } from '../components/PeriodSelector';
import { TransactionItem } from '../components/TransactionItem';

export const DashboardView = memo(function DashboardView({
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
  isDark,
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
    <div className="space-y-6">
      {/* Two-tone Adex-style Summary Heading */}
      <div className="flex flex-wrap items-end justify-between gap-2 pt-1 animate-rise">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug">
            <span className="text-[#7b7b84]">نمای کلی مالی.</span>{' '}
            <span className="text-[#0a0a0b] dark:text-[#f5f5f4]">بازه {periodLabel}</span>
          </h1>
          <p className="text-xs text-[#686870] dark:text-[#8e8e96] mt-1 tabular-nums">
            {toFaDigits(stats.count)} تراکنش ثبت‌شده با همگام‌سازی لحظه‌ای
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-[#7b7b84] px-3 py-1.5 rounded-full border border-black/10 dark:border-[#1d1d21] bg-white/60 dark:bg-[#0d0d0f]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#686870] dark:bg-[#97979f]" />
          ثبت دقیق به تومان
        </div>
      </div>

      {/* Quick Add Strip */}
      <section className="glass-card rounded-[18px] p-4 animate-rise delay-1">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs sm:text-[13px] font-bold text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-[#686870] dark:text-[#97979f]" />
            ثبت سریع <span className="text-[#7b7b84] font-medium">هزینه‌های روزمره</span>
          </h2>
          <button
            type="button"
            onClick={onManageQuickButtons}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#686870] dark:text-[#97979f] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4] hover:bg-black/5 dark:hover:bg-white/[0.06] px-2.5 py-1 rounded-[9px] border border-transparent hover:border-black/10 dark:hover:border-[#2d2d33] transition-all"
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
              className="shrink-0 min-w-[126px] flex flex-col items-start gap-2.5 p-3 rounded-[14px] border border-black/[0.08] dark:border-white/[0.075] bg-white/70 dark:bg-[#151518] hover:border-black/20 dark:hover:border-white/[0.14] hover:bg-white dark:hover:bg-[#1a1a1e] hover:-translate-y-0.5 active:scale-[0.97] transition-all text-right group"
            >
              <div className="w-full flex items-center justify-between gap-2">
                <IconBadge icon={btn.icon} color={btn.color} size="sm" />
                <span className="w-6 h-6 rounded-[8px] bg-black/[0.05] dark:bg-white/[0.06] text-[#686870] dark:text-[#97979f] group-hover:bg-[#0a0a0b] group-hover:text-[#f5f5f4] dark:group-hover:bg-[#f5f5f4] dark:group-hover:text-[#0a0a0b] flex items-center justify-center transition-colors">
                  <Plus className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="w-full">
                <div className="text-xs font-bold text-[#0a0a0b] dark:text-[#f5f5f4] truncate">
                  {btn.title}
                </div>
                <div className="text-[11px] font-semibold text-[#686870] dark:text-[#97979f] tabular-nums mt-0.5">
                  {formatMoney(btn.amount, true)}
                </div>
              </div>
            </button>
          ))}

          <button
            type="button"
            onClick={onManageQuickButtons}
            className="shrink-0 min-w-[96px] flex flex-col items-center justify-center gap-1.5 p-3 rounded-[14px] border border-dashed border-black/15 dark:border-[#2d2d33] text-[#686870] dark:text-[#7b7b84] hover:border-black/35 dark:hover:border-[#52525b] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="text-[11px] font-semibold">دکمه جدید</span>
          </button>
        </div>
      </section>

      {/* Period Filter */}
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

      {/* KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-1 animate-rise delay-2">
        {/* Net Balance Hero Card */}
        <div className="col-span-2 lg:col-span-1 hero-obsidian-card rounded-[18px] p-5 text-[#f5f5f4]">
          <div className="relative z-10 flex flex-col justify-between h-full gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#97979f]">تراز {periodLabel}</span>
              <div className="w-8 h-8 rounded-[10px] bg-white/[0.08] border border-white/[0.1] flex items-center justify-center text-[#f5f5f4]">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div
                className="text-2xl sm:text-xl xl:text-[26px] font-bold tracking-tight tabular-nums text-[#f5f5f4]"
                dir="ltr"
              >
                {formatMoney(balance)}
              </div>
              <div className="text-[11px] text-[#8e8e96] mt-1">تومان (درآمد − هزینه)</div>
            </div>
          </div>
        </div>

        {/* Income */}
        <div className="glass-card glass-card-hover rounded-[18px] p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#686870] dark:text-[#97979f]">کل درآمد</span>
            <div className="w-8 h-8 rounded-[10px] bg-black/[0.05] dark:bg-white/[0.07] border border-black/[0.06] dark:border-white/[0.08] text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div
              className="text-lg sm:text-xl font-bold tracking-tight text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums"
              dir="ltr"
            >
              {formatMoney(totalIncome)}
            </div>
            <div className="text-[11px] text-[#7b7b84] mt-1">تومان</div>
          </div>
        </div>

        {/* Expense */}
        <div className="glass-card glass-card-hover rounded-[18px] p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#686870] dark:text-[#97979f]">کل هزینه</span>
            <div className="w-8 h-8 rounded-[10px] bg-black/[0.05] dark:bg-white/[0.07] border border-black/[0.06] dark:border-white/[0.08] text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div
              className="text-lg sm:text-xl font-bold tracking-tight text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums"
              dir="ltr"
            >
              {formatMoney(totalExpense)}
            </div>
            <div className="text-[11px] text-[#7b7b84] mt-1">تومان</div>
          </div>
        </div>

        {/* Top Expense */}
        <div className="col-span-2 lg:col-span-1 glass-card glass-card-hover rounded-[18px] p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#686870] dark:text-[#97979f]">
              بیشترین خرج {periodLabel}
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-black/[0.05] dark:bg-white/[0.07] border border-black/[0.06] dark:border-white/[0.08] text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          {topExpense ? (
            <div>
              <div className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] truncate">
                {topExpense.name}
              </div>
              <div className="text-base font-bold text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums mt-0.5">
                {formatMoney(topExpense.amount, true)}
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#7b7b84]">هنوز هزینه‌ای ثبت نشده</div>
          )}
        </div>
      </section>

      {/* Smart Insights Card */}
      <section className="glass-card rounded-[18px] p-4 sm:p-5 animate-rise delay-3">
        <div className="flex items-center gap-2 mb-3.5">
          <Sparkles className="w-4 h-4 text-[#686870] dark:text-[#97979f]" />
          <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">
            تحلیل هوشمند <span className="text-[#7b7b84] font-medium text-xs">{periodLabel}</span>
          </h3>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.025] border border-black/[0.06] dark:border-white/[0.06] transition-colors hover:border-black/15 dark:hover:border-white/[0.13]">
            <div className="text-[11px] text-[#686870] dark:text-[#8e8e96] mb-1.5">
              میانگین خرج روزانه
            </div>
            <div className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums">
              {formatMoney(avgDailyExpense, true)}
            </div>
          </div>

          <div className="p-3.5 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.025] border border-black/[0.06] dark:border-white/[0.06] transition-colors hover:border-black/15 dark:hover:border-white/[0.13]">
            <div className="text-[11px] text-[#686870] dark:text-[#8e8e96] mb-1.5 flex items-center gap-1">
              <CalendarClock className="w-3 h-3 text-[#686870] dark:text-[#97979f]" />
              پرهزینه‌ترین روز
            </div>
            {highestDay ? (
              <div>
                <div className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums">
                  {formatMoney(highestDay.amount)}{' '}
                  <span className="text-[10px] font-medium text-[#7b7b84]">تومان</span>
                </div>
                <div className="text-[10px] text-[#7b7b84] mt-0.5 tabular-nums">
                  {formatJalaliPretty(highestDay.jalaliDate, false)}
                </div>
              </div>
            ) : (
              <div className="text-xs text-[#7b7b84]">—</div>
            )}
          </div>

          <div className="p-3.5 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.025] border border-black/[0.06] dark:border-white/[0.06] transition-colors hover:border-black/15 dark:hover:border-white/[0.13]">
            <div className="text-[11px] text-[#686870] dark:text-[#8e8e96] mb-1.5">
              مقایسه با دوره قبل
            </div>
            {expenseChangePercent === null ? (
              <div className="text-xs text-[#7b7b84]">داده دوره قبل کافی نیست</div>
            ) : (
              <div
                className={`inline-flex items-center gap-1 text-sm font-bold tabular-nums ${
                  expenseChangePercent > 0
                    ? 'text-[#0a0a0b] dark:text-[#f5f5f4]'
                    : expenseChangePercent < 0
                    ? 'text-[#686870] dark:text-[#97979f]'
                    : 'text-[#686870] dark:text-[#97979f]'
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

          <div className="p-3.5 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.025] border border-black/[0.06] dark:border-white/[0.06] transition-colors hover:border-black/15 dark:hover:border-white/[0.13]">
            <div className="text-[11px] text-[#686870] dark:text-[#8e8e96] mb-1.5 flex items-center gap-1">
              <ArrowLeftRight className="w-3 h-3 text-[#686870] dark:text-[#97979f]" />
              مجموع کارت‌به‌کارت
            </div>
            <div className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums">
              {formatMoney(totalTransfer, true)}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Charts */}
      <div className="animate-rise delay-4">
        <ChartsSection
          categoryBreakdown={categoryBreakdown}
          trendData={trendData}
          isDark={isDark}
        />
      </div>

      {/* Recent Transactions */}
      <section className="glass-card rounded-[18px] p-4 sm:p-5 animate-rise delay-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">
            آخرین تراکنش‌ها
          </h3>
          <button
            type="button"
            onClick={onOpenAllTransactions}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#686870] dark:text-[#97979f] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4] transition-colors tabular-nums"
          >
            مشاهده همه ({toFaDigits(stats.count)})
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="text-center py-8 space-y-3">
            <p className="text-sm text-[#7b7b84]">
              هنوز در این بازه تراکنشی ثبت نشده است.
            </p>
            <button
              type="button"
              onClick={onOpenNewTx}
              className="btn-primary-adex inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[11px] text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              ثبت اولین تراکنش
            </button>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.065]">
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
});
