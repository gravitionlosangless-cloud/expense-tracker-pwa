import { memo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudUpload,
  CreditCard,
  Database,
  ExternalLink,
  Moon,
  Plus,
  RefreshCw,
  Smartphone,
  Sun,
  Tag,
  Trash2,
  Upload,
  Zap
} from 'lucide-react';
import { COLOR_OPTIONS, ICON_OPTIONS, TRANSACTION_TYPES } from '../data/defaults';
import { exportJsonBackup, exportToCSV, exportToExcel } from '../services/exportService';
import { sheetsApi } from '../services/sheetsApi';
import { toFaDigits } from '../utils/persianNumbers';
import { DynamicIcon, IconBadge } from '../components/IconBadge';

export const SettingsView = memo(function SettingsView({
  scriptUrl,
  onSaveScriptUrl,
  sheetMeta,
  lastSync,
  pendingCount,
  isSyncing,
  onPullFromSheet,
  onPushAllToSheet,
  onRebuildReport,
  theme,
  onToggleTheme,
  categories,
  onCategoriesChange,
  accounts,
  onAccountsChange,
  onOpenQuickButtons,
  transactions,
  onImportBackup,
  onLoadSampleData,
  onClearAllData,
  deferredInstallPrompt,
  onTriggerInstall,
  onNotify
}) {
  const [urlInput, setUrlInput] = useState(scriptUrl || '');
  const [testing, setTesting] = useState(false);

  const [newAccount, setNewAccount] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState(TRANSACTION_TYPES.EXPENSE);
  const [newCatIcon, setNewCatIcon] = useState('Tag');
  const [newCatColor, setNewCatColor] = useState(COLOR_OPTIONS[0]);
  const [confirmReset, setConfirmReset] = useState(false);

  const fileInputRef = useRef(null);

  const handleTestAndSave = async () => {
    const clean = urlInput.trim();
    if (!clean) {
      onSaveScriptUrl('');
      onNotify('لینک گوگل شیت پاک شد. اپ در حالت ذخیره محلی کار می‌کند.', 'info');
      return;
    }
    if (!sheetsApi.isValidUrl(clean)) {
      onNotify('لینک باید با https://script.google.com/ شروع و به /exec ختم شود.', 'error');
      return;
    }
    setTesting(true);
    try {
      const res = await sheetsApi.ping(clean);
      onSaveScriptUrl(clean, res.spreadsheetUrl, res.spreadsheetName);
      onNotify(`اتصال برقرار شد (${res.spreadsheetName || 'گوگل شیت'})`);
    } catch (err) {
      onNotify(err.message || 'خطا در برقراری ارتباط با گوگل شیت', 'error');
    } finally {
      setTesting(false);
    }
  };

  const handleAddAccount = (e) => {
    e.preventDefault();
    const clean = newAccount.trim();
    if (!clean || accounts.includes(clean)) return;
    onAccountsChange([...accounts, clean]);
    setNewAccount('');
    onNotify('حساب جدید اضافه شد');
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    const clean = newCatName.trim();
    if (!clean) return;
    if (categories.some((c) => c.name === clean && c.type === newCatType)) {
      onNotify('این دسته‌بندی قبلاً ثبت شده است', 'error');
      return;
    }
    onCategoriesChange([
      ...categories,
      {
        id: 'cat-' + Date.now().toString(36),
        name: clean,
        type: newCatType,
        icon: newCatIcon,
        color: newCatColor
      }
    ]);
    setNewCatName('');
    onNotify('دسته‌بندی جدید اضافه شد');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImportBackup(parsed);
      } catch {
        onNotify('فایل پشتیبان نامعتبر است', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const lastSyncLabel = lastSync
    ? new Date(lastSync).toLocaleString('fa-IR')
    : 'هنوز همگام‌سازی نشده';

  return (
    <div className="space-y-5">
      <div className="animate-rise">
        <h2 className="text-xl font-bold tracking-tight">
          <span className="text-[#7b7b84]">تنظیمات و</span>{' '}
          <span className="text-[#0a0a0b] dark:text-[#f5f5f4]">اتصال‌ها</span>
        </h2>
        <p className="text-xs text-[#686870] dark:text-[#8e8e96] mt-1">
          مدیریت اتصال گوگل شیت، دسته‌بندی‌ها، کارت‌ها و پشتیبان‌گیری
        </p>
      </div>

      {/* Google Sheets Connection */}
      <section className="glass-card rounded-[18px] p-4 sm:p-5 space-y-4 animate-rise delay-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-black/[0.05] dark:bg-white/[0.07] border border-black/[0.07] dark:border-white/[0.09] text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">
                اتصال به Google Sheets
              </h3>
              <p className="text-[11px] text-[#7b7b84] mt-0.5">
                {scriptUrl ? `متصل • آخرین همگام‌سازی: ${lastSyncLabel}` : 'فعلاً فقط روی حافظه گوشی/مرورگر ذخیره می‌شود'}
              </p>
            </div>
          </div>
          {sheetMeta?.url && (
            <a
              href={sheetMeta.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] border border-black/10 dark:border-[#2d2d33] bg-black/[0.03] dark:bg-[#121215] text-[#0a0a0b] dark:text-[#f5f5f4] text-xs font-semibold hover:border-black/25 dark:hover:border-[#3a3a42] transition-colors"
            >
              باز کردن شیت
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-[#686870] dark:text-[#97979f]">
            لینک Web App مربوط به Google Apps Script
          </label>
          <input
            type="url"
            dir="ltr"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://script.google.com/macros/s/....../exec"
            className="w-full px-3.5 py-2.5 rounded-[12px] text-xs sm:text-sm border border-black/10 dark:border-[#222227] bg-white/90 dark:bg-[#121215] text-[#0a0a0b] dark:text-[#f5f5f4] text-left focus:outline-none focus:border-black/35 dark:focus:border-[#52525b]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTestAndSave}
            disabled={testing}
            className="btn-primary-adex inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] text-xs font-bold disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            {testing ? 'در حال بررسی...' : 'بررسی و ذخیره اتصال'}
          </button>

          {scriptUrl && (
            <>
              <button
                type="button"
                onClick={onPullFromSheet}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-[10px] border border-black/10 dark:border-[#2d2d33] bg-black/[0.03] dark:bg-[#121215] text-[#3f3f46] dark:text-[#c9c9cd] text-xs font-semibold hover:border-black/25 dark:hover:border-[#3a3a42] disabled:opacity-50"
              >
                <CloudDownload className="w-4 h-4" />
                دریافت از شیت
              </button>
              <button
                type="button"
                onClick={onPushAllToSheet}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-[10px] border border-black/10 dark:border-[#2d2d33] bg-black/[0.03] dark:bg-[#121215] text-[#3f3f46] dark:text-[#c9c9cd] text-xs font-semibold hover:border-black/25 dark:hover:border-[#3a3a42] disabled:opacity-50"
              >
                <CloudUpload className="w-4 h-4" />
                ارسال کامل به شیت
              </button>
              <button
                type="button"
                onClick={onRebuildReport}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-[10px] border border-black/10 dark:border-[#2d2d33] bg-black/[0.03] dark:bg-[#121215] text-[#3f3f46] dark:text-[#c9c9cd] text-xs font-semibold hover:border-black/25 dark:hover:border-[#3a3a42] disabled:opacity-50"
              >
                <RefreshCw className="w-4 h-4" />
                بازسازی گزارش شیت
              </button>
            </>
          )}
        </div>

        {pendingCount > 0 && (
          <div className="text-xs text-[#3f3f46] dark:text-[#c9c9cd] bg-black/[0.04] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 px-3 py-2 rounded-[10px]">
            {toFaDigits(pendingCount)} تغییر آفلاین در صف همگام‌سازی است و با اتصال اینترنت خودکار ارسال می‌شود.
          </div>
        )}
      </section>

      {/* Appearance & Quick Buttons & PWA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-rise delay-2">
        <section className="glass-card rounded-[18px] p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4]">ظاهر و میانبرها</h3>
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full flex items-center justify-between p-3 rounded-[12px] bg-black/[0.03] dark:bg-[#121215] border border-black/[0.08] dark:border-[#1d1d21] hover:border-black/20 dark:hover:border-[#3a3a42] transition-colors"
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold text-[#0a0a0b] dark:text-[#f5f5f4]">
              {theme === 'dark' ? <Moon className="w-4 h-4 text-[#686870] dark:text-[#97979f]" /> : <Sun className="w-4 h-4 text-[#686870]" />}
              {theme === 'dark' ? 'حالت تاریک فعال است' : 'حالت روشن فعال است'}
            </span>
            <span className="text-xs font-bold text-[#7b7b84]">تغییر</span>
          </button>

          <button
            type="button"
            onClick={onOpenQuickButtons}
            className="w-full flex items-center justify-between p-3 rounded-[12px] bg-black/[0.03] dark:bg-[#121215] border border-black/[0.08] dark:border-[#1d1d21] hover:border-black/20 dark:hover:border-[#3a3a42] transition-colors"
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold text-[#0a0a0b] dark:text-[#f5f5f4]">
              <Zap className="w-4 h-4 text-[#686870] dark:text-[#97979f]" />
              مدیریت دکمه‌های ثبت سریع
            </span>
            <span className="text-xs font-bold text-[#7b7b84]">ویرایش</span>
          </button>
        </section>

        <section className="glass-card rounded-[18px] p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#97979f]" />
            نصب روی گوشی (PWA)
          </h3>
          {deferredInstallPrompt ? (
            <button
              type="button"
              onClick={onTriggerInstall}
              className="btn-primary-adex w-full py-3 rounded-[12px] text-sm font-bold"
            >
              نصب اپلیکیشن جیب‌یار
            </button>
          ) : (
            <p className="text-xs leading-6 text-[#686870] dark:text-[#8e8e96]">
              در اندروید (کروم): منوی سه‌نقطه بالا را بزنید و گزینه{' '}
              <strong className="text-[#0a0a0b] dark:text-[#f5f5f4]">Add to Home screen / Install app</strong>{' '}
              را انتخاب کنید. در آیفون (سافاری): دکمه Share و سپس{' '}
              <strong className="text-[#0a0a0b] dark:text-[#f5f5f4]">Add to Home Screen</strong> را بزنید.
            </p>
          )}
        </section>
      </div>

      {/* Accounts / Cards Management */}
      <section className="glass-card rounded-[18px] p-4 sm:p-5 space-y-3.5 animate-rise delay-3">
        <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#686870] dark:text-[#97979f]" />
          مدیریت حساب‌ها و کارت‌های بانکی
        </h3>

        <form onSubmit={handleAddAccount} className="flex gap-2">
          <input
            value={newAccount}
            onChange={(e) => setNewAccount(e.target.value)}
            placeholder="مثلاً: کارت پاسارگاد"
            className="flex-1 px-3.5 py-2 rounded-[10px] text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#121215] text-[#0a0a0b] dark:text-[#f5f5f4] focus:outline-none focus:border-black/35 dark:focus:border-[#52525b]"
          />
          <button
            type="submit"
            className="btn-primary-adex px-4 py-2 rounded-[10px] text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            افزودن
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {accounts.map((acc) => (
            <div
              key={acc}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-[#121215] border border-black/[0.08] dark:border-[#1d1d21] text-xs font-semibold text-[#0a0a0b] dark:text-[#f5f5f4]"
            >
              <span>{acc}</span>
              {accounts.length > 1 && (
                <button
                  type="button"
                  onClick={() => onAccountsChange(accounts.filter((a) => a !== acc))}
                  className="text-[#7b7b84] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Categories Management */}
      <section className="glass-card rounded-[18px] p-4 sm:p-5 space-y-4 animate-rise delay-3">
        <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#686870] dark:text-[#97979f]" />
          مدیریت دسته‌بندی‌ها
        </h3>

        <form onSubmit={handleAddCategory} className="space-y-3 p-3.5 rounded-[14px] bg-black/[0.03] dark:bg-[#121215] border border-black/[0.07] dark:border-[#1d1d21]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="نام دسته‌بندی جدید..."
              className="sm:col-span-2 px-3 py-2 rounded-[10px] text-xs sm:text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#0d0d0f] text-[#0a0a0b] dark:text-[#f5f5f4]"
            />
            <select
              value={newCatType}
              onChange={(e) => setNewCatType(e.target.value)}
              className="px-3 py-2 rounded-[10px] text-xs sm:text-sm border border-black/10 dark:border-[#222227] bg-white dark:bg-[#0d0d0f] text-[#0a0a0b] dark:text-[#f5f5f4]"
            >
              <option value="هزینه">هزینه</option>
              <option value="درآمد">درآمد</option>
              <option value="کارت‌به‌کارت">کارت‌به‌کارت</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ICON_OPTIONS.slice(0, 12).map((ic) => (
              <button
                key={ic}
                type="button"
                onClick={() => setNewCatIcon(ic)}
                className={`p-1.5 rounded-[8px] border transition-colors ${
                  newCatIcon === ic
                    ? 'border-[#0a0a0b] dark:border-[#f5f5f4] bg-black/[0.07] dark:bg-white/[0.1] text-[#0a0a0b] dark:text-[#f5f5f4]'
                    : 'border-black/10 dark:border-[#222227] text-[#7b7b84]'
                }`}
              >
                <DynamicIcon name={ic} className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex flex-wrap gap-1.5">
              {COLOR_OPTIONS.slice(0, 8).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setNewCatColor(c)}
                  className={`w-6 h-6 rounded-full transition-transform ${newCatColor === c ? 'ring-2 ring-offset-2 ring-black/50 ring-offset-white dark:ring-white/70 dark:ring-offset-[#101012] scale-110' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <button
              type="submit"
              className="btn-primary-adex px-4 py-2 rounded-[10px] text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              افزودن دسته
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between gap-2 p-2.5 rounded-[12px] border border-black/[0.07] dark:border-[#1d1d21] bg-white/60 dark:bg-[#121215] hover:border-black/20 dark:hover:border-[#3a3a42] transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <IconBadge icon={cat.icon} color={cat.color} size="sm" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0a0a0b] dark:text-[#f5f5f4] truncate">
                    {cat.name}
                  </div>
                  <div className="text-[10px] text-[#7b7b84]">{cat.type}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onCategoriesChange(categories.filter((c) => c.id !== cat.id))}
                className="p-1.5 rounded-[8px] text-[#7b7b84] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4] hover:bg-black/5 dark:hover:bg-white/[0.08] transition-colors"
                title="حذف دسته‌بندی"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Backup & Data */}
      <section className="glass-card rounded-[18px] p-4 sm:p-5 space-y-3 animate-rise delay-4">
        <h3 className="text-sm font-bold text-[#0a0a0b] dark:text-[#f5f5f4] flex items-center gap-2">
          <Database className="w-4 h-4 text-[#7b7b84]" />
          پشتیبان‌گیری و مدیریت داده‌ها
        </h3>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              exportToCSV(transactions);
              onNotify('فایل CSV دانلود شد');
            }}
            className="px-3.5 py-2 rounded-[10px] text-xs font-semibold border border-black/10 dark:border-[#2d2d33] bg-black/[0.03] dark:bg-[#121215] text-[#3f3f46] dark:text-[#c9c9cd] hover:border-black/25 dark:hover:border-[#3a3a42]"
          >
            خروجی CSV
          </button>
          <button
            type="button"
            onClick={() => {
              exportToExcel(transactions);
              onNotify('فایل Excel دانلود شد');
            }}
            className="btn-primary-adex px-3.5 py-2 rounded-[10px] text-xs font-bold"
          >
            خروجی Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={() => {
              exportJsonBackup({
                version: 1,
                exportedAt: new Date().toISOString(),
                transactions,
                categories,
                accounts
              });
              onNotify('فایل پشتیبان JSON دانلود شد');
            }}
            className="px-3.5 py-2 rounded-[10px] text-xs font-semibold border border-black/10 dark:border-[#2d2d33] bg-black/[0.03] dark:bg-[#121215] text-[#3f3f46] dark:text-[#c9c9cd] hover:border-black/25 dark:hover:border-[#3a3a42]"
          >
            پشتیبان JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-[10px] text-xs font-semibold border border-black/10 dark:border-[#2d2d33] bg-black/[0.03] dark:bg-[#121215] text-[#3f3f46] dark:text-[#c9c9cd] hover:border-black/25 dark:hover:border-[#3a3a42]"
          >
            <Upload className="w-3.5 h-3.5" />
            بازیابی از JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={onLoadSampleData}
            className="px-3.5 py-2 rounded-[10px] text-xs font-semibold border border-black/10 dark:border-[#2d2d33] bg-black/[0.03] dark:bg-[#121215] text-[#3f3f46] dark:text-[#c9c9cd] hover:border-black/25 dark:hover:border-[#3a3a42]"
          >
            بارگذاری داده نمونه
          </button>

          {confirmReset ? (
            <button
              type="button"
              onClick={() => {
                onClearAllData();
                setConfirmReset(false);
              }}
              className="px-3.5 py-2 rounded-[10px] text-xs font-bold bg-[#0a0a0b] text-[#f5f5f4] dark:bg-[#f5f5f4] dark:text-[#0a0a0b] hover:opacity-90"
            >
              تأیید پاک‌سازی کامل حافظه محلی
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-2 rounded-[10px] text-xs font-semibold border border-black/10 dark:border-[#2d2d33] bg-black/[0.03] dark:bg-[#121215] text-[#3f3f46] dark:text-[#c9c9cd] hover:border-black/25 dark:hover:border-[#3a3a42]"
            >
              پاک کردن داده‌های محلی
            </button>
          )}
        </div>
      </section>
    </div>
  );
});
