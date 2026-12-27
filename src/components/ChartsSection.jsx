import { Fragment, memo, useEffect, useRef, useState } from 'react';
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

const PLOT_LEFT = 108; // 8px chart margin + 100px YAxis width
const PLOT_RIGHT = 8;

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

function TrendTooltipCard({ point, isDark }) {
  if (!point) return null;
  const rows = [
    { key: 'expense', name: 'هزینه', value: Number(point.expense) || 0, color: '#ee6a3c' },
    { key: 'income', name: 'درآمد', value: Number(point.income) || 0, color: isDark ? '#f5f5f4' : '#0a0a0b' }
  ];

  return (
    <div
      dir="rtl"
      className="pointer-events-none min-w-[168px] max-w-[220px] rounded-xl bg-[#121215]/95 text-[#f5f5f4] px-3.5 py-2.5 text-xs shadow-2xl border border-[#2d2d33] backdrop-blur-md space-y-1.5"
    >
      <div className="font-bold text-[#c9c9cd] border-b border-white/10 pb-1 tabular-nums">
        {point.label}
      </div>
      {rows.map((row) => (
        <div key={row.key} className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-1.5 text-[#97979f]">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: row.color }} />
            {row.name}
          </span>
          <span className="font-bold tabular-nums text-[#f5f5f4]">
            {formatMoney(row.value, true)}
          </span>
        </div>
      ))}
    </div>
  );
}

function DayBarStrip({ trendData, isDark, activeIndex, pointerHandlers }) {
  const rows = (trendData || []).map((point) => ({
    label: point.label,
    income: Number(point.income) || 0,
    expense: Number(point.expense) || 0
  }));

  if (rows.length === 0) return null;

  const safeActive =
    activeIndex !== null && activeIndex >= 0 && activeIndex < rows.length ? activeIndex : null;
  const crosshairLeft = safeActive !== null ? ((safeActive + 0.5) / rows.length) * 100 : 0;
  const maxIncome = Math.max(...rows.map((row) => row.income), 0);
  const maxExpense = Math.max(...rows.map((row) => row.expense), 0);
  const hasExpense = maxExpense > 0;
  const hotThreshold = maxExpense * 0.4;
  const scaleBar = (value, max) => {
    if (max <= 0 || value <= 0) return 0;
    return 16 + 84 * Math.sqrt(Math.min(1, value / max));
  };

  const incomeGradient = isDark
    ? 'linear-gradient(180deg, #fbfbfc, #b4b4bb)'
    : 'linear-gradient(180deg, #27272a, #52525b)';
  const hotGradient = 'linear-gradient(180deg, #ff8a52, #cf4a20)';
  const coolGradient = isDark
    ? 'linear-gradient(180deg, #63636c, #3a3a41)'
    : 'linear-gradient(180deg, #a1a1aa, #71717a)';

  return (
    <div className="mt-1">
      <div
        dir="ltr"
        className="relative h-[76px] rounded-[10px] border border-black/[0.06] dark:border-white/[0.055] bg-black/[0.025] dark:bg-black/25 overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-black/[0.08] dark:bg-white/[0.12]" />

        {hasExpense ? (
          <div className="pointer-events-none absolute inset-y-[6px] left-[108px] right-[8px]">
            {rows.map((row, idx) => {
              const active = safeActive === idx;
              const dimmed = safeActive !== null && !active;
              const up = scaleBar(row.income, maxIncome);
              const down = scaleBar(row.expense, maxExpense);
              const hot = row.expense > 0 && row.expense >= hotThreshold;
              const left = `${((idx + 0.5) / rows.length) * 100}%`;
              const barClasses = [
                'strip-bar absolute w-[7px] -translate-x-1/2 rounded-[4px]',
                active ? 'strip-bar-active' : ''
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <Fragment key={`${row.label}-${idx}`}>
                  {up > 0 && (
                    <div
                      className={barClasses}
                      style={{
                        left,
                        bottom: '50%',
                        height: `${up * 0.5}%`,
                        background: incomeGradient,
                        opacity: dimmed ? 0.35 : 1
                      }}
                    />
                  )}
                  {down > 0 && (
                    <div
                      className={barClasses}
                      style={{
                        left,
                        top: '50%',
                        height: `${down * 0.5}%`,
                        background: hot ? hotGradient : coolGradient,
                        opacity: dimmed ? 0.4 : 1
                      }}
                    />
                  )}
                </Fragment>
              );
            })}
          </div>
        ) : (
          <div
            dir="rtl"
            className="absolute inset-0 flex items-center justify-center text-[10px] text-[#7b7b84]"
          >
            هزینه‌ای برای نمایش در این بازه نیست
          </div>
        )}

        {safeActive !== null && (
          <div className="pointer-events-none absolute inset-y-[6px] left-[108px] right-[8px] z-10">
            <div
              className="absolute bottom-0 top-0 w-px"
              style={{
                left: `${crosshairLeft}%`,
                backgroundColor: isDark ? 'rgba(245,245,244,0.45)' : 'rgba(10,10,11,0.35)'
              }}
            />
          </div>
        )}

        <div
          className="absolute inset-0 z-20 cursor-crosshair select-none"
          style={{ touchAction: 'pan-y' }}
          {...pointerHandlers}
        />
      </div>
    </div>
  );
}

export const ChartsSection = memo(function ChartsSection({ categoryBreakdown, trendData, isDark = true }) {
  const [trendMode, setTrendMode] = useState('area'); // 'bar' | 'area'
  const [activeIndex, setActiveIndex] = useState(null);
  const touchPointerRef = useRef(null);

  useEffect(() => {
    setActiveIndex(null);
  }, [trendData]);

  // Clear touch selection when the finger lifts outside the chart surface or
  // the browser cancels the gesture (e.g. starts a vertical scroll).
  useEffect(() => {
    const clearTouchSelection = () => {
      const active = touchPointerRef.current;
      touchPointerRef.current = null;
      if (active?.target && active.id != null) {
        try {
          if (active.target.hasPointerCapture?.(active.id)) {
            active.target.releasePointerCapture(active.id);
          }
        } catch {
          // Capture may already have been released by the browser.
        }
      }
      setActiveIndex(null);
    };

    const handleWindowPointerEnd = (event) => {
      if (event.pointerType === 'mouse' || !touchPointerRef.current) return;
      clearTouchSelection();
    };

    const handleWindowTouchEnd = () => {
      if (!touchPointerRef.current) return;
      clearTouchSelection();
    };

    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);
    window.addEventListener('touchend', handleWindowTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleWindowTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('pointerup', handleWindowPointerEnd);
      window.removeEventListener('pointercancel', handleWindowPointerEnd);
      window.removeEventListener('touchend', handleWindowTouchEnd);
      window.removeEventListener('touchcancel', handleWindowTouchEnd);
      const active = touchPointerRef.current;
      touchPointerRef.current = null;
      if (active?.target && active.id != null) {
        try {
          if (active.target.hasPointerCapture?.(active.id)) {
            active.target.releasePointerCapture(active.id);
          }
        } catch {
          // Capture may already have been released by the browser.
        }
      }
    };
  }, []);

  const safeActiveIndex =
    activeIndex !== null && activeIndex >= 0 && activeIndex < trendData.length
      ? activeIndex
      : null;
  const activePoint = safeActiveIndex !== null ? trendData[safeActiveIndex] : null;
  const activePercent =
    safeActiveIndex !== null && trendData.length > 0
      ? ((safeActiveIndex + 0.5) / trendData.length) * 100
      : 0;
  const activeRatio = activePercent / 100;

  const updateActiveFromPointer = (event) => {
    if (!trendData.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const plotWidth = Math.max(1, rect.width - PLOT_LEFT - PLOT_RIGHT);
    const relative = (event.clientX - rect.left - PLOT_LEFT) / plotWidth;
    const idx = Math.round(relative * trendData.length - 0.5);
    setActiveIndex(Math.max(0, Math.min(trendData.length - 1, idx)));
  };

  const clearTouchInteraction = (event) => {
    const active = touchPointerRef.current;
    touchPointerRef.current = null;
    const target = event?.currentTarget || active?.target;
    const pointerId = event?.pointerId ?? active?.id;
    if (target && pointerId != null) {
      try {
        if (target.hasPointerCapture?.(pointerId)) {
          target.releasePointerCapture(pointerId);
        }
      } catch {
        // Capture may already have been released by the browser.
      }
    }
    setActiveIndex(null);
  };

  const pointerHandlers = {
    onPointerEnter: (event) => {
      if (event.pointerType === 'mouse') updateActiveFromPointer(event);
    },
    onPointerDown: (event) => {
      if (event.pointerType !== 'mouse') {
        touchPointerRef.current = {
          id: event.pointerId,
          target: event.currentTarget
        };
        try {
          event.currentTarget.setPointerCapture?.(event.pointerId);
        } catch {
          // Fall back to window-level touchend/pointerup listeners.
        }
      }
      updateActiveFromPointer(event);
    },
    onPointerMove: (event) => {
      if (event.pointerType === 'mouse' || touchPointerRef.current) {
        updateActiveFromPointer(event);
      }
    },
    onPointerLeave: (event) => {
      if (event.pointerType === 'mouse') setActiveIndex(null);
    },
    onPointerUp: (event) => {
      if (event.pointerType === 'mouse') return;
      clearTouchInteraction(event);
    },
    onPointerCancel: (event) => {
      clearTouchInteraction(event);
    }
  };

  const incomeColor = isDark ? '#f5f5f4' : '#0a0a0b';
  const expenseColor = '#ee6a3c';
  const gridColor = isDark ? 'rgba(255,255,255,0.055)' : 'rgba(10,10,11,0.07)';
  const tickColor = isDark ? '#7b7b84' : '#686870';
  const axisTick = { fill: tickColor, fontSize: 10, fontFamily: 'Vazirmatn' };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Category Donut Chart */}
        <div className="lg:col-span-2 glass-card glass-card-hover rounded-[18px] p-4 sm:p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-[#686870] dark:text-[#97979f]" />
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
                className={`flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold border transition-all ${
                  trendMode === 'bar'
                    ? 'bg-white dark:bg-[#1c1c20] text-[#0a0a0b] dark:text-[#f5f5f4] border-black/[0.08] dark:border-white/[0.09]'
                    : 'border-transparent text-[#686870] dark:text-[#7b7b84] hover:text-[#0a0a0b] dark:hover:text-[#c9c9cd]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                میله‌ای
              </button>
              <button
                type="button"
                onClick={() => setTrendMode('area')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold border transition-all ${
                  trendMode === 'area'
                    ? 'bg-white dark:bg-[#1c1c20] text-[#0a0a0b] dark:text-[#f5f5f4] border-black/[0.08] dark:border-white/[0.09]'
                    : 'border-transparent text-[#686870] dark:text-[#7b7b84] hover:text-[#0a0a0b] dark:hover:text-[#c9c9cd]'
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
              <div
                className="relative w-full h-64 sm:h-72 chart-ribbed cursor-crosshair select-none"
                dir="ltr"
                style={{ touchAction: 'pan-y' }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  {trendMode === 'bar' ? (
                    <BarChart
                      data={trendData}
                      margin={{ top: 8, right: PLOT_RIGHT, left: 8, bottom: 4 }}
                    >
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
                      <Bar
                        dataKey="expense"
                        fill="url(#barExpenseGrad)"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={18}
                        isAnimationActive
                        animationDuration={650}
                      />
                      <Bar
                        dataKey="income"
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
                      margin={{ top: 8, right: PLOT_RIGHT, left: 8, bottom: 4 }}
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
                      <Area
                        type="linear"
                        dataKey="expense"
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
                        activeDot={false}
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
                        activeDot={false}
                        isAnimationActive
                        animationDuration={800}
                      />
                    </ComposedChart>
                  )}
                </ResponsiveContainer>

                {activePoint && (
                  <div className="pointer-events-none absolute inset-y-0 left-[108px] right-[8px] z-20">
                    <div
                      className="absolute bottom-7 right-0 top-2"
                      style={{
                        left: `${activePercent}%`,
                        background: isDark
                          ? 'linear-gradient(90deg, rgba(7,7,8,0.2), rgba(7,7,8,0.46))'
                          : 'linear-gradient(90deg, rgba(244,244,242,0.24), rgba(244,244,242,0.5))'
                      }}
                    />
                    <div
                      className="absolute bottom-7 top-2 w-px"
                      style={{
                        left: `${activePercent}%`,
                        backgroundColor: isDark
                          ? 'rgba(245,245,244,0.5)'
                          : 'rgba(10,10,11,0.35)'
                      }}
                    />
                    <div
                      className={`absolute top-2 ${
                        activeRatio <= 0.5 ? 'right-0' : 'left-0'
                      }`}
                    >
                      <TrendTooltipCard point={activePoint} isDark={isDark} />
                    </div>
                  </div>
                )}

                <div
                  className="absolute inset-0 z-30 cursor-crosshair select-none"
                  style={{ touchAction: 'pan-y' }}
                  {...pointerHandlers}
                />
              </div>

              <DayBarStrip
                trendData={trendData}
                isDark={isDark}
                activeIndex={safeActiveIndex}
                pointerHandlers={pointerHandlers}
              />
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
});
