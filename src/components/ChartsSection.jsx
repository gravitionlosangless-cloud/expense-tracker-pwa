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
import {
  formatCompactToman,
  formatMoney,
  formatPercent
} from '../utils/persianNumbers';

function CustomPieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-2xl bg-slate-900/95 text-white px-3 py-2 text-xs shadow-xl border border-slate-700/80">
      <div className="font-bold flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        {item.name}
      </div>
      <div className="mt-1 tabular-nums font-semibold">{formatMoney(item.value, true)}</div>
      <div className="text-slate-300 text-[11px] tabular-nums">{formatPercent(item.percent)} از کل هزینه‌ها</div>
    </div>
  );
}

function CustomTrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl bg-slate-900/95 text-white px-3.5 py-2.5 text-xs shadow-xl border border-slate-700/80 space-y-1">
      <div className="font-bold text-slate-200 border-b border-slate-700 pb-1 mb-1">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-bold tabular-nums">{formatMoney(entry.value, true)}</span>
        </div>
      ))}
    </div>
  );
}

export function ChartsSection({ categoryBreakdown, trendData }) {
  const [trendMode, setTrendMode] = useState('bar'); // 'bar' | 'area'

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      {/* Category Donut Chart */}
      <div className="lg:col-span-2 glass-card rounded-3xl p-4 sm:p-5 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <PieChartIcon className="w-4 h-4 text-emerald-500" />
            سهم هزینه‌ها بر اساس دسته‌بندی
          </h3>
        </div>

        {categoryBreakdown.length === 0 ? (
          <div className="flex-1 flex items-center justify-center min-h-[220px] text-xs text-slate-400">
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
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2.5}
                    strokeWidth={0}
                  >
                    {categoryBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full space-y-2 max-h-40 overflow-y-auto pl-1">
              {categoryBreakdown.slice(0, 6).map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-slate-700 dark:text-slate-200 truncate">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="text-[11px] text-slate-400">{formatPercent(item.percent)}</span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">
                      {formatCompactToman(item.value)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Trend Chart */}
      <div className="lg:col-span-3 glass-card rounded-3xl p-4 sm:p-5 flex flex-col">
        <div className="flex items-center justify-between mb-4 gap-2">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            روند هزینه و درآمد
          </h3>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setTrendMode('bar')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                trendMode === 'bar'
                  ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              میله‌ای
            </button>
            <button
              type="button"
              onClick={() => setTrendMode('area')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                trendMode === 'area'
                  ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              <LineChartIcon className="w-3.5 h-3.5" />
              خطی
            </button>
          </div>
        </div>

        {trendData.length === 0 ? (
          <div className="flex-1 flex items-center justify-center min-h-[240px] text-xs text-slate-400">
            داده‌ای برای نمایش نمودار وجود ندارد
          </div>
        ) : (
          <div className="w-full h-64 sm:h-72" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              {trendMode === 'bar' ? (
                <BarChart data={trendData} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                  <XAxis
                    dataKey="label"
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
                  <Tooltip content={<CustomTrendTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                  <Bar dataKey="expense" name="هزینه" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={26} />
                  <Bar dataKey="income" name="درآمد" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={26} />
                </BarChart>
              ) : (
                <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                  <defs>
                    <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                  <XAxis
                    dataKey="label"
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
                  <Tooltip content={<CustomTrendTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="هزینه"
                    stroke="#f43f5e"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#expGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="درآمد"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#incGrad)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        )}

        <div className="flex items-center justify-center gap-5 mt-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            هزینه
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            درآمد
          </span>
        </div>
      </div>
    </div>
  );
}
