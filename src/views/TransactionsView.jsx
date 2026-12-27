import { memo, useMemo, useState } from 'react';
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

export const TransactionsView = memo(function TransactionsView({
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

  const totals = useMemo(() => {
    let expense = 0;
    let income = 0;
    for (const t of filtered) {
      const amount = Number(t.amount) || 0;
      if (t.type === TRANSACTION_TYPES.EXPENSE) expense += amount;
      else if (t.type === TRANSACTION_TYPES.INCOME) income += amount;
    }
    return { expense, income };
  }, [filtered]);

  return (
    <div className="space-y-4">
      {/* Header & Exports */}
      <div className="glass-card rounded-[18px] p-4 space-y-3.5 animate-rise">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">
              <span className="text-[#7b7b84]">دفترچه</span> تراکنش‌ها
            </h2>
            <p className="text-xs text-[#686870] dark:text-[#8e8e96] tabular-nums mt-0.5">
              {toFaDigits(filtered.length)} مورد • هزینه:{' '}
              <span className="text-[#0a0a0b] dark:text-[#f5f5f4] font-semibold">
                {formatMoney(totals.expense)}
              </span>{' '}
              • درآمد:{' '}
              <span className="text-[#0a0a0b] dark:text-[#f5f5f4] font-semibold">
                {formatMoney(totals.income)}
              </span>{' '}
              تومان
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
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-xs font-semibold bg-black/[0.04] dark:bg-[#121215] border border-black/10 dark:border-[#2d2d33] text-[#3f3f46] dark:text-[#c9c9cd] hover:border-black/25 dark:hover:border-[#3a3a42] disabled:opacity-40 transition-colors"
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
              className="btn-primary-adex inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-xs font-bold disabled:opacity-40"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Excel
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#7b7b84] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو در عنوان، نام گیرنده کارت‌به‌کارت، فروشگاه یا یادداشت..."
            className="w-full pr-10 pl-9 py-2.5 rounded-[12px] text-sm border border-black/10 dark:border-[#222227] bg-white/80 dark:bg-[#121215] focus:outline-none focus:border-black/35 dark:focus:border-[#52525b] text-[#0a0a0b] dark:text-[#f5f5f4] placeholder:text-[#8e8e96]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7b7b84] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4]"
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
                className={`shrink-0 px-3 py-1.5 rounded-[9px] text-xs font-semibold transition-all border ${
                  typeFilter === t
                    ? 'bg-[#0a0a0b] text-[#f5f5f4] border-[#0a0a0b] dark:bg-[#f5f5f4] dark:text-[#0a0a0b] dark:border-[#f5f5f4]'
                    : 'bg-black/[0.03] dark:bg-[#121215] text-[#686870] dark:text-[#97979f] border-black/[0.08] dark:border-[#1d1d21] hover:border-black/20 dark:hover:border-[#3a3a42]'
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
              className="px-3 py-1.5 rounded-[9px] text-xs font-semibold border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] text-[#3f3f46] dark:text-[#c9c9cd]"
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
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-[9px] text-xs font-semibold border transition-colors ${
                usePeriodFilter
                  ? 'border-black/20 dark:border-white/15 bg-black/[0.06] dark:bg-white/[0.09] text-[#0a0a0b] dark:text-[#f5f5f4]'
                  : 'border-black/10 dark:border-[#222227] text-[#686870] dark:text-[#97979f] hover:border-black/25 dark:hover:border-[#3a3a42]'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              بازه زمانی
            </button>
          </div>
        </div>

        {usePeriodFilter && (
          <div className="pt-2.5 border-t border-black/[0.06] dark:border-white/[0.065]">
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
        <div className="glass-card rounded-[18px] p-10 text-center animate-rise delay-1">
          <p className="text-sm text-[#7b7b84]">
            تراکنشی با این فیلترها پیدا نشد.
          </p>
        </div>
      ) : (
        <div className="space-y-3 animate-rise delay-1">
          {grouped.map((group) => (
            <div key={group.gregorianDate} className="glass-card rounded-[18px] p-3 sm:p-4">
              <div className="flex items-center justify-between px-2 pb-2.5 mb-1 border-b border-black/[0.06] dark:border-white/[0.07]">
                <span className="text-xs font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">
                  {formatJalaliPretty(group.jalaliDate, true)}
                </span>
                <div className="flex items-center gap-3 text-[11px] font-semibold tabular-nums">
                  {group.dayIncome > 0 && (
                    <span className="text-[#0a0a0b] dark:text-[#f5f5f4]">
                      +{formatMoney(group.dayIncome)}
                    </span>
                  )}
                  {group.dayExpense > 0 && (
                    <span className="text-[#52525b] dark:text-[#c9c9cd]">
                      −{formatMoney(group.dayExpense)}
                    </span>
                  )}
                </div>
              </div>
              <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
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
});
