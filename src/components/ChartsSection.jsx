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
import { BarChart3, LineChart as LineChartIcon, PieChart as PieChartIcon } from 'lucide-react';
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
  return (
    <div className="rounded-xl bg-[#121215]/95 text-[#f5f5f4] px-3.5 py-2.5 text-xs shadow-2xl border border-[#2d2d33] backdrop-blur-md space-y-1.5">
      <div className="font-bold text-[#c9c9cd] border-b border-white/10 pb-1">{label}</div>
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

export function ChartsSection({ categoryBreakdown, trendData, isDark = true }) {
  const [trendMode, setTrendMode] = useState('bar'); // 'bar' | 'area'

  const incomeColor = isDark ? '#f5f5f4' : '#0a0a0b';
  const expenseColor = '#ee6a3c';
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(10,10,11,0.07)';
  const tickColor = isDark ? '#7b7b84' : '#686870';
  const cursorFill = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(10,10,11,0.04)';

  return (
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
                        {formatMoney(item.value)} <span className="text-[10px] font-medium text-[#7b7b84]">تومان</span>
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
            روند مالی <span className="text-[#7b7b84] font-medium text-xs">درآمد و هزینه</span>
          </h3>
          <div className="flex items-center gap-1 p-1 rounded-[11px] bg-black/5 dark:bg-[#121215] border border-black/10 dark:border-[#1d1d21]">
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
          <div className="w-full h-64 sm:h-72" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              {trendMode === 'bar' ? (
                <BarChart data={trendData} margin={{ top: 8, right: 8, left: 10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    width={82}
                    tickFormatter={(v) => formatMoney(v)}
                    tick={{ fill: tickColor, fontSize: 10, fontFamily: 'Vazirmatn' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTrendTooltip />} cursor={{ fill: cursorFill }} />
                  <Bar
                    dataKey="expense"
                    name="هزینه"
                    fill={expenseColor}
                    radius={[5, 5, 0, 0]}
                    maxBarSize={22}
                    isAnimationActive
                    animationDuration={650}
                  />
                  <Bar
                    dataKey="income"
                    name="درآمد"
                    fill={incomeColor}
                    radius={[5, 5, 0, 0]}
                    maxBarSize={22}
                    isAnimationActive
                    animationDuration={750}
                  />
                </BarChart>
              ) : (
                <AreaChart data={trendData} margin={{ top: 8, right: 8, left: 10, bottom: 4 }}>
                  <defs>
                    <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={expenseColor} stopOpacity={0.32} />
                      <stop offset="95%" stopColor={expenseColor} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={incomeColor} stopOpacity={isDark ? 0.22 : 0.16} />
                      <stop offset="95%" stopColor={incomeColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    width={82}
                    tickFormatter={(v) => formatMoney(v)}
                    tick={{ fill: tickColor, fontSize: 10, fontFamily: 'Vazirmatn' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTrendTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="هزینه"
                    stroke={expenseColor}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#expGrad)"
                    dot={false}
                    activeDot={{ r: 4, fill: expenseColor, stroke: '#0d0d0f', strokeWidth: 2 }}
                    isAnimationActive
                    animationDuration={700}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="درآمد"
                    stroke={incomeColor}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#incGrad)"
                    dot={false}
                    activeDot={{ r: 4, fill: incomeColor, stroke: '#0d0d0f', strokeWidth: 2 }}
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
  );
}
