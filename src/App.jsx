import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Cloud,
  CloudOff,
  Home,
  ListOrdered,
  Loader2,
  Moon,
  Plus,
  RefreshCw,
  Settings,
  Sun
} from 'lucide-react';
import {
  COLOR_OPTIONS,
  TRANSACTION_TYPES,
  createSampleTransactions,
  generateId,
  normalizeCategories,
  normalizeQuickButtons
} from './data/defaults';
import { sheetsApi } from './services/sheetsApi';
import { storage } from './services/storage';
import {
  addDaysGregorian,
  currentTimeStr,
  daysBetweenInclusive,
  formatJalaliShort,
  getPeriodRanges,
  gregorianStrToJalaliStr,
  todayGregorianStr,
  todayJalaliStr
} from './utils/jalali';
import { formatMoney, toFaDigits } from './utils/persianNumbers';
import { BrandMark } from './components/BrandMark';
import { QuickButtonsModal } from './components/QuickButtonsModal';
import { Toast } from './components/Toast';
import { TransactionModal } from './components/TransactionModal';
import { DashboardView } from './views/DashboardView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';
import { TransactionsView } from './views/TransactionsView';

const SEEDED_KEY = 'jibyar_seeded_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | transactions | reports | settings
  const scrollProgressRef = useRef(null);
  const [theme, setTheme] = useState(() => {
    const saved = storage.getTheme();
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  });

  const [transactions, setTransactions] = useState(() => {
    const existing = storage.getTransactions();
    if (existing.length > 0) return existing;
    if (!localStorage.getItem(SEEDED_KEY) && !storage.getScriptUrl()) {
      const sample = createSampleTransactions();
      storage.setTransactions(sample);
      localStorage.setItem(SEEDED_KEY, '1');
      return sample;
    }
    return existing;
  });

  const [categories, setCategories] = useState(() => storage.getCategories());
  const [quickButtons, setQuickButtons] = useState(() => storage.getQuickButtons());
  const [accounts, setAccounts] = useState(() => storage.getAccounts());

  const [scriptUrl, setScriptUrl] = useState(() => storage.getScriptUrl());
  const [sheetMeta, setSheetMeta] = useState(() => storage.getSheetMeta());
  const [lastSync, setLastSync] = useState(() => storage.getLastSync());
  const [pendingQueue, setPendingQueue] = useState(() => storage.getQueue());
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [isSyncing, setIsSyncing] = useState(false);

  const [period, setPeriod] = useState('monthly'); // daily | weekly | monthly | custom
  const [customStart, setCustomStart] = useState(() =>
    gregorianStrToJalaliStr(addDaysGregorian(todayGregorianStr(), -29))
  );
  const [customEnd, setCustomEnd] = useState(() => todayJalaliStr());

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);

  const toastTimer = useRef(null);

  const notify = useCallback((message, type = 'success', onUndo = null) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, type, onUndo });
    toastTimer.current = setTimeout(() => setToast(null), onUndo ? 5000 : 3200);
  }, []);

  // Scroll hairline progress bar (inspired by goadex.com)
  // Updated through rAF + direct DOM transform so scrolling never re-renders React.
  useEffect(() => {
    let rafId = 0;
    const applyProgress = () => {
      rafId = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (scrollProgressRef.current) {
        scrollProgressRef.current.style.transform = `scaleX(${progress})`;
      }
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(applyProgress);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    applyProgress();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeTab]);

  // Theme side-effect
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    storage.setTheme(theme);
  }, [theme]);

  // Persist local cache whenever data changes
  useEffect(() => {
    storage.setTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    storage.setCategories(categories);
  }, [categories]);

  useEffect(() => {
    storage.setQuickButtons(quickButtons);
  }, [quickButtons]);

  useEffect(() => {
    storage.setAccounts(accounts);
  }, [accounts]);

  // Capture PWA install prompt
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const triggerInstall = useCallback(async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      notify('جیب‌یار با موفقیت نصب شد!');
    }
    setDeferredInstallPrompt(null);
  }, [deferredInstallPrompt, notify]);

  // Flush offline queue to Google Sheets
  const flushQueue = useCallback(
    async (urlToUse = scriptUrl) => {
      if (!urlToUse || !navigator.onLine) return false;
      const queue = storage.getQueue();
      if (queue.length === 0) return true;

      setIsSyncing(true);
      const remaining = [];
      for (const op of queue) {
        try {
          if (op.type === 'create') await sheetsApi.create(urlToUse, op.tx);
          else if (op.type === 'update') await sheetsApi.update(urlToUse, op.tx);
          else if (op.type === 'delete') await sheetsApi.remove(urlToUse, op.id);
        } catch {
          remaining.push(op);
        }
      }
      storage.setQueue(remaining);
      setPendingQueue(remaining);
      if (remaining.length === 0) {
        const now = new Date().toISOString();
        storage.setLastSync(now);
        setLastSync(now);
      }
      setIsSyncing(false);
      return remaining.length === 0;
    },
    [scriptUrl]
  );

  // Pull all transactions & config from Google Sheets
  const pullFromSheet = useCallback(
    async (urlToUse = scriptUrl, silent = false) => {
      if (!urlToUse || !navigator.onLine) return;
      setIsSyncing(true);
      try {
        await flushQueue(urlToUse);
        const res = await sheetsApi.fetchAll(urlToUse);
        if (Array.isArray(res.transactions)) {
          setTransactions(res.transactions);
          storage.setTransactions(res.transactions);
        }
        if (res.config) {
          if (Array.isArray(res.config.categories) && res.config.categories.length > 0) {
            setCategories(normalizeCategories(res.config.categories));
          }
          if (Array.isArray(res.config.quickButtons)) {
            setQuickButtons(normalizeQuickButtons(res.config.quickButtons));
          }
          if (Array.isArray(res.config.accounts) && res.config.accounts.length > 0) {
            setAccounts(res.config.accounts);
          }
        }
        if (res.spreadsheetUrl || res.spreadsheetName) {
          storage.setSheetMeta(res.spreadsheetUrl, res.spreadsheetName);
          setSheetMeta({ url: res.spreadsheetUrl || '', name: res.spreadsheetName || '' });
        }
        const now = new Date().toISOString();
        storage.setLastSync(now);
        setLastSync(now);
        if (!silent) notify('اطلاعات از گوگل شیت بروزرسانی شد');
      } catch (err) {
        if (!silent) notify(err.message || 'خطا در دریافت اطلاعات از گوگل شیت', 'error');
      } finally {
        setIsSyncing(false);
      }
    },
    [scriptUrl, flushQueue, notify]
  );

  // Push complete local dataset to Google Sheets
  const pushAllToSheet = useCallback(async () => {
    if (!scriptUrl) {
      notify('ابتدا لینک گوگل شیت را در تنظیمات وارد کنید', 'error');
      return;
    }
    setIsSyncing(true);
    try {
      const res = await sheetsApi.syncAll(scriptUrl, transactions, {
        categories,
        quickButtons,
        accounts
      });
      storage.setQueue([]);
      setPendingQueue([]);
      const now = new Date().toISOString();
      storage.setLastSync(now);
      setLastSync(now);
      if (res.spreadsheetUrl) {
        storage.setSheetMeta(res.spreadsheetUrl, sheetMeta.name);
        setSheetMeta((prev) => ({ ...prev, url: res.spreadsheetUrl }));
      }
      notify(`${toFaDigits(transactions.length)} تراکنش با گوگل شیت همگام شد`);
    } catch (err) {
      notify(err.message || 'خطا در ارسال کامل به گوگل شیت', 'error');
    } finally {
      setIsSyncing(false);
    }
  }, [scriptUrl, transactions, categories, quickButtons, accounts, sheetMeta.name, notify]);

  const rebuildReport = useCallback(async () => {
    if (!scriptUrl) return;
    setIsSyncing(true);
    try {
      await sheetsApi.rebuildReport(scriptUrl);
      notify('شیت «خلاصه و گزارش» با موفقیت بازسازی شد');
    } catch (err) {
      notify(err.message || 'خطا در بازسازی شیت گزارش', 'error');
    } finally {
      setIsSyncing(false);
    }
  }, [scriptUrl, notify]);

  // Listen to online / offline status
  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      if (scriptUrl) {
        flushQueue(scriptUrl).then((ok) => {
          if (ok) notify('اینترنت وصل شد و تغییرات با گوگل شیت همگام شدند', 'info');
        });
      }
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [scriptUrl, flushQueue, notify]);

  // Auto-sync on mount if connected
  useEffect(() => {
    if (scriptUrl && navigator.onLine) {
      pullFromSheet(scriptUrl, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push config changes gently when online
  const syncConfigToSheet = useCallback(
    (nextConfig) => {
      if (!scriptUrl || !navigator.onLine) return;
      sheetsApi.saveConfig(scriptUrl, nextConfig).catch(() => {});
    },
    [scriptUrl]
  );

  // CRUD handlers
  const handleSaveTransaction = useCallback(async (tx, isEdit) => {
    setTransactions((prev) =>
      isEdit ? prev.map((item) => (item.id === tx.id ? tx : item)) : [tx, ...prev]
    );
    notify(isEdit ? 'تراکنش ویرایش شد' : `${tx.title} ثبت شد (${formatMoney(tx.amount, true)})`);

    if (scriptUrl) {
      if (!navigator.onLine) {
        setPendingQueue(storage.enqueue({ type: isEdit ? 'update' : 'create', tx }));
        return;
      }
      setIsSyncing(true);
      try {
        if (isEdit) await sheetsApi.update(scriptUrl, tx);
        else await sheetsApi.create(scriptUrl, tx);
        const now = new Date().toISOString();
        storage.setLastSync(now);
        setLastSync(now);
      } catch {
        setPendingQueue(storage.enqueue({ type: isEdit ? 'update' : 'create', tx }));
        notify('روی گوشی ذخیره شد؛ پس از اتصال کامل ارسال می‌شود', 'info');
      } finally {
        setIsSyncing(false);
      }
    }
  }, [notify, scriptUrl]);

  const handleDeleteTransaction = useCallback(async (id) => {
    const removed = transactions.find((t) => t.id === id);
    setTransactions((prev) => prev.filter((item) => item.id !== id));

    const undoFn = removed
      ? () => {
          handleSaveTransaction(removed, false);
        }
      : null;

    notify('تراکنش حذف شد', 'info', undoFn);

    if (scriptUrl) {
      if (!navigator.onLine) {
        setPendingQueue(storage.enqueue({ type: 'delete', id }));
        return;
      }
      setIsSyncing(true);
      try {
        await sheetsApi.remove(scriptUrl, id);
        const now = new Date().toISOString();
        storage.setLastSync(now);
        setLastSync(now);
      } catch {
        setPendingQueue(storage.enqueue({ type: 'delete', id }));
      } finally {
        setIsSyncing(false);
      }
    }
  }, [transactions, scriptUrl, notify, handleSaveTransaction]);

  const handleQuickAdd = useCallback((btn) => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(18);
      } catch {}
    }
    const gDate = todayGregorianStr();
    const tx = {
      id: generateId(),
      jalaliDate: gregorianStrToJalaliStr(gDate),
      gregorianDate: gDate,
      time: currentTimeStr(),
      type: btn.type || TRANSACTION_TYPES.EXPENSE,
      title: btn.title,
      category: btn.category || 'سایر',
      amount: Number(btn.amount) || 0,
      target: btn.target || '',
      account: btn.account || accounts[0] || '',
      note: 'ثبت سریع',
      createdAt: new Date().toISOString()
    };

    setTransactions((prev) => [tx, ...prev]);
    notify(`«${btn.title}» ثبت شد — ${formatMoney(btn.amount, true)}`, 'success', () => {
      handleDeleteTransaction(tx.id);
    });

    if (scriptUrl) {
      if (!navigator.onLine) {
        setPendingQueue(storage.enqueue({ type: 'create', tx }));
        return;
      }
      sheetsApi
        .create(scriptUrl, tx)
        .then(() => {
          const now = new Date().toISOString();
          storage.setLastSync(now);
          setLastSync(now);
        })
        .catch(() => {
          setPendingQueue(storage.enqueue({ type: 'create', tx }));
        });
    }
  }, [accounts, scriptUrl, notify, handleDeleteTransaction]);

  const handleQuickButtonsChange = useCallback((next) => {
    setQuickButtons(next);
    syncConfigToSheet({ quickButtons: next });
  }, [syncConfigToSheet]);

  const handleCategoriesChange = useCallback((next) => {
    setCategories(next);
    // همگام‌سازی تنظیمات دسته‌بندی‌ها با شیت «تنظیمات» و سپس بازسازی
    // شیت «خلاصه و گزارش» تا ردیف‌های SUMIFS با دسته‌های جدید همگام بمانند.
    if (!scriptUrl || !navigator.onLine) {
      syncConfigToSheet({ categories: next });
      return;
    }
    setIsSyncing(true);
    sheetsApi
      .saveConfig(scriptUrl, { categories: next })
      .then(() => sheetsApi.rebuildReport(scriptUrl))
      .then(() => {
        const now = new Date().toISOString();
        storage.setLastSync(now);
        setLastSync(now);
        notify('دسته‌بندی‌ها ذخیره و گزارش شیت بازسازی شد');
      })
      .catch(() => {
        notify('ذخیره دسته‌بندی‌ها در گوگل شیت ناموفق بود', 'error');
      })
      .finally(() => {
        setIsSyncing(false);
      });
  }, [scriptUrl, syncConfigToSheet, notify]);

  const handleAccountsChange = useCallback((next) => {
    setAccounts(next);
    syncConfigToSheet({ accounts: next });
  }, [syncConfigToSheet]);

  const handleSaveScriptUrl = useCallback((url, sheetUrl, sheetName) => {
    setScriptUrl(url);
    storage.setScriptUrl(url);
    if (sheetUrl || sheetName) {
      storage.setSheetMeta(sheetUrl, sheetName);
      setSheetMeta({ url: sheetUrl || '', name: sheetName || '' });
    }
    if (url && navigator.onLine) {
      pullFromSheet(url, true);
    }
  }, [pullFromSheet]);

  const handleImportBackup = useCallback((data) => {
    if (!data || !Array.isArray(data.transactions)) {
      notify('ساختار فایل پشتیبان نامعتبر است', 'error');
      return;
    }
    setTransactions(data.transactions);
    if (Array.isArray(data.categories) && data.categories.length > 0) {
      setCategories(normalizeCategories(data.categories));
    }
    if (Array.isArray(data.accounts) && data.accounts.length > 0) setAccounts(data.accounts);
    notify(`${toFaDigits(data.transactions.length)} تراکنش بازیابی شد`);
  }, [notify]);

  const handleLoadSampleData = useCallback(() => {
    const sample = createSampleTransactions();
    setTransactions(sample);
    localStorage.setItem(SEEDED_KEY, '1');
    notify('داده‌های نمونه بارگذاری شدند');
  }, [notify]);

  const handleClearAllData = useCallback(() => {
    storage.clearAll();
    localStorage.setItem(SEEDED_KEY, '1');
    setTransactions([]);
    setPendingQueue([]);
    setLastSync('');
    notify('تمام داده‌های محلی پاک شدند', 'info');
  }, [notify]);

  // Period filtering & analytics
  const ranges = useMemo(
    () => getPeriodRanges(period, customStart, customEnd),
    [period, customStart, customEnd]
  );

  const periodTransactions = useMemo(
    () =>
      transactions
        .filter((tx) => tx.gregorianDate >= ranges.start && tx.gregorianDate <= ranges.end)
        .sort((a, b) =>
          `${b.gregorianDate} ${b.time}`.localeCompare(`${a.gregorianDate} ${a.time}`)
        ),
    [transactions, ranges]
  );

  const prevPeriodTransactions = useMemo(
    () =>
      transactions.filter(
        (tx) => tx.gregorianDate >= ranges.prevStart && tx.gregorianDate <= ranges.prevEnd
      ),
    [transactions, ranges]
  );

  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let totalTransfer = 0;
    const byTitle = {};
    const byDay = {};

    for (const tx of periodTransactions) {
      const amount = Number(tx.amount) || 0;
      if (tx.type === TRANSACTION_TYPES.INCOME) {
        totalIncome += amount;
      } else if (tx.type === TRANSACTION_TYPES.TRANSFER) {
        totalTransfer += amount;
      } else {
        totalExpense += amount;
        const label = (tx.title || tx.category || 'سایر').trim();
        byTitle[label] = (byTitle[label] || 0) + amount;
        const dKey = tx.gregorianDate;
        if (!byDay[dKey]) byDay[dKey] = { gregorianDate: dKey, jalaliDate: tx.jalaliDate, amount: 0 };
        byDay[dKey].amount += amount;
      }
    }

    const topEntry = Object.entries(byTitle).sort((a, b) => b[1] - a[1])[0];
    const highestDay = Object.values(byDay).sort((a, b) => b.amount - a.amount)[0] || null;

    const todayG = todayGregorianStr();
    const effectiveEnd = ranges.end > todayG ? todayG : ranges.end;
    const activeDays = Math.max(1, daysBetweenInclusive(ranges.start, effectiveEnd));
    const avgDailyExpense = Math.round(totalExpense / activeDays);

    const prevExpense = prevPeriodTransactions
      .filter((t) => t.type === TRANSACTION_TYPES.EXPENSE)
      .reduce((s, t) => s + (Number(t.amount) || 0), 0);

    let expenseChangePercent = null;
    if (prevExpense > 0) {
      expenseChangePercent = ((totalExpense - prevExpense) / prevExpense) * 100;
    }

    return {
      totalIncome,
      totalExpense,
      totalTransfer,
      balance: totalIncome - totalExpense,
      count: periodTransactions.length,
      topExpense: topEntry ? { name: topEntry[0], amount: topEntry[1] } : null,
      avgDailyExpense,
      highestDay,
      expenseChangePercent
    };
  }, [periodTransactions, prevPeriodTransactions, ranges]);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    let total = 0;
    for (const tx of periodTransactions) {
      if (tx.type !== TRANSACTION_TYPES.EXPENSE) continue;
      const val = Number(tx.amount) || 0;
      total += val;
      map[tx.category] = (map[tx.category] || 0) + val;
    }
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], idx) => {
        const cat = categories.find((c) => c.name === name);
        return {
          name,
          value,
          percent: total > 0 ? (value / total) * 100 : 0,
          color: cat?.color || COLOR_OPTIONS[idx % COLOR_OPTIONS.length]
        };
      });
  }, [periodTransactions, categories]);

  const trendData = useMemo(() => {
    if (period === 'daily') {
      return [...periodTransactions]
        .filter(
          (tx) =>
            tx.type === TRANSACTION_TYPES.INCOME || tx.type === TRANSACTION_TYPES.EXPENSE
        )
        .sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')))
        .map((tx) => ({
          label: toFaDigits(tx.time || '00:00'),
          expense:
            tx.type === TRANSACTION_TYPES.EXPENSE ? Number(tx.amount) || 0 : 0,
          income:
            tx.type === TRANSACTION_TYPES.INCOME ? Number(tx.amount) || 0 : 0
        }));
    }

    const totalDays = daysBetweenInclusive(ranges.start, ranges.end);
    const maxDailyPoints = 62;
    const dayMap = {};

    for (const tx of periodTransactions) {
      if (!dayMap[tx.gregorianDate]) dayMap[tx.gregorianDate] = { expense: 0, income: 0 };
      if (tx.type === TRANSACTION_TYPES.INCOME) dayMap[tx.gregorianDate].income += Number(tx.amount) || 0;
      if (tx.type === TRANSACTION_TYPES.EXPENSE) dayMap[tx.gregorianDate].expense += Number(tx.amount) || 0;
    }

    if (totalDays <= maxDailyPoints) {
      const todayG = todayGregorianStr();
      const capEnd = period === 'monthly' && ranges.end > todayG ? todayG : ranges.end;
      const count = Math.max(0, Math.min(daysBetweenInclusive(ranges.start, capEnd), maxDailyPoints));
      const arr = [];
      for (let i = 0; i < count; i++) {
        const g = addDaysGregorian(ranges.start, i);
        arr.push({
          label: formatJalaliShort(g),
          expense: dayMap[g]?.expense || 0,
          income: dayMap[g]?.income || 0
        });
      }
      return arr;
    }

    return Object.keys(dayMap)
      .sort()
      .map((g) => ({
        label: formatJalaliShort(g),
        expense: dayMap[g].expense,
        income: dayMap[g].income
      }));
  }, [period, periodTransactions, ranges]);

  const recentTransactions = useMemo(
    () => periodTransactions.slice(0, 6),
    [periodTransactions]
  );

  const recentTitles = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const tx of transactions) {
      const t = (tx.title || '').trim();
      if (t && !seen.has(t)) {
        seen.add(t);
        list.push(t);
      }
      if (list.length >= 8) break;
    }
    return list;
  }, [transactions]);

  const navItems = [
    { id: 'dashboard', label: 'خانه', icon: Home },
    { id: 'transactions', label: 'تراکنش‌ها', icon: ListOrdered },
    { id: 'reports', label: 'گزارش‌ها', icon: BarChart3 },
    { id: 'settings', label: 'تنظیمات', icon: Settings }
  ];

  const openNewTx = useCallback(() => {
    setEditingTx(null);
    setTxModalOpen(true);
  }, []);

  const openEditTx = useCallback((tx) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  }, []);

  const closeTxModal = useCallback(() => {
    setTxModalOpen(false);
    setEditingTx(null);
  }, []);

  const openQuickModal = useCallback(() => setQuickModalOpen(true), []);

  const closeQuickModal = useCallback(() => setQuickModalOpen(false), []);

  const openAllTransactions = useCallback(() => setActiveTab('transactions'), []);

  const handleSaveQuickButton = useCallback((qb) => {
    handleQuickButtonsChange([...quickButtons, qb]);
    notify(`«${qb.title}» به دکمه‌های سریع اضافه شد`, 'info');
  }, [handleQuickButtonsChange, quickButtons, notify]);

  const handlePullFromSheet = useCallback(() => pullFromSheet(), [pullFromSheet]);

  const handleToggleTheme = useCallback(
    () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const syncStatusUI = () => {
    if (!scriptUrl) {
      return {
        label: 'محلی',
        icon: CloudOff,
        cls: 'text-[#686870] dark:text-[#8e8e96] bg-black/[0.04] dark:bg-[#121215] border-black/10 dark:border-[#1d1d21]'
      };
    }
    if (!isOnline) {
      return {
        label: 'آفلاین',
        icon: CloudOff,
        cls: 'text-[#686870] dark:text-[#97979f] bg-black/[0.04] dark:bg-[#121215] border-black/10 dark:border-[#1d1d21]'
      };
    }
    if (isSyncing) {
      return {
        label: 'همگام‌سازی',
        icon: Loader2,
        spin: true,
        cls: 'text-[#0a0a0b] dark:text-[#f5f5f4] bg-black/[0.06] dark:bg-white/[0.08] border-black/15 dark:border-white/15'
      };
    }
    if (pendingQueue.length > 0) {
      return {
        label: `${toFaDigits(pendingQueue.length)} در صف`,
        icon: RefreshCw,
        cls: 'text-[#3f3f46] dark:text-[#c9c9cd] bg-black/[0.05] dark:bg-white/[0.07] border-black/10 dark:border-white/12'
      };
    }
    return {
      label: 'متصل',
      icon: Cloud,
      cls: 'text-[#0a0a0b] dark:text-[#f5f5f4] bg-black/[0.05] dark:bg-white/[0.07] border-black/10 dark:border-white/12'
    };
  };

  const syncUI = syncStatusUI();
  const SyncIcon = syncUI.icon;

  return (
    <div className="min-h-screen app-bg flex flex-col">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 pt-safe bg-[#f4f4f2] dark:bg-[#070708] border-b border-black/[0.07] dark:border-white/[0.075]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Two-tone Brand Wordmark (Adex style) */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <div className="brand-mark-tile w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 text-[#f5f5f4] transition-transform group-hover:scale-105">
              <BrandMark className="w-5 h-5" />
            </div>
            <div className="text-right flex items-baseline gap-1.5">
              <span className="text-sm sm:text-[15px] font-extrabold tracking-tight text-[#0a0a0b] dark:text-[#f5f5f4]">
                جیب‌یار
              </span>
              <span className="text-[11px] font-semibold text-[#7b7b84] hidden sm:inline">
                مالی
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 p-1 rounded-[12px] bg-black/[0.04] dark:bg-[#0d0d0f] border border-black/[0.07] dark:border-[#1d1d21]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-[8px] text-xs font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-white dark:bg-[#1c1c20] text-[#0a0a0b] dark:text-[#f5f5f4] border border-black/[0.08] dark:border-white/[0.09]'
                      : 'text-[#686870] dark:text-[#8e8e96] hover:text-[#0a0a0b] dark:hover:text-[#f5f5f4] border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => (scriptUrl ? pullFromSheet() : setActiveTab('settings'))}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] border text-[11px] font-semibold transition-all hover:border-black/20 dark:hover:border-[#3a3a42] ${syncUI.cls}`}
              title={scriptUrl ? 'کلیک برای همگام‌سازی' : 'تنظیم اتصال گوگل شیت'}
            >
              <SyncIcon className={`w-3.5 h-3.5 ${syncUI.spin ? 'animate-spin' : ''}`} />
              <span>{syncUI.label}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              className="w-9 h-9 rounded-[10px] flex items-center justify-center border border-black/[0.09] dark:border-[#1d1d21] bg-white/70 dark:bg-[#0d0d0f] text-[#52525b] dark:text-[#c9c9cd] hover:border-black/25 dark:hover:border-[#3a3a42] transition-colors"
              title="تغییر حالت روشن / تاریک"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#c9c9cd]" /> : <Moon className="w-4 h-4 text-[#3f3f46]" />}
            </button>

            <button
              type="button"
              onClick={openNewTx}
              className="btn-primary-adex hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] text-xs font-bold"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              ثبت جدید
            </button>
          </div>
        </div>

        {/* Scroll Progress Hairline */}
        <div className="h-[1px] w-full bg-transparent overflow-hidden">
          <div
            ref={scrollProgressRef}
            className="h-full w-full origin-right bg-gradient-to-l from-[#0a0a0b] via-[#0a0a0b]/40 to-transparent dark:from-[#f5f5f4] dark:via-[#f5f5f4]/45"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 pt-5 pb-28 lg:pb-12">
        <div key={activeTab} className="animate-view-enter">
          {activeTab === 'dashboard' && (
            <DashboardView
              period={period}
              onPeriodChange={setPeriod}
              customStart={customStart}
              customEnd={customEnd}
              onCustomStartChange={setCustomStart}
              onCustomEndChange={setCustomEnd}
              periodLabel={ranges.label}
              stats={stats}
              categoryBreakdown={categoryBreakdown}
              trendData={trendData}
              recentTransactions={recentTransactions}
              quickButtons={quickButtons}
              categories={categories}
              isDark={theme === 'dark'}
              onQuickAdd={handleQuickAdd}
              onManageQuickButtons={openQuickModal}
              onEditTx={openEditTx}
              onOpenAllTransactions={openAllTransactions}
              onOpenNewTx={openNewTx}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView
              transactions={transactions}
              categories={categories}
              period={period}
              onPeriodChange={setPeriod}
              customStart={customStart}
              customEnd={customEnd}
              onCustomStartChange={setCustomStart}
              onCustomEndChange={setCustomEnd}
              onEditTx={openEditTx}
              onNotify={notify}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              periodTransactions={periodTransactions}
              allTransactions={transactions}
              categoryBreakdown={categoryBreakdown}
              period={period}
              onPeriodChange={setPeriod}
              customStart={customStart}
              customEnd={customEnd}
              onCustomStartChange={setCustomStart}
              onCustomEndChange={setCustomEnd}
              periodLabel={ranges.label}
              isDark={theme === 'dark'}
              onNotify={notify}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              scriptUrl={scriptUrl}
              onSaveScriptUrl={handleSaveScriptUrl}
              sheetMeta={sheetMeta}
              lastSync={lastSync}
              pendingCount={pendingQueue.length}
              isSyncing={isSyncing}
              onPullFromSheet={handlePullFromSheet}
              onPushAllToSheet={pushAllToSheet}
              onRebuildReport={rebuildReport}
              theme={theme}
              onToggleTheme={handleToggleTheme}
              categories={categories}
              onCategoriesChange={handleCategoriesChange}
              accounts={accounts}
              onAccountsChange={handleAccountsChange}
              onOpenQuickButtons={openQuickModal}
              transactions={transactions}
              onImportBackup={handleImportBackup}
              onLoadSampleData={handleLoadSampleData}
              onClearAllData={handleClearAllData}
              deferredInstallPrompt={deferredInstallPrompt}
              onTriggerInstall={triggerInstall}
              onNotify={notify}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 pb-safe bg-[#f4f4f2] dark:bg-[#070708] border-t border-black/[0.08] dark:border-white/[0.08]">
        <div className="max-w-lg mx-auto px-3 h-16 grid grid-cols-5 items-center">
          {navItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`mx-1 flex flex-col items-center justify-center gap-1 py-2 rounded-[12px] border transition-colors ${
                  active
                    ? 'bg-white dark:bg-[#1c1c20] text-[#0a0a0b] dark:text-[#f5f5f4] border-black/[0.07] dark:border-white/[0.09]'
                    : 'border-transparent text-[#686870] dark:text-[#8e8e96]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.8} />
                <span className="text-[10px] font-semibold">{item.label}</span>
              </button>
            );
          })}

          {/* Center Floating Action Button */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={openNewTx}
              className="-mt-7 w-14 h-14 rounded-full bg-[#0a0a0b] text-[#f5f5f4] dark:bg-[#f5f5f4] dark:text-[#0a0a0b] border-[3px] border-[#f4f4f2] dark:border-[#070708] flex items-center justify-center active:scale-95 transition-transform"
              aria-label="ثبت تراکنش جدید"
            >
              <Plus className="w-6 h-6" strokeWidth={2.6} />
            </button>
          </div>

          {navItems.slice(2).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`mx-1 flex flex-col items-center justify-center gap-1 py-2 rounded-[12px] border transition-colors ${
                  active
                    ? 'bg-white dark:bg-[#1c1c20] text-[#0a0a0b] dark:text-[#f5f5f4] border-black/[0.07] dark:border-white/[0.09]'
                    : 'border-transparent text-[#686870] dark:text-[#8e8e96]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.8} />
                <span className="text-[10px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Toasts */}
      <TransactionModal
        open={txModalOpen}
        onClose={closeTxModal}
        onSave={handleSaveTransaction}
        onDelete={handleDeleteTransaction}
        onSaveQuickButton={handleSaveQuickButton}
        editingTx={editingTx}
        categories={categories}
        accounts={accounts}
        recentTitles={recentTitles}
      />

      <QuickButtonsModal
        open={quickModalOpen}
        onClose={closeQuickModal}
        quickButtons={quickButtons}
        onChange={handleQuickButtonsChange}
        categories={categories}
        accounts={accounts}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
