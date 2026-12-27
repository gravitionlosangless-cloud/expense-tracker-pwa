import { memo, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  Clock,
  Trash2,
  X,
  Zap
} from 'lucide-react';
import { TRANSACTION_TYPES, generateId } from '../data/defaults';
import {
  currentTimeStr,
  jalaliStrToGregorianStr,
  todayJalaliStr
} from '../utils/jalali';
import {
  amountToPersianToman,
  formatMoneyInput,
  parseNumericInput,
  toEnDigits
} from '../utils/persianNumbers';
import { DynamicIcon } from './IconBadge';
import { JalaliDatePicker } from './JalaliDatePicker';

const TYPE_OPTIONS = [
  {
    value: TRANSACTION_TYPES.EXPENSE,
    label: 'هزینه',
    icon: ArrowUpRight,
    activeClass: 'bg-[#0a0a0b] text-[#f5f5f4] dark:bg-[#f5f5f4] dark:text-[#0a0a0b]'
  },
  {
    value: TRANSACTION_TYPES.INCOME,
    label: 'درآمد',
    icon: ArrowDownLeft,
    activeClass: 'bg-[#0a0a0b] text-[#f5f5f4] dark:bg-[#f5f5f4] dark:text-[#0a0a0b]'
  },
  {
    value: TRANSACTION_TYPES.TRANSFER,
    label: 'کارت‌به‌کارت',
    icon: ArrowLeftRight,
    activeClass: 'bg-[#0a0a0b] text-[#f5f5f4] dark:bg-[#f5f5f4] dark:text-[#0a0a0b]'
  }
];

const QUICK_AMOUNTS = [
  { label: '+۵۰,۰۰۰', add: 50000 },
  { label: '+۱۰۰,۰۰۰', add: 100000 },
  { label: '+۲۵۰,۰۰۰', add: 250000 },
  { label: '+۵۰۰,۰۰۰', add: 500000 },
  { label: '+۱,۰۰۰,۰۰۰', add: 1000000 }
];

export const TransactionModal = memo(function TransactionModal({
  open,
  onClose,
  onSave,
  onDelete,
  onSaveQuickButton,
  editingTx = null,
  categories = [],
  accounts = [],
  recentTitles = []
}) {
  const [type, setType] = useState(TRANSACTION_TYPES.EXPENSE);
  const [amountRaw, setAmountRaw] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [target, setTarget] = useState('');
  const [account, setAccount] = useState('');
  const [jalaliDate, setJalaliDate] = useState(todayJalaliStr());
  const [time, setTime] = useState(currentTimeStr());
  const [note, setNote] = useState('');
  const [alsoQuickAdd, setAlsoQuickAdd] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setConfirmDelete(false);
    setAlsoQuickAdd(false);

    if (editingTx) {
      setType(editingTx.type || TRANSACTION_TYPES.EXPENSE);
      setAmountRaw(editingTx.amount ? formatMoneyInput(String(editingTx.amount)) : '');
      setTitle(editingTx.title || '');
      setCategory(editingTx.category || '');
      setTarget(editingTx.target || '');
      setAccount(editingTx.account || accounts[0] || '');
      setJalaliDate(editingTx.jalaliDate || todayJalaliStr());
      setTime(editingTx.time || currentTimeStr());
      setNote(editingTx.note || '');
    } else {
      setType(TRANSACTION_TYPES.EXPENSE);
      setAmountRaw('');
      setTitle('');
      const firstExp = categories.find((c) => c.type === TRANSACTION_TYPES.EXPENSE);
      setCategory(firstExp ? firstExp.name : 'سایر');
      setTarget('');
      setAccount(accounts[0] || '');
      setJalaliDate(todayJalaliStr());
      setTime(currentTimeStr());
      setNote('');
    }
  }, [open, editingTx, categories, accounts]);

  const filteredCategories = useMemo(() => {
    const list = categories.filter((c) => c.type === type);
    return list.length > 0 ? list : categories;
  }, [categories, type]);

  useEffect(() => {
    if (!open || editingTx) return;
    const stillValid = filteredCategories.some((c) => c.name === category);
    if (!stillValid && filteredCategories.length > 0) {
      setCategory(filteredCategories[0].name);
    }
  }, [type, filteredCategories, open, editingTx, category]);

  if (!open) return null;

  const numericAmount = parseNumericInput(amountRaw);
  const words = amountToPersianToman(numericAmount);

  const targetLabel =
    type === TRANSACTION_TYPES.TRANSFER
      ? 'نام گیرنده کارت‌به‌کارت'
      : type === TRANSACTION_TYPES.INCOME
      ? 'منبع درآمد / پرداخت‌کننده'
      : 'محل خرج / نام فروشگاه';

  const targetPlaceholder =
    type === TRANSACTION_TYPES.TRANSFER
      ? 'مثلاً: علی رضایی'
      : type === TRANSACTION_TYPES.INCOME
      ? 'مثلاً: شرکت، کارفرما'
      : 'مثلاً: دیجی‌کالا، کافه لمیز، اسنپ';

  const handleAddAmount = (delta) => {
    const next = numericAmount + delta;
    setAmountRaw(formatMoneyInput(String(next)));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (numericAmount <= 0) {
      setError('لطفاً مبلغ تراکنش را به تومان وارد کنید.');
      return;
    }

    const finalTitle = title.trim() || target.trim() || category || type;
    const selectedCat = categories.find((c) => c.name === category);
    const tx = {
      id: editingTx ? editingTx.id : generateId(),
      jalaliDate: jalaliDate || todayJalaliStr(),
      gregorianDate: jalaliStrToGregorianStr(jalaliDate || todayJalaliStr()),
      time: toEnDigits(time || currentTimeStr()),
      type,
      title: finalTitle,
      category: category || (type === TRANSACTION_TYPES.TRANSFER ? 'کارت‌به‌کارت' : 'سایر'),
      amount: numericAmount,
      target: target.trim(),
      account: account || accounts[0] || '',
      note: note.trim(),
      createdAt: editingTx ? editingTx.createdAt : new Date().toISOString()
    };

    onSave(tx, Boolean(editingTx));

    if (!editingTx && alsoQuickAdd && onSaveQuickButton) {
      onSaveQuickButton({
        id: 'qb-' + Date.now().toString(36),
        title: finalTitle.slice(0, 18),
        amount: numericAmount,
        type,
        category: tx.category,
        target: tx.target,
        account: tx.account,
        icon: selectedCat?.icon || 'Tag',
        color: selectedCat?.color || '#a1a1aa'
      });
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-[24px] sm:rounded-[20px] bg-white dark:bg-[#101012] border-t sm:border border-black/10 dark:border-white/[0.09] shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden flex justify-center pt-2.5">
          <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20" />
        </div>

        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-white dark:bg-[#101012] border-b border-black/[0.07] dark:border-white/[0.07]">
          <h3 className="text-base font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">
            {editingTx ? 'ویرایش تراکنش' : 'ثبت تراکنش جدید'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-[10px] text-[#7b7b84] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4] hover:bg-black/5 dark:hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Type Switcher */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[13px] bg-black/[0.045] dark:bg-[#121215] border border-black/[0.08] dark:border-[#1d1d21]">
            {TYPE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = type === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setType(opt.value)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-[9px] text-xs sm:text-sm font-bold transition-all ${
                    active
                      ? opt.activeClass
                      : 'text-[#686870] dark:text-[#8e8e96] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Amount */}
          <div className="rounded-[16px] p-4 bg-black/[0.025] dark:bg-[#141417] border border-black/10 dark:border-white/[0.07]">
            <label className="block text-xs font-medium text-[#7b7b84] mb-1">
              مبلغ (به تومان)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                inputMode="numeric"
                autoFocus={!editingTx}
                value={amountRaw}
                onChange={(e) => {
                  setAmountRaw(formatMoneyInput(e.target.value));
                  setError('');
                }}
                placeholder="۰"
                className="w-full bg-transparent text-3xl font-bold text-[#0a0a0b] dark:text-[#f5f5f4] placeholder:text-black/20 dark:placeholder:text-white/15 outline-none tabular-nums text-left"
                dir="ltr"
              />
              <span className="text-sm font-semibold text-[#7b7b84] shrink-0">
                تومان
              </span>
            </div>
            {words && (
              <p className="mt-2 text-xs font-medium text-[#686870] dark:text-[#97979f] min-h-[1rem]">
                {words}
              </p>
            )}
            <div className="flex items-center gap-1.5 mt-3 overflow-x-auto no-scrollbar">
              {QUICK_AMOUNTS.map((qa) => (
                <button
                  key={qa.label}
                  type="button"
                  onClick={() => handleAddAmount(qa.add)}
                  className="shrink-0 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold bg-black/[0.04] dark:bg-[#1a1a1e] border border-black/[0.08] dark:border-[#2d2d33] text-[#3f3f46] dark:text-[#c9c9cd] hover:border-black/30 dark:hover:border-[#52525b] transition-colors tabular-nums"
                >
                  {qa.label}
                </button>
              ))}
              {amountRaw && (
                <button
                  type="button"
                  onClick={() => setAmountRaw('')}
                  className="shrink-0 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold text-[#686870] dark:text-[#97979f] hover:bg-black/5 dark:hover:bg-white/[0.06]"
                >
                  پاک کردن
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="text-xs font-semibold text-[#0a0a0b] dark:text-[#f5f5f4] bg-black/[0.05] dark:bg-white/[0.07] px-3 py-2 rounded-[10px] border border-black/15 dark:border-white/15">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-[#686870] dark:text-[#97979f] mb-1.5">
              عنوان تراکنش
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                type === TRANSACTION_TYPES.TRANSFER
                  ? 'مثلاً: تسویه، شارژ کارت، سهم دوستان'
                  : type === TRANSACTION_TYPES.INCOME
                  ? 'مثلاً: حقوق، دستمزد پروژه'
                  : 'مثلاً: قهوه، ناهار، خرید سوپرمارکت'
              }
              className="w-full px-3.5 py-2.5 rounded-[12px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] focus:outline-none focus:border-black/35 dark:focus:border-[#52525b] text-[#0a0a0b] dark:text-[#f5f5f4]"
            />
            {!editingTx && recentTitles.length > 0 && !title && (
              <div className="flex items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar">
                {recentTitles.slice(0, 6).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTitle(t)}
                    className="shrink-0 px-2.5 py-1 rounded-[8px] text-[11px] bg-black/[0.04] dark:bg-[#161619] border border-black/[0.06] dark:border-[#1d1d21] text-[#686870] dark:text-[#97979f] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4] transition-colors"
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Categories Grid */}
          <div>
            <label className="block text-xs font-medium text-[#686870] dark:text-[#97979f] mb-1.5">
              دسته‌بندی
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto p-0.5">
              {filteredCategories.map((cat) => {
                const active = category === cat.name;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.name)}
                    className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-[12px] border text-center transition-all ${
                      active
                        ? 'border-[#0a0a0b] dark:border-[#f5f5f4] bg-black/[0.06] dark:bg-white/[0.09] shadow-sm'
                        : 'border-black/[0.08] dark:border-[#1d1d21] bg-white dark:bg-[#121215] hover:border-black/25 dark:hover:border-[#3a3a42]'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-[9px] flex items-center justify-center"
                      style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                    >
                      <DynamicIcon name={cat.icon} className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-medium text-[#3f3f46] dark:text-[#e4e4e7] line-clamp-1">
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target & Account */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#686870] dark:text-[#97979f] mb-1.5">
                {targetLabel}
              </label>
              <input
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder={targetPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-[12px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] focus:outline-none focus:border-black/35 dark:focus:border-[#52525b] text-[#0a0a0b] dark:text-[#f5f5f4]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#686870] dark:text-[#97979f] mb-1.5">
                حساب / کارت مبدأ
              </label>
              <select
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[12px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] focus:outline-none focus:border-black/35 dark:focus:border-[#52525b] text-[#0a0a0b] dark:text-[#f5f5f4]"
              >
                {accounts.map((acc) => (
                  <option key={acc} value={acc}>
                    {acc}
                  </option>
                ))}
                {account && !accounts.includes(account) && (
                  <option value={account}>{account}</option>
                )}
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <JalaliDatePicker
              label="تاریخ (شمسی)"
              value={jalaliDate}
              onChange={setJalaliDate}
            />
            <div>
              <label className="block text-xs font-medium text-[#686870] dark:text-[#97979f] mb-1.5">
                ساعت
              </label>
              <div className="relative">
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[12px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] focus:outline-none focus:border-black/35 dark:focus:border-[#52525b] text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums"
                />
                <Clock className="w-4 h-4 text-[#7b7b84] pointer-events-none hidden" />
              </div>
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-medium text-[#686870] dark:text-[#97979f] mb-1.5">
              یادداشت (اختیاری)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="توضیحات بیشتر درباره این تراکنش..."
              className="w-full px-3.5 py-2.5 rounded-[12px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] focus:outline-none focus:border-black/35 dark:focus:border-[#52525b] text-[#0a0a0b] dark:text-[#f5f5f4] resize-none"
            />
          </div>

          {/* Optional save as quick button */}
          {!editingTx && (
            <button
              type="button"
              onClick={() => setAlsoQuickAdd((v) => !v)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[12px] border text-xs font-semibold transition-all ${
                alsoQuickAdd
                  ? 'border-black/20 dark:border-white/20 bg-black/[0.05] dark:bg-white/[0.08] text-[#0a0a0b] dark:text-[#f5f5f4]'
                  : 'border-black/10 dark:border-[#1d1d21] text-[#686870] dark:text-[#97979f] hover:bg-black/[0.03] dark:hover:bg-[#121215]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#686870] dark:text-[#97979f]" />
                افزودن همزمان به دکمه‌های ثبت سریع
              </span>
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                  alsoQuickAdd
                    ? 'bg-[#0a0a0b] border-[#0a0a0b] text-[#f5f5f4] dark:bg-[#f5f5f4] dark:border-[#f5f5f4] dark:text-[#0a0a0b]'
                    : 'border-black/20 dark:border-[#3a3a42]'
                }`}
              >
                {alsoQuickAdd && <Check className="w-3 h-3" />}
              </span>
            </button>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2.5 pt-2 pb-safe">
            {editingTx && onDelete && (
              confirmDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(editingTx.id);
                    onClose();
                  }}
                  className="px-4 py-3 rounded-[12px] bg-[#0a0a0b] text-[#f5f5f4] dark:bg-[#f5f5f4] dark:text-[#0a0a0b] text-sm font-bold hover:opacity-90 transition-opacity flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  تأیید حذف
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="p-3 rounded-[12px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/10 dark:border-white/10 text-[#686870] dark:text-[#97979f] hover:bg-black/[0.06] dark:hover:bg-white/[0.09] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4] transition-colors"
                  title="حذف تراکنش"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )
            )}
            <button
              type="submit"
              className="btn-primary-adex flex-1 py-3 px-4 rounded-[12px] text-sm font-bold flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              {editingTx ? 'ذخیره تغییرات' : 'ثبت تراکنش'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});
