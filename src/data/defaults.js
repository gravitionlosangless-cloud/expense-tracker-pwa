import { addDaysGregorian, currentTimeStr, gregorianStrToJalaliStr, todayGregorianStr } from '../utils/jalali';

export const TRANSACTION_TYPES = {
  EXPENSE: 'هزینه',
  INCOME: 'درآمد',
  TRANSFER: 'کارت‌به‌کارت'
};

export const ICON_OPTIONS = [
  'Utensils',
  'Coffee',
  'Car',
  'ShoppingBag',
  'Zap',
  'Home',
  'HeartPulse',
  'Shirt',
  'Gamepad2',
  'GraduationCap',
  'Gift',
  'Wallet',
  'Briefcase',
  'TrendingUp',
  'ArrowLeftRight',
  'Tag',
  'Smartphone',
  'Plane',
  'Wrench',
  'Croissant',
  'Fuel',
  'Coins'
];

export const COLOR_OPTIONS = [
  '#a1a1aa', // zinc
  '#d4d4d8', // silver
  '#94a3b8', // slate
  '#64748b', // slate-dark
  '#60a5fa', // blue
  '#38bdf8', // sky
  '#3b82f6', // blue-vivid
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#a78bfa', // violet-light
  '#ec4899', // pink
  '#f43f5e'  // rose
];

// Legacy palette tokens from older backups, matched numerically and remapped
// to the neutral Goadex palette when old local data is loaded.
const LEGACY_PALETTE = [
  [16, 185, 129],
  [5, 150, 105],
  [15, 118, 110],
  [4, 120, 87],
  [52, 211, 153],
  [110, 231, 183]
];

const LEGACY_COLOR_REMAP = Object.fromEntries([
  ...LEGACY_PALETTE.map(([r, g, b]) => [
    `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`,
    '#94a3b8'
  ]),
  ['#84cc16', '#a1a1aa'],
  ['#ee6a3c', '#a1a1aa'],
  ['#f97316', '#a1a1aa'],
  ['#f59e0b', '#a1a1aa'],
  ['#eab308', '#a1a1aa'],
  ['#b45309', '#94a3b8'],
  ['#d97706', '#a1a1aa'],
  ['#ea580c', '#a1a1aa'],
  ['#fb923c', '#a1a1aa'],
  ['#fbbf24', '#a1a1aa'],
  ['#facc15', '#a1a1aa'],
  ['#fde047', '#a1a1aa']
]);

export function normalizeThemeColor(color) {
  if (!color) return color;
  return LEGACY_COLOR_REMAP[String(color).toLowerCase()] || color;
}

export function normalizeCategories(list) {
  if (!Array.isArray(list)) return list;
  return list.map((cat) => ({ ...cat, color: normalizeThemeColor(cat.color) }));
}

export function normalizeQuickButtons(list) {
  if (!Array.isArray(list)) return list;
  return list.map((btn) => ({ ...btn, color: normalizeThemeColor(btn.color) }));
}

export const DEFAULT_CATEGORIES = [
  // Expense categories
  { id: 'cat-food', name: 'خوراک و رستوران', type: 'هزینه', icon: 'Utensils', color: '#f43f5e' },
  { id: 'cat-coffee', name: 'کافه و قهوه', type: 'هزینه', icon: 'Coffee', color: '#94a3b8' },
  { id: 'cat-transport', name: 'رفت‌وآمد و اسنپ', type: 'هزینه', icon: 'Car', color: '#60a5fa' },
  { id: 'cat-grocery', name: 'خرید روزانه', type: 'هزینه', icon: 'ShoppingBag', color: '#a78bfa' },
  { id: 'cat-bills', name: 'قبوض و اینترنت', type: 'هزینه', icon: 'Zap', color: '#64748b' },
  { id: 'cat-home', name: 'اجاره و مسکن', type: 'هزینه', icon: 'Home', color: '#8b5cf6' },
  { id: 'cat-health', name: 'سلامت و دارو', type: 'هزینه', icon: 'HeartPulse', color: '#ec4899' },
  { id: 'cat-clothes', name: 'پوشاک', type: 'هزینه', icon: 'Shirt', color: '#e879f9' },
  { id: 'cat-fun', name: 'تفریح و ورزش', type: 'هزینه', icon: 'Gamepad2', color: '#6366f1' },
  { id: 'cat-edu', name: 'آموزش', type: 'هزینه', icon: 'GraduationCap', color: '#3b82f6' },
  { id: 'cat-gift', name: 'هدیه و کمک', type: 'هزینه', icon: 'Gift', color: '#e11d48' },
  { id: 'cat-other-exp', name: 'سایر', type: 'هزینه', icon: 'Tag', color: '#71717a' },

  // Income categories
  { id: 'cat-salary', name: 'حقوق', type: 'درآمد', icon: 'Wallet', color: '#d4d4d8' },
  { id: 'cat-freelance', name: 'پروژه و فریلنس', type: 'درآمد', icon: 'Briefcase', color: '#38bdf8' },
  { id: 'cat-invest', name: 'سرمایه‌گذاری و سود', type: 'درآمد', icon: 'TrendingUp', color: '#8b5cf6' },
  { id: 'cat-other-inc', name: 'سایر درآمدها', type: 'درآمد', icon: 'Coins', color: '#cbd5e1' },

  // Transfer category
  { id: 'cat-transfer', name: 'کارت‌به‌کارت', type: 'کارت‌به‌کارت', icon: 'ArrowLeftRight', color: '#3b82f6' }
];

export const DEFAULT_ACCOUNTS = [
  'کارت ملت',
  'کارت سامان',
  'بلوبانک',
  'کیف پول نقدی'
];

export const DEFAULT_QUICK_BUTTONS = [
  {
    id: 'qb-coffee',
    title: 'قهوه',
    amount: 140000,
    type: 'هزینه',
    category: 'کافه و قهوه',
    target: 'کافه',
    account: 'بلوبانک',
    icon: 'Coffee',
    color: '#94a3b8'
  },
  {
    id: 'qb-snapp',
    title: 'اسنپ',
    amount: 85000,
    type: 'هزینه',
    category: 'رفت‌وآمد و اسنپ',
    target: 'اسنپ',
    account: 'بلوبانک',
    icon: 'Car',
    color: '#60a5fa'
  },
  {
    id: 'qb-bread',
    title: 'نان',
    amount: 35000,
    type: 'هزینه',
    category: 'خرید روزانه',
    target: 'نانوایی',
    account: 'کیف پول نقدی',
    icon: 'Croissant',
    color: '#cbd5e1'
  },
  {
    id: 'qb-lunch',
    title: 'ناهار',
    amount: 260000,
    type: 'هزینه',
    category: 'خوراک و رستوران',
    target: 'رستوران',
    account: 'کارت ملت',
    icon: 'Utensils',
    color: '#f43f5e'
  }
];

export function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'tx-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

export function createSampleTransactions() {
  const today = todayGregorianStr();
  const rows = [
    { offset: 0, time: '09:15', type: 'هزینه', title: 'قهوه صبحگاهی', category: 'کافه و قهوه', amount: 140000, target: 'کافه لمیز', account: 'بلوبانک', note: 'آمریکانو' },
    { offset: 0, time: '12:40', type: 'هزینه', title: 'ناهار کاری', category: 'خوراک و رستوران', amount: 310000, target: 'رستوران باروژ', account: 'کارت ملت', note: '' },
    { offset: -1, time: '18:20', type: 'هزینه', title: 'اسنپ برگشت', category: 'رفت‌وآمد و اسنپ', amount: 95000, target: 'اسنپ', account: 'بلوبانک', note: 'شرکت تا خانه' },
    { offset: -1, time: '20:10', type: 'کارت‌به‌کارت', title: 'سهم شام دوستان', category: 'کارت‌به‌کارت', amount: 450000, target: 'علی رضایی', account: 'کارت سامان', note: 'تسویه دورهمی' },
    { offset: -2, time: '10:30', type: 'درآمد', title: 'واریز پروژه طراحی', category: 'پروژه و فریلنس', amount: 12500000, target: 'شرکت آوا', account: 'کارت ملت', note: 'قسط اول' },
    { offset: -2, time: '15:00', type: 'هزینه', title: 'خرید سوپرمارکت', category: 'خرید روزانه', amount: 680000, target: 'هایپرمارکت', account: 'کارت ملت', note: 'میوه و لبنیات' },
    { offset: -3, time: '11:00', type: 'هزینه', title: 'قهوه', category: 'کافه و قهوه', amount: 140000, target: 'کافه ویونا', account: 'بلوبانک', note: '' },
    { offset: -4, time: '14:15', type: 'هزینه', title: 'بسته اینترنت همراه', category: 'قبوض و اینترنت', amount: 245000, target: 'ایرانسل', account: 'بلوبانک', note: 'ماهیانه' },
    { offset: -5, time: '19:45', type: 'هزینه', title: 'سفارش آنلاین', category: 'خرید روزانه', amount: 1450000, target: 'دیجی‌کالا', account: 'کارت سامان', note: 'لوازم جانبی موبایل' },
    { offset: -6, time: '09:30', type: 'هزینه', title: 'نان تازه', category: 'خرید روزانه', amount: 45000, target: 'نانوایی سنگکی', account: 'کیف پول نقدی', note: '' },
    { offset: -8, time: '16:20', type: 'هزینه', title: 'باشگاه ورزشی', category: 'تفریح و ورزش', amount: 1800000, target: 'مجموعه انرژی', account: 'کارت ملت', note: 'شهریه ماهانه' },
    { offset: -10, time: '13:10', type: 'درآمد', title: 'حقوق ماهانه', category: 'حقوق', amount: 32000000, target: 'شرکت', account: 'کارت ملت', note: '' },
    { offset: -12, time: '17:00', type: 'هزینه', title: 'داروخانه', category: 'سلامت و دارو', amount: 420000, target: 'داروخانه شبانه‌روزی', account: 'بلوبانک', note: 'ویتامین و دارو' }
  ];

  return rows.map((item) => {
    const gregorianDate = addDaysGregorian(today, item.offset);
    return {
      id: generateId(),
      jalaliDate: gregorianStrToJalaliStr(gregorianDate),
      gregorianDate,
      time: item.time || currentTimeStr(),
      type: item.type,
      title: item.title,
      category: item.category,
      amount: item.amount,
      target: item.target,
      account: item.account,
      note: item.note,
      createdAt: new Date().toISOString()
    };
  });
}
