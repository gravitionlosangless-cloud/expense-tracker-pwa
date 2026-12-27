import { memo } from 'react';
import { ArrowLeftRight, CreditCard, Store } from 'lucide-react';
import { TRANSACTION_TYPES } from '../data/defaults';
import { formatMoney, toFaDigits } from '../utils/persianNumbers';
import { IconBadge } from './IconBadge';

export const TransactionItem = memo(function TransactionItem({ tx, categories = [], onEdit }) {
  const cat = categories.find((c) => c.name === tx.category);
  const iconName = cat?.icon || (tx.type === TRANSACTION_TYPES.TRANSFER ? 'ArrowLeftRight' : 'Tag');
  const iconColor =
    cat?.color ||
    (tx.type === TRANSACTION_TYPES.INCOME
      ? '#d4d4d8'
      : tx.type === TRANSACTION_TYPES.TRANSFER
      ? '#6f9bea'
      : '#ee6a3c');

  const isIncome = tx.type === TRANSACTION_TYPES.INCOME;
  const isTransfer = tx.type === TRANSACTION_TYPES.TRANSFER;

  const amountColor = isIncome
    ? 'text-[#0a0a0b] dark:text-[#f5f5f4]'
    : isTransfer
    ? 'text-[#4a7cd6] dark:text-[#6f9bea]'
    : 'text-[#e05a2d] dark:text-[#ee6a3c]';

  const sign = isIncome ? '+' : isTransfer ? '' : '−';

  return (
    <button
      type="button"
      onClick={() => onEdit(tx)}
      className="w-full flex items-center gap-3 p-3 rounded-[13px] hover:bg-black/[0.035] dark:hover:bg-white/[0.035] transition-colors text-right group active:scale-[0.995]"
    >
      <IconBadge icon={iconName} color={iconColor} size="md" />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#0a0a0b] dark:text-[#f5f5f4] truncate">
            {tx.title || tx.category}
          </span>
          {isTransfer && (
            <span className="shrink-0 inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-[#6f9bea]/12 text-[#4a7cd6] dark:text-[#6f9bea] border border-[#6f9bea]/20">
              <ArrowLeftRight className="w-2.5 h-2.5" />
              انتقال
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-1 text-[11px] text-[#686870] dark:text-[#8e8e96]">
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
        <div className={`text-sm font-bold tabular-nums ${amountColor}`} dir="ltr">
          {sign} {formatMoney(tx.amount)}
        </div>
        <div className="text-[10px] text-[#8e8e96] dark:text-[#686870] tabular-nums mt-0.5">
          {toFaDigits(tx.time || '')}
        </div>
      </div>
    </button>
  );
});
