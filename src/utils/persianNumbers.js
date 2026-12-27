const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toFaDigits(input) {
  if (input === null || input === undefined) return '';
  return String(input).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function toEnDigits(input) {
  if (input === null || input === undefined) return '';
  return String(input)
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function parseNumericInput(str) {
  const en = toEnDigits(str).replace(/[^\d]/g, '');
  if (!en) return 0;
  return Number(en) || 0;
}

export function formatMoney(amount, withUnit = false) {
  const num = Math.round(Number(amount) || 0);
  const abs = Math.abs(num);
  const formatted = toFaDigits(abs.toLocaleString('en-US'));
  const signed = num < 0 ? `−${formatted}` : formatted;
  return withUnit ? `${signed} تومان` : signed;
}

export function formatMoneyInput(raw) {
  const digits = toEnDigits(raw).replace(/[^\d]/g, '');
  if (!digits) return '';
  const num = Number(digits);
  if (!num) return '';
  return toFaDigits(num.toLocaleString('en-US'));
}

export function formatCompactToman(amount) {
  const num = Number(amount) || 0;
  const abs = Math.abs(num);
  const sign = num < 0 ? '−' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}${toFaDigits((abs / 1_000_000_000).toFixed(1).replace(/\.0$/, ''))} م‌م`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${toFaDigits((abs / 1_000_000).toFixed(1).replace(/\.0$/, ''))} م`;
  }
  if (abs >= 1_000) {
    return `${sign}${toFaDigits(Math.round(abs / 1_000))} ه`;
  }
  return `${sign}${toFaDigits(abs)}`;
}

// Persian number to words (تبدیل عدد به حروف فارسی)
const ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
const TEENS = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const HUNDREDS = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
const SCALES = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون'];

function threeDigitsToWords(n) {
  const parts = [];
  const h = Math.floor(n / 100);
  const rest = n % 100;
  if (h > 0) parts.push(HUNDREDS[h]);
  if (rest >= 10 && rest < 20) {
    parts.push(TEENS[rest - 10]);
  } else {
    const t = Math.floor(rest / 10);
    const o = rest % 10;
    if (t > 0) parts.push(TENS[t]);
    if (o > 0) parts.push(ONES[o]);
  }
  return parts.join(' و ');
}

export function numberToPersianWords(value) {
  const num = Math.floor(Math.abs(Number(value) || 0));
  if (num === 0) return 'صفر';
  const chunks = [];
  let temp = num;
  let scaleIdx = 0;

  while (temp > 0 && scaleIdx < SCALES.length) {
    const part = temp % 1000;
    if (part > 0) {
      const words = threeDigitsToWords(part);
      const scale = SCALES[scaleIdx];
      chunks.unshift(scale ? `${words} ${scale}` : words);
    }
    temp = Math.floor(temp / 1000);
    scaleIdx += 1;
  }

  return chunks.join(' و ');
}

export function amountToPersianToman(value) {
  const num = Math.floor(Number(value) || 0);
  if (!num) return '';
  return `${numberToPersianWords(Math.abs(num))} تومان`;
}

export function formatPercent(value) {
  const abs = Math.abs(value);
  return `${toFaDigits(abs >= 10 ? Math.round(abs) : abs.toFixed(1).replace(/\.0$/, ''))}٪`;
}
