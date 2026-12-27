import { ArrowLeftRight, CreditCard, Store } from 'lucide-react';
import { TRANSACTION_TYPES } from '../data/defaults';
import { formatMoney, toFaDigits } from '../utils/persianNumbers';
import { IconBadge } from './IconBadge';

export function TransactionItem({ tx, categories = [], onEdit }) {
  const cat = categories.find((c) => c.name === tx.category);
  const iconName = cat?.icon || (tx.type === TRANSACTION_TYPES.TRANSFER ? 'ArrowLeftRight' : 'Tag');
  const iconColor =
    cat?.color ||
    (tx.type === TRANSACTION_TYPES.INCOME
      ? '#10b981'
      : tx.type === TRANSACTION_TYPES.TRANSFER
      ? '#3b82f6'
      : '#64748b');

  const isIncome = tx.type === TRANSACTION_TYPES.INCOME;
  const isTransfer = tx.type === TRANSACTION_TYPES.TRANSFER;

  const amountColor = isIncome
    ? 'text-emerald-600 dark:text-emerald-400'
    : isTransfer
    ? 'text-blue-600 dark:text-blue-400'
    : 'text-rose-600 dark:text-rose-400';

  const sign = isIncome ? '+' : isTransfer ? '' : '−';

  return (
    <button
      type="button"
      onClick={() => onEdit(tx)}
      className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-100/80 dark:hover:bg-slate-800/60 transition-colors text-right group active:scale-[0.99]"
    >
      <IconBadge icon={iconName} color={iconColor} size="md" />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
            {tx.title || tx.category}
          </span>
          {isTransfer && (
            <span className="shrink-0 inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <ArrowLeftRight className="w-2.5 h-2.5" />
              انتقال
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="truncate">{tx.category}</span>
          {tx.target && (
            <span className="inline-flex items-center gap-1 truncate max-w-[140px]">
              <Store className="w-3 h-3 shrink-0 opacity-70" />
              {tx.target}
            </span>
          )}
          {tx.account && (
            <span className="hidden sm:inline-flex items-center gap-1 truncate">
              <CreditCard className="w-3 h-3 shrink-0 opacity-70" />
              {tx.account}
            </span>
          )}
        </div>
      </div>

      <div className="text-left shrink-0">
        <div className={`text-sm font-extrabold tabular-nums ${amountColor}`} dir="ltr">
          {sign} {formatMoney(tx.amount)}
        </div>
        <div className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums mt-0.5">
          {toFaDigits(tx.time || '')}
        </div>
      </div>
    </button>
  );
}
