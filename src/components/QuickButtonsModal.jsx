import { memo, useEffect, useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { COLOR_OPTIONS, ICON_OPTIONS, TRANSACTION_TYPES } from '../data/defaults';
import { formatMoney, formatMoneyInput, parseNumericInput } from '../utils/persianNumbers';
import { DynamicIcon, IconBadge } from './IconBadge';

export const QuickButtonsModal = memo(function QuickButtonsModal({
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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[88vh] overflow-y-auto rounded-t-[24px] sm:rounded-[20px] bg-white dark:bg-[#101012] border-t sm:border border-black/10 dark:border-white/[0.09] shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-white dark:bg-[#101012] border-b border-black/[0.07] dark:border-white/[0.07]">
          <h3 className="text-base font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">
            مدیریت دکمه‌های ثبت سریع
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-[10px] text-[#7b7b84] hover:bg-black/5 dark:hover:bg-white/[0.06]"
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
                className="w-full flex items-center justify-center gap-2 py-3 rounded-[12px] border border-dashed border-black/20 dark:border-[#3a3a42] text-[#0a0a0b] dark:text-[#f5f5f4] text-sm font-semibold hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors"
              >
                <Plus className="w-4 h-4" />
                افزودن دکمه سریع جدید
              </button>

              {quickButtons.length === 0 ? (
                <p className="text-center text-sm text-[#7b7b84] py-6">
                  هنوز دکمه سریعی تعریف نشده است.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {quickButtons.map((btn) => (
                    <div
                      key={btn.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-[14px] border border-black/[0.08] dark:border-[#1d1d21] bg-white dark:bg-[#121215]"
                    >
                      <button
                        type="button"
                        onClick={() => startEdit(btn)}
                        className="flex-1 flex items-center gap-3 text-right min-w-0"
                      >
                        <IconBadge icon={btn.icon} color={btn.color} size="sm" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] truncate">
                            {btn.title}
                          </div>
                          <div className="text-xs text-[#7b7b84] tabular-nums">
                            {formatMoney(btn.amount, true)} • {btn.category}
                          </div>
                        </div>
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(btn)}
                          className="px-2.5 py-1.5 rounded-[8px] text-xs font-semibold text-[#686870] dark:text-[#97979f] hover:bg-black/5 dark:hover:bg-white/[0.06]"
                        >
                          ویرایش
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(btn.id)}
                          className="p-1.5 rounded-[8px] text-[#686870] dark:text-[#97979f] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4] hover:bg-black/5 dark:hover:bg-white/[0.06]"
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
                  <label className="block text-xs font-medium text-[#7b7b84] mb-1">
                    عنوان دکمه
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="مثلاً: قهوه"
                    className="w-full px-3 py-2 rounded-[10px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] text-[#0a0a0b] dark:text-[#f5f5f4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#7b7b84] mb-1">
                    مبلغ (تومان)
                  </label>
                  <input
                    required
                    inputMode="numeric"
                    value={amountRaw}
                    onChange={(e) => setAmountRaw(formatMoneyInput(e.target.value))}
                    placeholder="۱۴۰,۰۰۰"
                    dir="ltr"
                    className="w-full px-3 py-2 rounded-[10px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] text-[#0a0a0b] dark:text-[#f5f5f4] tabular-nums text-left"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#7b7b84] mb-1">
                    نوع تراکنش
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-3 py-2 rounded-[10px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] text-[#0a0a0b] dark:text-[#f5f5f4]"
                  >
                    <option value="هزینه">هزینه</option>
                    <option value="درآمد">درآمد</option>
                    <option value="کارت‌به‌کارت">کارت‌به‌کارت</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#7b7b84] mb-1">
                    دسته‌بندی
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-[10px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] text-[#0a0a0b] dark:text-[#f5f5f4]"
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
                  <label className="block text-xs font-medium text-[#7b7b84] mb-1">
                    مقصد / فروشگاه
                  </label>
                  <input
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    placeholder="مثلاً: کافه"
                    className="w-full px-3 py-2 rounded-[10px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] text-[#0a0a0b] dark:text-[#f5f5f4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#7b7b84] mb-1">
                    حساب / کارت
                  </label>
                  <select
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    className="w-full px-3 py-2 rounded-[10px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] text-[#0a0a0b] dark:text-[#f5f5f4]"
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
                <label className="block text-xs font-medium text-[#7b7b84] mb-1.5">
                  آیکون
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ICON_OPTIONS.slice(0, 14).map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setIcon(name)}
                      className={`p-2 rounded-[9px] border transition-all ${
                        icon === name
                          ? 'border-[#0a0a0b] dark:border-[#f5f5f4] bg-black/[0.07] dark:bg-white/[0.1] text-[#0a0a0b] dark:text-[#f5f5f4]'
                          : 'border-black/10 dark:border-[#222227] text-[#7b7b84]'
                      }`}
                    >
                      <DynamicIcon name={name} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#7b7b84] mb-1.5">
                  رنگ
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        color === c ? 'scale-110 ring-2 ring-offset-2 ring-black/50 ring-offset-white dark:ring-white/70 dark:ring-offset-[#101012]' : ''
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
                  className="flex-1 py-2.5 rounded-[10px] bg-black/[0.05] dark:bg-[#1a1a1e] text-[#3f3f46] dark:text-[#c9c9cd] text-sm font-semibold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="btn-primary-adex flex-1 py-2.5 rounded-[10px] text-sm font-bold flex items-center justify-center gap-1.5"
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
});
