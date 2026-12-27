import { useRef, useState } from 'react';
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

export function SettingsView({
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
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">تنظیمات و اتصال</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          مدیریت اتصال گوگل شیت، دسته‌بندی‌ها، کارت‌ها و پشتیبان‌گیری
        </p>
      </div>

      {/* Google Sheets Connection */}
      <section className="glass-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                اتصال به Google Sheets
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {scriptUrl ? `متصل • آخرین همگام‌سازی: ${lastSyncLabel}` : 'فعلاً فقط روی حافظه گوشی/مرورگر ذخیره می‌شود'}
              </p>
            </div>
          </div>
          {sheetMeta?.url && (
            <a
              href={sheetMeta.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20"
            >
              باز کردن شیت
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            لینک Web App مربوط به Google Apps Script
          </label>
          <input
            type="url"
            dir="ltr"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://script.google.com/macros/s/....../exec"
            className="w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/80 text-slate-900 dark:text-white text-left focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTestAndSave}
            disabled={testing}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-60 transition-colors"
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
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50"
              >
                <CloudDownload className="w-4 h-4" />
                دریافت از شیت
              </button>
              <button
                type="button"
                onClick={onPushAllToSheet}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-600/15 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-600/25 disabled:opacity-50"
              >
                <CloudUpload className="w-4 h-4" />
                ارسال کامل به شیت
              </button>
              <button
                type="button"
                onClick={onRebuildReport}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-semibold hover:bg-amber-500/25 disabled:opacity-50"
              >
                <RefreshCw className="w-4 h-4" />
                بازسازی گزارش شیت
              </button>
            </>
          )}
        </div>

        {pendingCount > 0 && (
          <div className="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-2 rounded-xl">
            {toFaDigits(pendingCount)} تغییر آفلاین در صف همگام‌سازی است و با اتصال اینترنت خودکار ارسال می‌شود.
          </div>
        )}
      </section>

      {/* Appearance & Quick Buttons & PWA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="glass-card rounded-3xl p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">ظاهر و میانبرها</h3>
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60"
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
              {theme === 'dark' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
              {theme === 'dark' ? 'حالت تاریک فعال است' : 'حالت روشن فعال است'}
            </span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">تغییر</span>
          </button>

          <button
            type="button"
            onClick={onOpenQuickButtons}
            className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60"
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
              <Zap className="w-4 h-4 text-amber-500" />
              مدیریت دکمه‌های ثبت سریع
            </span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">ویرایش</span>
          </button>
        </section>

        <section className="glass-card rounded-3xl p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-500" />
            نصب روی گوشی (PWA)
          </h3>
          {deferredInstallPrompt ? (
            <button
              type="button"
              onClick={onTriggerInstall}
              className="w-full py-3 rounded-2xl bg-emerald-600 text-white text-sm font-bold shadow-md shadow-emerald-600/20 hover:bg-emerald-500"
            >
              نصب اپلیکیشن جیب‌یار
            </button>
          ) : (
            <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">
              در اندروید (کروم): منوی سه‌نقطه بالا را بزنید و گزینه{' '}
              <strong className="text-slate-800 dark:text-slate-200">Add to Home screen / Install app</strong>{' '}
              را انتخاب کنید. در آیفون (سافاری): دکمه Share و سپس{' '}
              <strong className="text-slate-800 dark:text-slate-200">Add to Home Screen</strong> را بزنید.
            </p>
          )}
        </section>
      </div>

      {/* Accounts / Cards Management */}
      <section className="glass-card rounded-3xl p-4 sm:p-5 space-y-3.5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-blue-500" />
          مدیریت حساب‌ها و کارت‌های بانکی
        </h3>

        <form onSubmit={handleAddAccount} className="flex gap-2">
          <input
            value={newAccount}
            onChange={(e) => setNewAccount(e.target.value)}
            placeholder="مثلاً: کارت پاسارگاد"
            className="flex-1 px-3.5 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            افزودن
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {accounts.map((acc) => (
            <div
              key={acc}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <span>{acc}</span>
              {accounts.length > 1 && (
                <button
                  type="button"
                  onClick={() => onAccountsChange(accounts.filter((a) => a !== acc))}
                  className="text-slate-400 hover:text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Categories Management */}
      <section className="glass-card rounded-3xl p-4 sm:p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Tag className="w-4 h-4 text-violet-500" />
          مدیریت دسته‌بندی‌ها
        </h3>

        <form onSubmit={handleAddCategory} className="space-y-3 p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="نام دسته‌بندی جدید..."
              className="sm:col-span-2 px-3 py-2 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <select
              value={newCatType}
              onChange={(e) => setNewCatType(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs sm:text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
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
                className={`p-1.5 rounded-lg border ${
                  newCatIcon === ic
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400'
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
                  className={`w-6 h-6 rounded-full ${newCatColor === c ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-800' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 flex items-center gap-1"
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
              className="flex items-center justify-between gap-2 p-2.5 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 bg-white/60 dark:bg-slate-800/40"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <IconBadge icon={cat.icon} color={cat.color} size="sm" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                    {cat.name}
                  </div>
                  <div className="text-[10px] text-slate-400">{cat.type}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onCategoriesChange(categories.filter((c) => c.id !== cat.id))}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                title="حذف دسته‌بندی"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Backup & Data */}
      <section className="glass-card rounded-3xl p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Database className="w-4 h-4 text-slate-500" />
          پشتیبان‌گیری و مدیریت داده‌ها
        </h3>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              exportToCSV(transactions);
              onNotify('فایل CSV دانلود شد');
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            خروجی CSV
          </button>
          <button
            type="button"
            onClick={() => {
              exportToExcel(transactions);
              onNotify('فایل Excel دانلود شد');
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600/25"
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
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600/15 text-blue-700 dark:text-blue-300 hover:bg-blue-600/25"
          >
            پشتیبان JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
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
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25"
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
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700"
            >
              تأیید پاک‌سازی کامل حافظه محلی
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40"
            >
              پاک کردن داده‌های محلی
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
