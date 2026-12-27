import { useEffect, useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { COLOR_OPTIONS, ICON_OPTIONS, TRANSACTION_TYPES } from '../data/defaults';
import { formatMoney, formatMoneyInput, parseNumericInput } from '../utils/persianNumbers';
import { DynamicIcon, IconBadge } from './IconBadge';

export function QuickButtonsModal({
  open,
  onClose,
  quickButtons,
  onChange,
  categories,
  accounts
}) {
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [amountRaw, setAmountRaw] = useState('');
  const [type, setType] = useState(TRANSACTION_TYPES.EXPENSE);
  const [category, setCategory] = useState('');
  const [target, setTarget] = useState('');
  const [account, setAccount] = useState('');
  const [icon, setIcon] = useState('Coffee');
  const [color, setColor] = useState(COLOR_OPTIONS[0]);

  useEffect(() => {
    if (!open) {
      setFormOpen(false);
      setEditingId(null);
    }
  }, [open]);

  if (!open) return null;

  const startNew = () => {
    setEditingId(null);
    setTitle('');
    setAmountRaw('');
    setType(TRANSACTION_TYPES.EXPENSE);
    const firstCat = categories.find((c) => c.type === TRANSACTION_TYPES.EXPENSE) || categories[0];
    setCategory(firstCat?.name || 'سایر');
    setTarget('');
    setAccount(accounts[0] || '');
    setIcon(firstCat?.icon || 'Coffee');
    setColor(firstCat?.color || COLOR_OPTIONS[0]);
    setFormOpen(true);
  };

  const startEdit = (btn) => {
    setEditingId(btn.id);
    setTitle(btn.title || '');
    setAmountRaw(btn.amount ? formatMoneyInput(String(btn.amount)) : '');
    setType(btn.type || TRANSACTION_TYPES.EXPENSE);
    setCategory(btn.category || '');
    setTarget(btn.target || '');
    setAccount(btn.account || accounts[0] || '');
    setIcon(btn.icon || 'Tag');
    setColor(btn.color || COLOR_OPTIONS[0]);
    setFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const amount = parseNumericInput(amountRaw);
    if (!title.trim() || amount <= 0) return;

    const item = {
      id: editingId || 'qb-' + Date.now().toString(36),
      title: title.trim(),
      amount,
      type,
      category: category || 'سایر',
      target: target.trim(),
      account: account || accounts[0] || '',
      icon,
      color
    };

    if (editingId) {
      onChange(quickButtons.map((b) => (b.id === editingId ? item : b)));
    } else {
      onChange([...quickButtons, item]);
    }
    setFormOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id) => {
    onChange(quickButtons.filter((b) => b.id !== id));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[88vh] overflow-y-auto rounded-t-[28px] sm:rounded-3xl bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-700 shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            مدیریت دکمه‌های ثبت سریع
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!formOpen ? (
            <>
              <button
                type="button"
                onClick={startNew}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-emerald-400/70 text-emerald-700 dark:text-emerald-400 text-sm font-bold hover:bg-emerald-500/10 transition-colors"
              >
                <Plus className="w-4 h-4" />
                افزودن دکمه سریع جدید
              </button>

              {quickButtons.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-6">
                  هنوز دکمه سریعی تعریف نشده است.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {quickButtons.map((btn) => (
                    <div
                      key={btn.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-800/50"
                    >
                      <button
                        type="button"
                        onClick={() => startEdit(btn)}
                        className="flex-1 flex items-center gap-3 text-right min-w-0"
                      >
                        <IconBadge icon={btn.icon} color={btn.color} size="sm" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                            {btn.title}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {formatMoney(btn.amount, true)} • {btn.category}
                          </div>
                        </div>
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(btn)}
                          className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700"
                        >
                          ویرایش
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(btn.id)}
                          className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    عنوان دکمه
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="مثلاً: قهوه"
                    className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    مبلغ (تومان)
                  </label>
                  <input
                    required
                    inputMode="numeric"
                    value={amountRaw}
                    onChange={(e) => setAmountRaw(formatMoneyInput(e.target.value))}
                    placeholder="۱۴۰,۰۰۰"
                    dir="ltr"
                    className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums text-left"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    نوع تراکنش
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="هزینه">هزینه</option>
                    <option value="درآمد">درآمد</option>
                    <option value="کارت‌به‌کارت">کارت‌به‌کارت</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    دسته‌بندی
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    مقصد / فروشگاه
                  </label>
                  <input
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    placeholder="مثلاً: کافه"
                    className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    حساب / کارت
                  </label>
                  <select
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {accounts.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  آیکون
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ICON_OPTIONS.slice(0, 14).map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setIcon(name)}
                      className={`p-2 rounded-xl border transition-all ${
                        icon === name
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      <DynamicIcon name={name} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  رنگ
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        color === c ? 'scale-110 ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-semibold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  ذخیره
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
