import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  BarChart3,
  CalendarClock,
  Flame,
  LayoutGrid,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon
} from 'lucide-react';
import { formatJalaliPretty } from '../utils/jalali';
import { formatMoney, formatPercent, toFaDigits } from '../utils/persianNumbers';

function CustomPieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl bg-[#121215]/95 text-[#f5f5f4] px-3.5 py-2.5 text-xs shadow-2xl border border-[#2d2d33] backdrop-blur-md">
      <div className="font-bold flex items-center gap-2">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
        {item.name}
      </div>
      <div className="mt-1.5 tabular-nums font-bold text-[#f5f5f4]">
        {formatMoney(item.value, true)}
      </div>
      <div className="text-[#97979f] text-[11px] tabular-nums mt-0.5">
        {formatPercent(item.percent)} از کل هزینه‌ها
      </div>
    </div>
  );
}

function CustomTrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#121215]/95 text-[#f5f5f4] px-3.5 py-2.5 text-xs shadow-2xl border border-[#2d2d33] backdrop-blur-md space-y-1.5">
      <div className="font-bold text-[#c9c9cd] border-b border-white/10 pb-1 tabular-nums">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-1.5 text-[#97979f]">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-bold tabular-nums text-[#f5f5f4]">
            {formatMoney(entry.value, true)}
          </span>
        </div>
      ))}
    </div>
  );
}

function BrickMeter({ trendData, highestDay, isDark }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const windowData = (trendData || []).slice(-42);

  if (windowData.length === 0) {
    return (
      <section className="glass-card rounded-[18px] p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-3">
          <LayoutGrid className="w-4 h-4 text-[#ee6a3c]" />
          <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">
            تحلیل آجری <span className="text-[#7b7b84] font-medium text-xs">الگوی هزینه‌ها</span>
          </h3>
        </div>
        <div className="text-xs text-[#7b7b84] py-6 text-center">
          داده‌ای برای ساخت نقشه آجری وجود ندارد
        </div>
      </section>
    );
  }

  const values = windowData.map((d) => Number(d.expense) || 0);
  const ascendingIndices = values
    .map((v, i) => (v > 0 ? i : -1))
    .filter((i) => i >= 0)
    .sort((a, b) => values[a] - values[b]);
  const descendingIndices = [...ascendingIndices].reverse();
  const hotCount = ascendingIndices.length
    ? Math.max(1, Math.round(ascendingIndices.length * 0.18))
    : 0;
  const lowCount =
    ascendingIndices.length > 2
      ? Math.max(1, Math.round(ascendingIndices.length * 0.28))
      : ascendingIndices.length > 1
        ? 1
        : 0;
  const hotSet = new Set(descendingIndices.slice(0, hotCount));
  const lowSet = new Set(ascendingIndices.slice(0, lowCount));
  lowSet.forEach((idx) => {
    if (hotSet.has(idx)) lowSet.delete(idx);
  });

  const colors = isDark
    ? { normal: '#f5f5f4', low: '#55555d', hot: '#ee6a3c' }
    : { normal: '#18181b', low: '#c7c7cc', hot: '#ee6a3c' };

  const activeDay = activeIndex !== null ? windowData[activeIndex] : null;
  const activeValue = activeDay ? Number(activeDay.expense) || 0 : 0;

  const activeDays = ascendingIndices.length;
  const totalExpense = values.reduce((sum, v) => sum + v, 0);
  const avgPerActive = activeDays ? Math.round(totalExpense / activeDays) : 0;

  let peak = highestDay;
  if (!peak) {
    const maxIdx = values.reduce((best, v, idx) => (v > values[best] ? idx : best), 0);
    if (values[maxIdx] > 0) {
      peak = { amount: values[maxIdx], label: windowData[maxIdx].label };
    }
  }
  const peakDate = peak?.jalaliDate
    ? formatJalaliPretty(peak.jalaliDate, false)
    : peak?.label || '';

  const legend = [
    { label: 'عادی', color: colors.normal },
    { label: 'کم‌هزینه', color: colors.low },
    { label: 'پرخرج', color: colors.hot }
  ];

  return (
    <section className="glass-card glass-card-hover rounded-[18px] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center gap-2">
          <LayoutGrid className="w-4 h-4 text-[#ee6a3c]" />
          تحلیل آجری{' '}
          <span className="text-[#7b7b84] font-medium text-xs">
            نقشه روزهای خرج (تا {toFaDigits(windowData.length)} روز)
          </span>
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-[10px] text-[#686870] dark:text-[#97979f]">
          {legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-[3px]"
                style={{
                  backgroundColor: item.color,
                  boxShadow: isDark ? 'none' : 'inset 0 0 0 1px rgba(0,0,0,0.12)'
                }}
              />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] gap-4 lg:gap-5 items-start">
        <div>
          <div
            dir="ltr"
            className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-[5px] p-3 rounded-[14px] border border-black/[0.07] dark:border-white/[0.07] bg-black/[0.03] dark:bg-black/25 w-full max-w-[360px]"
          >
            {windowData.map((day, idx) => {
              const value = values[idx];
              const level =
                value <= 0 ? 'low' : hotSet.has(idx) ? 'hot' : lowSet.has(idx) ? 'low' : 'normal';
              return (
                <button
                  key={`${day.label}-${idx}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(idx)}
                  onBlur={() => setActiveIndex(null)}
                  className="aspect-square w-full rounded-[4px] transition-transform duration-150 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ee6a3c]"
                  style={{
                    backgroundColor: colors[level],
                    opacity: value <= 0 ? 0.55 : 1,
                    boxShadow: isDark
                      ? 'inset 0 1px 0 rgba(255,255,255,0.16)'
                      : 'inset 0 1px 0 rgba(255,255,255,0.18)'
                  }}
                  title={`${day.label}: ${formatMoney(value, true)}`}
                  aria-label={`${day.label}: ${formatMoney(value, true)}`}
                />
              );
            })}
          </div>

          <div className="mt-3 min-h-10 flex items-center justify-between gap-3 rounded-[11px] border border-black/[0.07] dark:border-white/[0.07] bg-black/[0.02] dark:bg-white/[0.025] px-3 py-2 text-[11px]">
            {activeDay ? (
              <>
                <span className="text-[#686870] dark:text-[#97979f] truncate tabular-nums">
                  {activeDay.label}
                </span>
                <span className="font-bold text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums shrink-0">
                  {formatMoney(activeValue)}{' '}
                  <span className="text-[10px] font-medium text-[#7b7b84]">تومان</span>
                </span>
              </>
            ) : (
              <span className="text-[#7b7b84]">
                هر آجر یک روز است؛ برای دیدن مبلغ کامل روی آن بایست
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-[14px] bg-black/[0.03] dark:bg-white/[0.03] border border-black/[0.07] dark:border-white/[0.07]">
            <div className="text-[11px] text-[#686870] dark:text-[#97979f] mb-1.5 flex items-center gap-1">
              <Flame className="w-3 h-3 text-[#ee6a3c]" />
              پرهزینه‌ترین روز
            </div>
            {peak ? (
              <>
                <div className="text-sm font-bold text-[#e05a2d] dark:text-[#ee6a3c] tabular-nums">
                  {formatMoney(peak.amount)}{' '}
                  <span className="text-[10px] font-medium text-[#7b7b84]">تومان</span>
                </div>
                {peakDate && (
                  <div className="text-[10px] text-[#7b7b84] mt-1 tabular-nums">{peakDate}</div>
                )}
              </>
            ) : (
              <div className="text-xs text-[#7b7b84]">—</div>
            )}
          </div>

          <div className="p-3.5 rounded-[14px] bg-black/[0.03] dark:bg-white/[0.03] border border-black/[0.07] dark:border-white/[0.07]">
            <div className="text-[11px] text-[#686870] dark:text-[#97979f] mb-1.5 flex items-center gap-1">
              <CalendarClock className="w-3 h-3 text-[#97979f]" />
              روزهای دارای هزینه
            </div>
            <div className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums">
              {toFaDigits(activeDays)}{' '}
              <span className="text-[10px] font-medium text-[#7b7b84]">روز</span>
            </div>
            <div className="text-[10px] text-[#7b7b84] mt-1 tabular-nums">
              از {toFaDigits(windowData.length)} روز نمایش‌داده‌شده
            </div>
          </div>

          <div className="p-3.5 rounded-[14px] bg-black/[0.03] dark:bg-white/[0.03] border border-black/[0.07] dark:border-white/[0.07]">
            <div className="text-[11px] text-[#686870] dark:text-[#97979f] mb-1.5">
              میانگین روزهای فعال
            </div>
            <div className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums">
              {formatMoney(avgPerActive)}{' '}
              <span className="text-[10px] font-medium text-[#7b7b84]">تومان</span>
            </div>
            <div className="text-[10px] text-[#7b7b84] mt-1 tabular-nums">
              مجموع: {formatMoney(totalExpense)}{' '}
              <span className="font-medium">تومان</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ChartsSection({ categoryBreakdown, trendData, isDark = true, highestDay = null }) {
  const [trendMode, setTrendMode] = useState('area'); // 'bar' | 'area'

  const incomeColor = isDark ? '#f5f5f4' : '#0a0a0b';
  const expenseColor = '#ee6a3c';
  const gridColor = isDark ? 'rgba(255,255,255,0.055)' : 'rgba(10,10,11,0.07)';
  const tickColor = isDark ? '#7b7b84' : '#686870';
  const cursorFill = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(10,10,11,0.04)';
  const axisTick = { fill: tickColor, fontSize: 10, fontFamily: 'Vazirmatn' };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Category Donut Chart */}
        <div className="lg:col-span-2 glass-card glass-card-hover rounded-[18px] p-4 sm:p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-[#ee6a3c]" />
              سهم هزینه‌ها{' '}
              <span className="text-[#7b7b84] font-medium text-xs">به تفکیک دسته</span>
            </h3>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="flex-1 flex items-center justify-center min-h-[220px] text-xs text-[#7b7b84]">
              در این بازه هزینه‌ای ثبت نشده است
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 flex-1">
              <div className="w-full h-48" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={54}
                      outerRadius={80}
                      paddingAngle={2.5}
                      strokeWidth={0}
                      isAnimationActive
                      animationDuration={650}
                      animationEasing="ease-out"
                    >
                      {categoryBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="w-full space-y-2.5 max-h-44 overflow-y-auto pl-1">
                {categoryBreakdown.slice(0, 6).map((item) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-[#3f3f46] dark:text-[#c9c9cd] truncate">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="text-[11px] text-[#7b7b84]">
                          {formatPercent(item.percent)}
                        </span>
                        <span className="font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">
                          {formatMoney(item.value)}{' '}
                          <span className="text-[10px] font-medium text-[#7b7b84]">تومان</span>
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-[3px] rounded-full bg-black/5 dark:bg-white/[0.06] overflow-hidden">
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
            </div>
          )}
        </div>

        {/* Trend Chart */}
        <div className="lg:col-span-3 glass-card glass-card-hover rounded-[18px] p-4 sm:p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4 gap-2">
            <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">
              روند مالی{' '}
              <span className="text-[#7b7b84] font-medium text-xs">درآمد و هزینه</span>
            </h3>
            <div className="flex items-center gap-1 p-1 rounded-[11px] bg-black/5 dark:bg-[#121215]/70 border border-black/10 dark:border-[#1d1d21]">
              <button
                type="button"
                onClick={() => setTrendMode('bar')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold transition-all ${
                  trendMode === 'bar'
                    ? 'bg-white dark:bg-[#222227] text-[#0a0a0b] dark:text-[#f5f5f4] shadow-sm'
                    : 'text-[#686870] dark:text-[#7b7b84] hover:text-[#0a0a0b] dark:hover:text-[#c9c9cd]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                میله‌ای
              </button>
              <button
                type="button"
                onClick={() => setTrendMode('area')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold transition-all ${
                  trendMode === 'area'
                    ? 'bg-white dark:bg-[#222227] text-[#0a0a0b] dark:text-[#f5f5f4] shadow-sm'
                    : 'text-[#686870] dark:text-[#7b7b84] hover:text-[#0a0a0b] dark:hover:text-[#c9c9cd]'
                }`}
              >
                <LineChartIcon className="w-3.5 h-3.5" />
                خطی
              </button>
            </div>
          </div>

          {trendData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center min-h-[240px] text-xs text-[#7b7b84]">
              داده‌ای برای نمایش نمودار وجود ندارد
            </div>
          ) : (
            <div className="w-full h-64 sm:h-72 chart-ribbed" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                {trendMode === 'bar' ? (
                  <BarChart data={trendData} margin={{ top: 8, right: 8, left: 8, bottom: 4 }}>
                    <defs>
                      <linearGradient id="barExpenseGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ff8a52" />
                        <stop offset="100%" stopColor="#cf4a20" />
                      </linearGradient>
                      <linearGradient id="barIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={isDark ? '#fbfbfc' : '#27272a'} />
                        <stop offset="100%" stopColor={isDark ? '#b4b4bb' : '#52525b'} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={18}
                    />
                    <YAxis
                      width={100}
                      tickFormatter={(v) => formatMoney(v)}
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<CustomTrendTooltip />} cursor={{ fill: cursorFill }} />
                    <Bar
                      dataKey="expense"
                      name="هزینه"
                      fill="url(#barExpenseGrad)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={18}
                      isAnimationActive
                      animationDuration={650}
                    />
                    <Bar
                      dataKey="income"
                      name="درآمد"
                      fill="url(#barIncomeGrad)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={18}
                      isAnimationActive
                      animationDuration={750}
                    />
                  </BarChart>
                ) : (
                  <AreaChart data={trendData} margin={{ top: 8, right: 8, left: 8, bottom: 4 }}>
                    <defs>
                      <linearGradient id="expAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={expenseColor} stopOpacity={isDark ? 0.34 : 0.2} />
                        <stop offset="52%" stopColor={expenseColor} stopOpacity={isDark ? 0.11 : 0.06} />
                        <stop offset="100%" stopColor={expenseColor} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="incAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={incomeColor} stopOpacity={isDark ? 0.42 : 0.18} />
                        <stop offset="48%" stopColor={incomeColor} stopOpacity={isDark ? 0.13 : 0.05} />
                        <stop offset="100%" stopColor={incomeColor} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={18}
                    />
                    <YAxis
                      width={100}
                      tickFormatter={(v) => formatMoney(v)}
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<CustomTrendTooltip />}
                      cursor={{ stroke: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(10,10,11,0.12)', strokeDasharray: '4 4' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="expense"
                      name="هزینه"
                      stroke={expenseColor}
                      strokeWidth={2.1}
                      fillOpacity={1}
                      fill="url(#expAreaGrad)"
                      dot={false}
                      activeDot={{ r: 4, fill: expenseColor, stroke: isDark ? '#0d0d0f' : '#ffffff', strokeWidth: 2 }}
                      isAnimationActive
                      animationDuration={700}
                    />
                    <Area
                      type="monotone"
                      dataKey="income"
                      name="درآمد"
                      stroke={incomeColor}
                      strokeWidth={2.4}
                      fillOpacity={1}
                      fill="url(#incAreaGrad)"
                      dot={false}
                      activeDot={{ r: 4, fill: incomeColor, stroke: isDark ? '#0d0d0f' : '#ffffff', strokeWidth: 2 }}
                      isAnimationActive
                      animationDuration={800}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          )}

          <div className="flex items-center justify-center gap-6 mt-2.5 text-xs text-[#686870] dark:text-[#97979f]">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#ee6a3c]" />
              هزینه
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#0a0a0b] dark:bg-[#f5f5f4]" />
              درآمد
            </span>
          </div>
        </div>
      </div>

      <BrickMeter trendData={trendData} highestDay={highestDay} isDark={isDark} />
    </div>
  );
}
