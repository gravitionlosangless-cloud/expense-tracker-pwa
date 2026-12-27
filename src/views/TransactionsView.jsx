import { useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Filter,
  Search,
  X
} from 'lucide-react';
import { TRANSACTION_TYPES } from '../data/defaults';
import { exportToCSV, exportToExcel } from '../services/exportService';
import { formatJalaliPretty } from '../utils/jalali';
import { formatMoney, toFaDigits } from '../utils/persianNumbers';
import { PeriodSelector } from '../components/PeriodSelector';
import { TransactionItem } from '../components/TransactionItem';

const TYPE_FILTERS = ['همه', TRANSACTION_TYPES.EXPENSE, TRANSACTION_TYPES.INCOME, TRANSACTION_TYPES.TRANSFER];

export function TransactionsView({
  transactions,
  categories,
  period,
  onPeriodChange,
  customStart,
  customEnd,
  onCustomStartChange,
  onCustomEndChange,
  onEditTx,
  onNotify
}) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('همه');
  const [categoryFilter, setCategoryFilter] = useState('همه');
  const [usePeriodFilter, setUsePeriodFilter] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions
      .filter((tx) => {
        if (typeFilter !== 'همه' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'همه' && tx.category !== categoryFilter) return false;
        if (q) {
          const hay = `${tx.title} ${tx.target} ${tx.category} ${tx.note} ${tx.account} ${tx.jalaliDate}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) =>
        `${b.gregorianDate} ${b.time}`.localeCompare(`${a.gregorianDate} ${a.time}`)
      );
  }, [transactions, search, typeFilter, categoryFilter]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const tx of filtered) {
      const key = tx.gregorianDate;
      if (!map.has(key)) {
        map.set(key, {
          gregorianDate: key,
          jalaliDate: tx.jalaliDate,
          items: [],
          dayExpense: 0,
          dayIncome: 0
        });
      }
      const g = map.get(key);
      g.items.push(tx);
      if (tx.type === TRANSACTION_TYPES.EXPENSE) g.dayExpense += Number(tx.amount) || 0;
      if (tx.type === TRANSACTION_TYPES.INCOME) g.dayIncome += Number(tx.amount) || 0;
    }
    return Array.from(map.values());
  }, [filtered]);

  const categoryNames = useMemo(() => {
    const set = new Set(categories.map((c) => c.name));
    transactions.forEach((t) => t.category && set.add(t.category));
    return ['همه', ...Array.from(set)];
  }, [categories, transactions]);

  const totalFilteredExpense = filtered
    .filter((t) => t.type === TRANSACTION_TYPES.EXPENSE)
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const totalFilteredIncome = filtered
    .filter((t) => t.type === TRANSACTION_TYPES.INCOME)
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header & Exports */}
      <div className="glass-card rounded-3xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              همه تراکنش‌ها
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
              {toFaDigits(filtered.length)} مورد • هزینه: {formatMoney(totalFilteredExpense)} • درآمد: {formatMoney(totalFilteredIncome)} تومان
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                exportToCSV(filtered);
                onNotify?.('فایل CSV با موفقیت دانلود شد');
              }}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={() => {
                exportToExcel(filtered);
                onNotify?.('فایل اکسل (.xlsx) با موفقیت دانلود شد');
              }}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600/25 disabled:opacity-40 transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Excel
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو در عنوان، نام گیرنده کارت‌به‌کارت، فروشگاه یا یادداشت..."
            className="w-full pr-10 pl-9 py-2.5 rounded-2xl text-sm border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-800/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 text-slate-900 dark:text-white"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {TYPE_FILTERS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  typeFilter === t
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 mr-auto">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              {categoryNames.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'همه' ? 'همه دسته‌بندی‌ها' : cat}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setUsePeriodFilter((v) => !v)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                usePeriodFilter
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              بازه زمانی
            </button>
          </div>
        </div>

        {usePeriodFilter && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <PeriodSelector
              period={period}
              onPeriodChange={onPeriodChange}
              customStart={customStart}
              customEnd={customEnd}
              onCustomStartChange={onCustomStartChange}
              onCustomEndChange={onCustomEndChange}
            />
          </div>
        )}
      </div>

      {/* Grouped List */}
      {grouped.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            تراکنشی با این فیلترها پیدا نشد.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {grouped.map((group) => (
            <div key={group.gregorianDate} className="glass-card rounded-3xl p-3 sm:p-4">
              <div className="flex items-center justify-between px-2 pb-2 mb-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {formatJalaliPretty(group.jalaliDate, true)}
                </span>
                <div className="flex items-center gap-3 text-[11px] font-semibold tabular-nums">
                  {group.dayIncome > 0 && (
                    <span className="text-emerald-600 dark:text-emerald-400">
                      +{formatMoney(group.dayIncome)}
                    </span>
                  )}
                  {group.dayExpense > 0 && (
                    <span className="text-rose-600 dark:text-rose-400">
                      −{formatMoney(group.dayExpense)}
                    </span>
                  )}
                </div>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {group.items.map((tx) => (
                  <TransactionItem
                    key={tx.id}
                    tx={tx}
                    categories={categories}
                    onEdit={onEditTx}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
