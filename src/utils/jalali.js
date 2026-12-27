// Accurate, dependency-free Jalali (Shamsi) ↔ Gregorian calendar utilities

export const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند'
];

export const JALALI_WEEKDAYS = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه'
];

export const JALALI_WEEKDAYS_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

function div(a, b) {
  return Math.trunc(a / b);
}

function mod(a, b) {
  return a - Math.trunc(a / b) * b;
}

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181,
  1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178
];

function jalCal(jy) {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jm = 0;
  let jump = 0;

  if (jy < jp || jy >= BREAKS[bl - 1]) {
    throw new Error('سال شمسی خارج از بازه معتبر است: ' + jy);
  }

  for (let i = 1; i < bl; i++) {
    jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

function g2d(gy, gm, gd) {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn) {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function j2d(jy, jm, jd) {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function d2j(jdn) {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let jd, jm;
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) {
      jm = 1 + div(k, 31);
      jd = mod(k, 31) + 1;
      return { jy, jm, jd };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  jm = 7 + div(k, 30);
  jd = mod(k, 30) + 1;
  return { jy, jm, jd };
}

export function isLeapJalaliYear(jy) {
  return jalCal(jy).leap === 0;
}

export function getJalaliMonthLength(jy, jm) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isLeapJalaliYear(jy) ? 30 : 29;
}

export function toJalali(gy, gm, gd) {
  return d2j(g2d(gy, gm, gd));
}

export function toGregorian(jy, jm, jd) {
  return d2g(j2d(jy, jm, jd));
}

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function dateToGregorianStr(date) {
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function gregorianStrToDate(gStr) {
  if (!gStr) return new Date();
  const [y, m, d] = String(gStr).split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function gregorianStrToJalaliStr(gStr) {
  const d = gregorianStrToDate(gStr);
  const { jy, jm, jd } = toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return `${jy}/${pad2(jm)}/${pad2(jd)}`;
}

export function jalaliStrToGregorianStr(jStr) {
  const parts = parseJalaliStr(jStr);
  if (!parts) return todayGregorianStr();
  const { gy, gm, gd } = toGregorian(parts.jy, parts.jm, parts.jd);
  return `${gy}-${pad2(gm)}-${pad2(gd)}`;
}

export function parseJalaliStr(jStr) {
  if (!jStr) return null;
  const clean = String(jStr)
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .trim();
  const m = clean.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (!m) return null;
  const jy = Number(m[1]);
  const jm = Number(m[2]);
  const jd = Number(m[3]);
  if (jm < 1 || jm > 12 || jd < 1 || jd > 31) return null;
  return { jy, jm, jd };
}

export function formatJalaliStr(jy, jm, jd) {
  return `${jy}/${pad2(jm)}/${pad2(jd)}`;
}

export function todayGregorianStr() {
  return dateToGregorianStr(new Date());
}

export function todayJalali() {
  const now = new Date();
  return toJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function todayJalaliStr() {
  const { jy, jm, jd } = todayJalali();
  return formatJalaliStr(jy, jm, jd);
}

export function currentTimeStr() {
  const now = new Date();
  return `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
}

export function addDaysGregorian(gStr, delta) {
  const d = gregorianStrToDate(gStr);
  d.setDate(d.getDate() + delta);
  return dateToGregorianStr(d);
}

export function getPersianWeekdayIndex(gStr) {
  // 0 = Saturday, 1 = Sunday, ..., 6 = Friday
  const jsDay = gregorianStrToDate(gStr).getDay(); // 0=Sun..6=Sat
  return (jsDay + 1) % 7;
}

export function getJalaliWeekdayName(gStr) {
  return JALALI_WEEKDAYS[getPersianWeekdayIndex(gStr)] || '';
}

export function formatJalaliPretty(jStr, includeWeekday = false) {
  const parts = parseJalaliStr(jStr);
  if (!parts) return jStr || '';
  const monthName = JALALI_MONTHS[parts.jm - 1] || '';
  const faDay = toFaDigits(parts.jd);
  const faYear = toFaDigits(parts.jy);
  if (includeWeekday) {
    const gStr = jalaliStrToGregorianStr(jStr);
    const today = todayGregorianStr();
    const yesterday = addDaysGregorian(today, -1);
    if (gStr === today) return `امروز، ${faDay} ${monthName}`;
    if (gStr === yesterday) return `دیروز، ${faDay} ${monthName}`;
    return `${getJalaliWeekdayName(gStr)}، ${faDay} ${monthName} ${faYear}`;
  }
  return `${faDay} ${monthName} ${faYear}`;
}

export function formatJalaliShort(gStr) {
  const d = gregorianStrToDate(gStr);
  const { jm, jd } = toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return `${toFaDigits(jd)} ${JALALI_MONTHS[jm - 1]}`;
}

export function getPeriodRanges(period, customStart, customEnd) {
  const todayG = todayGregorianStr();
  const todayJ = todayJalali();

  if (period === 'daily') {
    return {
      start: todayG,
      end: todayG,
      prevStart: addDaysGregorian(todayG, -1),
      prevEnd: addDaysGregorian(todayG, -1),
      label: 'امروز'
    };
  }

  if (period === 'weekly') {
    // Current Iranian week (Saturday to Friday or past 7 days ending today)
    const start = addDaysGregorian(todayG, -6);
    const end = todayG;
    return {
      start,
      end,
      prevStart: addDaysGregorian(start, -7),
      prevEnd: addDaysGregorian(start, -1),
      label: '۷ روز اخیر'
    };
  }

  if (period === 'monthly') {
    // Current Jalali month
    const monthStartG = toGregorian(todayJ.jy, todayJ.jm, 1);
    const start = `${monthStartG.gy}-${pad2(monthStartG.gm)}-${pad2(monthStartG.gd)}`;
    const monthLen = getJalaliMonthLength(todayJ.jy, todayJ.jm);
    const monthEndG = toGregorian(todayJ.jy, todayJ.jm, monthLen);
    const end = `${monthEndG.gy}-${pad2(monthEndG.gm)}-${pad2(monthEndG.gd)}`;

    const prevJm = todayJ.jm === 1 ? 12 : todayJ.jm - 1;
    const prevJy = todayJ.jm === 1 ? todayJ.jy - 1 : todayJ.jy;
    const prevLen = getJalaliMonthLength(prevJy, prevJm);
    const prevStartG = toGregorian(prevJy, prevJm, 1);
    const prevEndG = toGregorian(prevJy, prevJm, prevLen);
    return {
      start,
      end,
      prevStart: `${prevStartG.gy}-${pad2(prevStartG.gm)}-${pad2(prevStartG.gd)}`,
      prevEnd: `${prevEndG.gy}-${pad2(prevEndG.gm)}-${pad2(prevEndG.gd)}`,
      label: `${JALALI_MONTHS[todayJ.jm - 1]} ${toFaDigits(todayJ.jy)}`
    };
  }

  // Custom range
  const start = customStart ? jalaliStrToGregorianStr(customStart) : addDaysGregorian(todayG, -29);
  const end = customEnd ? jalaliStrToGregorianStr(customEnd) : todayG;
  const sDate = gregorianStrToDate(start);
  const eDate = gregorianStrToDate(end);
  const spanDays = Math.max(1, Math.round((eDate - sDate) / 86400000) + 1);
  return {
    start: start <= end ? start : end,
    end: start <= end ? end : start,
    prevStart: addDaysGregorian(start <= end ? start : end, -spanDays),
    prevEnd: addDaysGregorian(start <= end ? start : end, -1),
    label: 'بازه دلخواه'
  };
}

export function daysBetweenInclusive(startG, endG) {
  const s = gregorianStrToDate(startG);
  const e = gregorianStrToDate(endG);
  return Math.max(1, Math.round((e - s) / 86400000) + 1);
}

function toFaDigits(value) {
  return String(value).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}
