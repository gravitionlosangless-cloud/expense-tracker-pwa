import { useEffect, useMemo, useState } from 'react';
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
    activeClass: 'bg-rose-500 text-white shadow-lg shadow-rose-500/25'
  },
  {
    value: TRANSACTION_TYPES.INCOME,
    label: 'درآمد',
    icon: ArrowDownLeft,
    activeClass: 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25'
  },
  {
    value: TRANSACTION_TYPES.TRANSFER,
    label: 'کارت‌به‌کارت',
    icon: ArrowLeftRight,
    activeClass: 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
  }
];

const QUICK_AMOUNTS = [
  { label: '+۵۰ ه', add: 50000 },
  { label: '+۱۰۰ ه', add: 100000 },
  { label: '+۲۵۰ ه', add: 250000 },
  { label: '+۵۰۰ ه', add: 500000 },
  { label: '+۱ م', add: 1000000 }
];

export function TransactionModal({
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
        color: selectedCat?.color || '#10b981'
      });
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-[28px] sm:rounded-3xl bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-700/80 shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle bar on mobile */}
        <div className="sm:hidden flex justify-center pt-2.5">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {editingTx ? 'ویرایش تراکنش' : 'ثبت تراکنش جدید'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Type Switcher */}
          <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80">
            {TYPE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = type === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setType(opt.value)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    active
                      ? opt.activeClass
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Amount */}
          <div className="rounded-2xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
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
                className="w-full bg-transparent text-3xl font-extrabold text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600 outline-none tabular-nums text-left dir-ltr"
                dir="ltr"
              />
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                تومان
              </span>
            </div>
            {words && (
              <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 min-h-[1rem]">
                {words}
              </p>
            )}
            <div className="flex items-center gap-1.5 mt-3 overflow-x-auto no-scrollbar">
              {QUICK_AMOUNTS.map((qa) => (
                <button
                  key={qa.label}
                  type="button"
                  onClick={() => handleAddAmount(qa.add)}
                  className="shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-white dark:bg-slate-700/80 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-emerald-600 transition-colors tabular-nums"
                >
                  {qa.label}
                </button>
              ))}
              {amountRaw && (
                <button
                  type="button"
                  onClick={() => setAmountRaw('')}
                  className="shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  پاک کردن
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800/50">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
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
              className="w-full px-3.5 py-2.5 rounded-2xl text-sm border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-800/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 text-slate-900 dark:text-white"
            />
            {!editingTx && recentTitles.length > 0 && !title && (
              <div className="flex items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar">
                {recentTitles.slice(0, 6).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTitle(t)}
                    className="shrink-0 px-2.5 py-1 rounded-lg text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Categories Grid */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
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
                    className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-2xl border text-center transition-all ${
                      active
                        ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/40 shadow-sm'
                        : 'border-slate-200/80 dark:border-slate-700/70 bg-white/60 dark:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                    >
                      <DynamicIcon name={cat.icon} className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200 line-clamp-1">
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
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                {targetLabel}
              </label>
              <input
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder={targetPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-2xl text-sm border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-800/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                حساب / کارت مبدأ
              </label>
              <select
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl text-sm border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 text-slate-900 dark:text-white"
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
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                ساعت
              </label>
              <div className="relative">
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl text-sm border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-800/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 text-slate-900 dark:text-white tabular-nums"
                />
                <Clock className="w-4 h-4 text-slate-400 pointer-events-none hidden" />
              </div>
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              یادداشت (اختیاری)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="توضیحات بیشتر درباره این تراکنش..."
              className="w-full px-3.5 py-2.5 rounded-2xl text-sm border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-800/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 text-slate-900 dark:text-white resize-none"
            />
          </div>

          {/* Optional save as quick button */}
          {!editingTx && (
            <button
              type="button"
              onClick={() => setAlsoQuickAdd((v) => !v)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl border text-xs font-semibold transition-all ${
                alsoQuickAdd
                  ? 'border-amber-400 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                افزودن همزمان به دکمه‌های ثبت سریع
              </span>
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                  alsoQuickAdd
                    ? 'bg-amber-500 border-amber-500 text-white'
                    : 'border-slate-300 dark:border-slate-600'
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
                  className="px-4 py-3 rounded-2xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition-colors flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  تأیید حذف
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors"
                  title="حذف تراکنش"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )
            )}
            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-bold shadow-lg shadow-emerald-600/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              {editingTx ? 'ذخیره تغییرات' : 'ثبت تراکنش'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
