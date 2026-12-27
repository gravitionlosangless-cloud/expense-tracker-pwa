import { useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon
} from 'lucide-react';
import { formatMoney, formatPercent } from '../utils/persianNumbers';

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
  const entries = payload.filter((entry) => !String(entry.name || '').startsWith('__'));
  if (!entries.length) return null;
  return (
    <div className="rounded-xl bg-[#121215]/95 text-[#f5f5f4] px-3.5 py-2.5 text-xs shadow-2xl border border-[#2d2d33] backdrop-blur-md space-y-1.5">
      <div className="font-bold text-[#c9c9cd] border-b border-white/10 pb-1 tabular-nums">{label}</div>
      {entries.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-5">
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

function DayBarStrip({ trendData, isDark }) {
  const rows = (trendData || []).map((point) => ({
    label: point.label,
    income: Number(point.income) || 0,
    expense: Number(point.expense) || 0
  }));

  if (rows.length === 0) return null;

  const maxIncome = Math.max(...rows.map((row) => row.income), 0);
  const maxExpense = Math.max(...rows.map((row) => row.expense), 0);
  const hasExpense = maxExpense > 0;
  const hotThreshold = maxExpense * 0.4;
  const scaleBar = (value, max) => {
    if (max <= 0 || value <= 0) return 0;
    return 16 + 84 * Math.sqrt(Math.min(1, value / max));
  };

  const plotRows = rows.map((row) => ({
    label: row.label,
    up: scaleBar(row.income, maxIncome),
    down: -scaleBar(row.expense, maxExpense),
    expense: row.expense
  }));

  return (
    <div className="mt-1">
      <div
        dir="ltr"
        className="relative h-[76px] rounded-[10px] border border-black/[0.06] dark:border-white/[0.055] bg-black/[0.025] dark:bg-black/25 overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-black/[0.08] dark:bg-white/[0.12]" />
        {hasExpense ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={plotRows} margin={{ top: 6, right: 8, left: 8, bottom: 6 }}>
              <defs>
                <linearGradient id="stripIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isDark ? '#fbfbfc' : '#27272a'} />
                  <stop offset="100%" stopColor={isDark ? '#b4b4bb' : '#52525b'} />
                </linearGradient>
                <linearGradient id="stripHotGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff8a52" />
                  <stop offset="100%" stopColor="#cf4a20" />
                </linearGradient>
                <linearGradient id="stripCoolGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isDark ? '#63636c' : '#a1a1aa'} />
                  <stop offset="100%" stopColor={isDark ? '#3a3a41' : '#71717a'} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" hide />
              <YAxis hide width={100} domain={[-112, 112]} />
              <Bar
                dataKey="up"
                stackId="strip"
                fill="url(#stripIncomeGrad)"
                maxBarSize={7}
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="down"
                stackId="strip"
                maxBarSize={7}
                radius={[0, 0, 4, 4]}
                isAnimationActive={false}
              >
                {plotRows.map((row, idx) => {
                  const hot = row.expense > 0 && row.expense >= hotThreshold;
                  return (
                    <Cell
                      key={`${row.label}-${idx}`}
                      fill={hot ? 'url(#stripHotGrad)' : 'url(#stripCoolGrad)'}
                      className={hot ? 'strip-bar-hot' : undefined}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div
            dir="rtl"
            className="absolute inset-0 flex items-center justify-center text-[10px] text-[#7b7b84]"
          >
            هزینه‌ای برای نمایش در این بازه نیست
          </div>
        )}
      </div>
    </div>
  );
}

export function ChartsSection({ categoryBreakdown, trendData, isDark = true }) {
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
            <>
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
                    <ComposedChart
                      data={trendData}
                      margin={{ top: 8, right: 8, left: 8, bottom: 4 }}
                    >
                      <defs>
                        <linearGradient id="expAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="0%"
                            stopColor={expenseColor}
                            stopOpacity={isDark ? 0.32 : 0.2}
                          />
                          <stop
                            offset="52%"
                            stopColor={expenseColor}
                            stopOpacity={isDark ? 0.1 : 0.06}
                          />
                          <stop offset="100%" stopColor={expenseColor} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="incAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="0%"
                            stopColor={incomeColor}
                            stopOpacity={isDark ? 0.3 : 0.16}
                          />
                          <stop
                            offset="48%"
                            stopColor={incomeColor}
                            stopOpacity={isDark ? 0.09 : 0.05}
                          />
                          <stop offset="100%" stopColor={incomeColor} stopOpacity={0} />
                        </linearGradient>
                        <pattern
                          id="expHatchPattern"
                          width="6"
                          height="6"
                          patternUnits="userSpaceOnUse"
                        >
                          <rect
                            width="1.6"
                            height="6"
                            fill={expenseColor}
                            fillOpacity={isDark ? 0.36 : 0.2}
                          />
                        </pattern>
                        <pattern
                          id="incHatchPattern"
                          width="6"
                          height="6"
                          patternUnits="userSpaceOnUse"
                        >
                          <rect
                            width="1.6"
                            height="6"
                            fill={incomeColor}
                            fillOpacity={isDark ? 0.2 : 0.1}
                          />
                        </pattern>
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
                        tickCount={4}
                        tickFormatter={(v) => formatMoney(v)}
                        tick={axisTick}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        content={<CustomTrendTooltip />}
                        cursor={{
                          stroke: isDark
                            ? 'rgba(255,255,255,0.12)'
                            : 'rgba(10,10,11,0.12)',
                          strokeDasharray: '4 4'
                        }}
                      />
                      <Area
                        type="linear"
                        dataKey="expense"
                        name="__expGrad"
                        stroke="none"
                        fill="url(#expAreaGrad)"
                        fillOpacity={1}
                        dot={false}
                        activeDot={false}
                        isAnimationActive
                        animationDuration={700}
                      />
                      <Area
                        type="linear"
                        dataKey="income"
                        name="__incGrad"
                        stroke="none"
                        fill="url(#incAreaGrad)"
                        fillOpacity={1}
                        dot={false}
                        activeDot={false}
                        isAnimationActive
                        animationDuration={800}
                      />
                      <Area
                        type="linear"
                        dataKey="expense"
                        name="__expHatch"
                        stroke="none"
                        fill="url(#expHatchPattern)"
                        fillOpacity={1}
                        dot={false}
                        activeDot={false}
                        isAnimationActive={false}
                      />
                      <Area
                        type="linear"
                        dataKey="income"
                        name="__incHatch"
                        stroke="none"
                        fill="url(#incHatchPattern)"
                        fillOpacity={1}
                        dot={false}
                        activeDot={false}
                        isAnimationActive={false}
                      />
                      <Line
                        type="linear"
                        dataKey="expense"
                        name="هزینه"
                        stroke={expenseColor}
                        strokeWidth={2.1}
                        dot={false}
                        activeDot={{
                          r: 4,
                          fill: expenseColor,
                          stroke: isDark ? '#0d0d0f' : '#ffffff',
                          strokeWidth: 2
                        }}
                        isAnimationActive
                        animationDuration={700}
                      />
                      <Line
                        type="linear"
                        dataKey="income"
                        name="درآمد"
                        stroke={incomeColor}
                        strokeWidth={2.3}
                        dot={false}
                        activeDot={{
                          r: 4,
                          fill: incomeColor,
                          stroke: isDark ? '#0d0d0f' : '#ffffff',
                          strokeWidth: 2
                        }}
                        isAnimationActive
                        animationDuration={800}
                      />
                    </ComposedChart>
                  )}
                </ResponsiveContainer>
              </div>

              <DayBarStrip trendData={trendData} isDark={isDark} />
            </>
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
    </div>
  );
}
