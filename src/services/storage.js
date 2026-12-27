import {
  DEFAULT_ACCOUNTS,
  DEFAULT_CATEGORIES,
  DEFAULT_QUICK_BUTTONS,
  normalizeCategories,
  normalizeQuickButtons
} from '../data/defaults';

const KEYS = {
  TRANSACTIONS: 'jibyar_transactions_v1',
  CATEGORIES: 'jibyar_categories_v1',
  QUICK_BUTTONS: 'jibyar_quick_buttons_v1',
  ACCOUNTS: 'jibyar_accounts_v1',
  SCRIPT_URL: 'jibyar_script_url_v1',
  SHEET_URL: 'jibyar_sheet_url_v1',
  SHEET_NAME: 'jibyar_sheet_name_v1',
  QUEUE: 'jibyar_offline_queue_v1',
  LAST_SYNC: 'jibyar_last_sync_v1',
  THEME: 'jibyar_theme'
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota full or unavailable
  }
}

export const storage = {
  getTransactions: () => readJSON(KEYS.TRANSACTIONS, []),
  setTransactions: (list) => writeJSON(KEYS.TRANSACTIONS, list),

  getCategories: () => {
    const saved = readJSON(KEYS.CATEGORIES, null);
    if (Array.isArray(saved) && saved.length > 0) return normalizeCategories(saved);
    return DEFAULT_CATEGORIES.map((cat) => ({ ...cat }));
  },
  setCategories: (list) => writeJSON(KEYS.CATEGORIES, list),

  getQuickButtons: () => {
    const saved = readJSON(KEYS.QUICK_BUTTONS, null);
    if (Array.isArray(saved)) return normalizeQuickButtons(saved);
    return DEFAULT_QUICK_BUTTONS.map((btn) => ({ ...btn }));
  },
  setQuickButtons: (list) => writeJSON(KEYS.QUICK_BUTTONS, list),

  getAccounts: () => {
    const saved = readJSON(KEYS.ACCOUNTS, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_ACCOUNTS;
  },
  setAccounts: (list) => writeJSON(KEYS.ACCOUNTS, list),

  getScriptUrl: () => localStorage.getItem(KEYS.SCRIPT_URL) || '',
  setScriptUrl: (url) => localStorage.setItem(KEYS.SCRIPT_URL, String(url || '').trim()),

  getSheetMeta: () => ({
    url: localStorage.getItem(KEYS.SHEET_URL) || '',
    name: localStorage.getItem(KEYS.SHEET_NAME) || ''
  }),
  setSheetMeta: (url, name) => {
    if (url !== undefined) localStorage.setItem(KEYS.SHEET_URL, url || '');
    if (name !== undefined) localStorage.setItem(KEYS.SHEET_NAME, name || '');
  },

  getQueue: () => readJSON(KEYS.QUEUE, []),
  setQueue: (q) => writeJSON(KEYS.QUEUE, q),
  enqueue: (op) => {
    const q = readJSON(KEYS.QUEUE, []);
    q.push({ ...op, queuedAt: new Date().toISOString() });
    writeJSON(KEYS.QUEUE, q);
    return q;
  },

  getLastSync: () => localStorage.getItem(KEYS.LAST_SYNC) || '',
  setLastSync: (iso) => localStorage.setItem(KEYS.LAST_SYNC, iso || ''),

  getTheme: () => localStorage.getItem(KEYS.THEME) || '',
  setTheme: (theme) => localStorage.setItem(KEYS.THEME, theme),

  clearAll: () => {
    localStorage.removeItem(KEYS.TRANSACTIONS);
    localStorage.removeItem(KEYS.QUEUE);
    localStorage.removeItem(KEYS.LAST_SYNC);
  }
};
