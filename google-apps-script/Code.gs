/**
 * =========================================================================
 * جیب‌یار | بک‌اند Google Apps Script (Web App API)
 * =========================================================================
 * ویژگی‌ها:
 * - اتصال خودکار به شیت فعال یا ساخت یک شیت جدید در Google Drive
 * - ساخت خودکار شیت «تراکنش‌ها» با ستون‌های کامل و راست‌به‌چپ (RTL)
 * - ساخت خودکار شیت «خلاصه و گزارش» با فرمول‌های SUMIFS و QUERY برای
 *   گزارش‌های روزانه، هفتگی و ماهانه به تفکیک دسته‌بندی و گیرنده
 * - شیت «تنظیمات» برای همگام‌سازی دکمه‌های سریع، دسته‌بندی‌ها و کارت‌ها
 * - API کامل برای دریافت، افزودن، ویرایش، حذف و همگام‌سازی دسته‌ای (syncAll)
 * - جلوگیری از تداخل درخواست‌های هم‌زمان با LockService
 * =========================================================================
 */

const SHEET_NAMES = {
  TRANSACTIONS: 'تراکنش‌ها',
  REPORT: 'خلاصه و گزارش',
  CONFIG: 'تنظیمات'
};

const TRANSACTIONS_HEADERS = [
  'شناسه',
  'تاریخ شمسی',
  'تاریخ میلادی',
  'ساعت',
  'نوع تراکنش',
  'عنوان',
  'دسته‌بندی',
  'مبلغ (تومان)',
  'مقصد / فروشگاه / گیرنده',
  'حساب / کارت مبدأ',
  'یادداشت',
  'زمان ثبت'
];

const DEFAULT_CATEGORIES = [
  'خوراک و رستوران',
  'کافه و قهوه',
  'رفت‌وآمد و اسنپ',
  'خرید روزانه',
  'قبوض و اینترنت',
  'اجاره و مسکن',
  'سلامت و دارو',
  'پوشاک',
  'تفریح و ورزش',
  'آموزش',
  'هدیه و کمک',
  'حقوق',
  'پروژه و فریلنس',
  'سرمایه‌گذاری و سود',
  'سایر درآمدها',
  'کارت‌به‌کارت',
  'سایر'
];

const SPREADSHEET_TITLE = 'مدیریت مالی شخصی - جیب‌یار';
const TIMEZONE = 'Asia/Tehran';

/**
 * منوی اختصاصی در گوگل شیت
 */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('جیب‌یار')
      .addItem('راه‌اندازی / بازسازی ساختار شیت‌ها', 'setupSpreadsheet')
      .addItem('بازسازی شیت خلاصه و گزارش', 'rebuildReportSheet')
      .addItem('مشاهده شناسه و لینک شیت', 'showSheetInfo')
      .addToUi();
  } catch (e) {
    // در حالت اجرای مستقل (Standalone) ممکن است UI وجود نداشته باشد
  }
}

/**
 * دریافت یا ساخت فایل Google Sheet متصل
 */
function getSpreadsheet_() {
  let ss = null;
  try {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    ss = null;
  }

  if (ss) return ss;

  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('SHEET_ID');
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (e) {
      // اگر فایل پاک شده باشد، فایل جدید ساخته می‌شود
    }
  }

  ss = SpreadsheetApp.create(SPREADSHEET_TITLE);
  props.setProperty('SHEET_ID', ss.getId());
  setupSpreadsheet();
  return ss;
}

/**
 * تابع راه‌اندازی کامل شیت‌ها (قابل اجرا از منو یا ویرایشگر Apps Script)
 */
function setupSpreadsheet() {
  const ss = getSpreadsheet_();
  ss.setSpreadsheetTimeZone(TIMEZONE);

  const txSheet = ensureTransactionsSheet_(ss);
  ensureConfigSheet_(ss);
  buildReportSheet_(ss);

  // حذف شیت پیش‌فرض خالی Sheet1 اگر شیت‌های اصلی ساخته شده‌اند
  const defaultSheet = ss.getSheetByName('Sheet1') || ss.getSheetByName('برگه ۱');
  if (defaultSheet && ss.getSheets().length > 1) {
    try {
      ss.deleteSheet(defaultSheet);
    } catch (e) {}
  }

  ss.setActiveSheet(txSheet);
  return {
    spreadsheetId: ss.getId(),
    spreadsheetUrl: ss.getUrl(),
    spreadsheetName: ss.getName()
  };
}

/**
 * بازسازی دستی شیت خلاصه و گزارش
 */
function rebuildReportSheet() {
  const ss = getSpreadsheet_();
  ensureTransactionsSheet_(ss);
  buildReportSheet_(ss);
}

/**
 * نمایش اطلاعات فایل برای کاربر
 */
function showSheetInfo() {
  const ss = getSpreadsheet_();
  SpreadsheetApp.getUi().alert(
    'اطلاعات فایل جیب‌یار',
    'نام فایل: ' + ss.getName() + '\nشناسه: ' + ss.getId() + '\nلینک: ' + ss.getUrl(),
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

/**
 * ایجاد و قالب‌بندی شیت «تراکنش‌ها»
 */
function ensureTransactionsSheet_(ss) {
  let sheet = ss.getSheetByName(SHEET_NAMES.TRANSACTIONS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAMES.TRANSACTIONS);
  }

  sheet.setRightToLeft(true);

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, TRANSACTIONS_HEADERS.length).setValues([TRANSACTIONS_HEADERS]);
  } else {
    // اطمینان از درست بودن سرستون‌ها
    const currentHeaders = sheet.getRange(1, 1, 1, TRANSACTIONS_HEADERS.length).getValues()[0];
    const hasMismatch = TRANSACTIONS_HEADERS.some((h, i) => String(currentHeaders[i] || '').trim() !== h);
    if (hasMismatch && sheet.getLastRow() === 1) {
      sheet.getRange(1, 1, 1, TRANSACTIONS_HEADERS.length).setValues([TRANSACTIONS_HEADERS]);
    }
  }

  const headerRange = sheet.getRange(1, 1, 1, TRANSACTIONS_HEADERS.length);
  headerRange
    .setBackground('#059669')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontFamily('Vazirmatn')
    .setFontSize(10)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  sheet.setRowHeight(1, 38);
  sheet.setFrozenRows(1);

  // تنظیم عرض ستون‌ها
  const widths = [170, 110, 110, 75, 110, 190, 145, 130, 180, 135, 220, 160];
  widths.forEach((w, idx) => sheet.setColumnWidth(idx + 1, w));

  // قالب‌بندی ستون تاریخ میلادی و مبلغ
  const maxRows = Math.max(sheet.getMaxRows(), 500);
  sheet.getRange(2, 2, maxRows - 1, 1).setNumberFormat('@'); // تاریخ شمسی به صورت متن
  sheet.getRange(2, 3, maxRows - 1, 1).setNumberFormat('yyyy-mm-dd'); // تاریخ میلادی واقعی
  sheet.getRange(2, 4, maxRows - 1, 1).setNumberFormat('@'); // ساعت
  sheet.getRange(2, 8, maxRows - 1, 1).setNumberFormat('#,##0'); // مبلغ تومان

  // فیلتر روی سرستون‌ها
  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, 1, TRANSACTIONS_HEADERS.length).createFilter();
  }

  return sheet;
}

/**
 * ایجاد شیت «تنظیمات» برای ذخیره و همگام‌سازی دکمه‌های سریع، دسته‌بندی‌ها و کارت‌ها
 */
function ensureConfigSheet_(ss) {
  let sheet = ss.getSheetByName(SHEET_NAMES.CONFIG);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAMES.CONFIG);
  }
  sheet.setRightToLeft(true);

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, 3).setValues([['کلید', 'مقدار (JSON)', 'آخرین بروزرسانی']]);
    sheet.getRange(1, 1, 1, 3)
      .setBackground('#0f766e')
      .setFontColor('#ffffff')
      .setFontWeight('bold')
      .setFontFamily('Vazirmatn')
      .setHorizontalAlignment('center');
    sheet.setColumnWidth(1, 160);
    sheet.setColumnWidth(2, 420);
    sheet.setColumnWidth(3, 180);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

/**
 * ایجاد و بروزرسانی کامل شیت «خلاصه و گزارش» با فرمول‌های SUMIFS و QUERY
 */
function buildReportSheet_(ss) {
  let sheet = ss.getSheetByName(SHEET_NAMES.REPORT);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAMES.REPORT);
  }
  sheet.clear();
  sheet.clearFormats();
  sheet.setRightToLeft(true);
  sheet.setHiddenGridlines(true);

  const tx = "'" + SHEET_NAMES.TRANSACTIONS + "'";

  // عرض ستون‌ها
  const colWidths = [165, 130, 95, 130, 95, 135, 95, 30, 180, 135];
  colWidths.forEach((w, i) => sheet.setColumnWidth(i + 1, w));

  // تیتر اصلی
  sheet.getRange('A1:J1').merge()
    .setValue('گزارش هوشمند و خلاصه مالی شخصی — جیب‌یار')
    .setBackground('#064e3b')
    .setFontColor('#ffffff')
    .setFontFamily('Vazirmatn')
    .setFontSize(15)
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 48);

  sheet.getRange('A2:J2').merge()
    .setFormula('="تاریخ امروز: " & TEXT(TODAY(),"yyyy-mm-dd") & "  |  تمامی مبالغ به تومان هستند و با ثبت هر تراکنش به‌صورت خودکار محاسبه می‌شوند."')
    .setBackground('#d1fae5')
    .setFontColor('#065f46')
    .setFontFamily('Vazirmatn')
    .setFontSize(9)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(2, 28);

  // ==========================
  // بخش ۱: کارت‌های خلاصه کلی (KPI)
  // ==========================
  sheet.getRange('A4:G4').merge()
    .setValue('خلاصه وضعیت مالی')
    .setBackground('#0f766e')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontFamily('Vazirmatn')
    .setHorizontalAlignment('center');
  sheet.setRowHeight(4, 30);

  const kpiHeaders = ['شاخص مالی', 'کل تاریخچه', 'ماه اخیر (۳۰ روز)', 'هفته اخیر (۷ روز)', 'امروز', 'تعداد کل', 'میانگین ماهانه'];
  sheet.getRange(5, 1, 1, 7).setValues([kpiHeaders])
    .setBackground('#1e293b')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontFamily('Vazirmatn')
    .setFontSize(9)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(5, 30);

  const kpiRows = [
    [
      'کل درآمد',
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "درآمد")`,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "درآمد", ${tx}!$C$2:$C, ">="&(TODAY()-29), ${tx}!$C$2:$C, "<="&TODAY())`,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "درآمد", ${tx}!$C$2:$C, ">="&(TODAY()-6), ${tx}!$C$2:$C, "<="&TODAY())`,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "درآمد", ${tx}!$C$2:$C, TODAY())`,
      `=COUNTIFS(${tx}!$E$2:$E, "درآمد")`,
      `=IFERROR(C6/30, 0)`
    ],
    [
      'کل هزینه',
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "هزینه")`,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "هزینه", ${tx}!$C$2:$C, ">="&(TODAY()-29), ${tx}!$C$2:$C, "<="&TODAY())`,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "هزینه", ${tx}!$C$2:$C, ">="&(TODAY()-6), ${tx}!$C$2:$C, "<="&TODAY())`,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "هزینه", ${tx}!$C$2:$C, TODAY())`,
      `=COUNTIFS(${tx}!$E$2:$E, "هزینه")`,
      `=IFERROR(C7/30, 0)`
    ],
    [
      'کارت‌به‌کارت',
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "کارت‌به‌کارت")`,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "کارت‌به‌کارت", ${tx}!$C$2:$C, ">="&(TODAY()-29), ${tx}!$C$2:$C, "<="&TODAY())`,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "کارت‌به‌کارت", ${tx}!$C$2:$C, ">="&(TODAY()-6), ${tx}!$C$2:$C, "<="&TODAY())`,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "کارت‌به‌کارت", ${tx}!$C$2:$C, TODAY())`,
      `=COUNTIFS(${tx}!$E$2:$E, "کارت‌به‌کارت")`,
      `=IFERROR(C8/30, 0)`
    ],
    [
      'تراز خالص (درآمد − هزینه)',
      '=B6-B7',
      '=C6-C7',
      '=D6-D7',
      '=E6-E7',
      `=COUNTA(${tx}!$A$2:$A)`,
      '=G6-G7'
    ]
  ];

  sheet.getRange(6, 1, kpiRows.length, 7).setValues(kpiRows)
    .setFontFamily('Vazirmatn')
    .setFontSize(10)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  sheet.getRange('A6:G6').setBackground('#ecfdf5').setFontColor('#065f46');
  sheet.getRange('A7:G7').setBackground('#fef2f2').setFontColor('#991b1b');
  sheet.getRange('A8:G8').setBackground('#eff6ff').setFontColor('#1e40af');
  sheet.getRange('A9:G9').setBackground('#f1f5f9').setFontColor('#0f172a').setFontWeight('bold');
  sheet.getRange('B6:E9').setNumberFormat('#,##0');
  sheet.getRange('F6:F9').setNumberFormat('#,##0');
  sheet.getRange('G6:G9').setNumberFormat('#,##0');
  sheet.getRange('A4:G9').setBorder(true, true, true, true, true, true, '#cbd5e1', SpreadsheetApp.BorderStyle.SOLID);

  for (let r = 6; r <= 9; r++) sheet.setRowHeight(r, 30);

  // ==========================
  // بخش ۲: گزارش روزانه، هفتگی و ماهانه به تفکیک دسته‌بندی (SUMIFS)
  // ==========================
  sheet.getRange('A11:G11').merge()
    .setValue('گزارش هزینه‌ها به تفکیک دسته‌بندی (روزانه / هفتگی / ماهانه — SUMIFS)')
    .setBackground('#059669')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontFamily('Vazirmatn')
    .setHorizontalAlignment('center');
  sheet.setRowHeight(11, 30);

  const catHeaders = ['دسته‌بندی', 'امروز (تومان)', 'تعداد امروز', 'هفته اخیر (۷ روز)', 'تعداد هفته', 'ماه اخیر (۳۰ روز)', 'تعداد ماه'];
  sheet.getRange(12, 1, 1, 7).setValues([catHeaders])
    .setBackground('#1e293b')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontFamily('Vazirmatn')
    .setFontSize(9)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(12, 30);

  // لیست پویا از دسته‌بندی‌های ثبت‌شده + دسته‌بندی‌های پیش‌فرض
  const cats = getAllCategoriesForReport_(ss);
  const startRow = 13;
  const catRows = cats.map((cat, idx) => {
    const r = startRow + idx;
    return [
      cat,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "هزینه", ${tx}!$G$2:$G, A${r}, ${tx}!$C$2:$C, TODAY())`,
      `=COUNTIFS(${tx}!$E$2:$E, "هزینه", ${tx}!$G$2:$G, A${r}, ${tx}!$C$2:$C, TODAY())`,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "هزینه", ${tx}!$G$2:$G, A${r}, ${tx}!$C$2:$C, ">="&(TODAY()-6), ${tx}!$C$2:$C, "<="&TODAY())`,
      `=COUNTIFS(${tx}!$E$2:$E, "هزینه", ${tx}!$G$2:$G, A${r}, ${tx}!$C$2:$C, ">="&(TODAY()-6), ${tx}!$C$2:$C, "<="&TODAY())`,
      `=SUMIFS(${tx}!$H$2:$H, ${tx}!$E$2:$E, "هزینه", ${tx}!$G$2:$G, A${r}, ${tx}!$C$2:$C, ">="&(TODAY()-29), ${tx}!$C$2:$C, "<="&TODAY())`,
      `=COUNTIFS(${tx}!$E$2:$E, "هزینه", ${tx}!$G$2:$G, A${r}, ${tx}!$C$2:$C, ">="&(TODAY()-29), ${tx}!$C$2:$C, "<="&TODAY())`
    ];
  });

  if (catRows.length > 0) {
    sheet.getRange(startRow, 1, catRows.length, 7).setValues(catRows)
      .setFontFamily('Vazirmatn')
      .setFontSize(9.5)
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');

    for (let i = 0; i < catRows.length; i++) {
      sheet.getRange(startRow + i, 1, 1, 7).setBackground(i % 2 === 0 ? '#ffffff' : '#f8fafc');
      sheet.setRowHeight(startRow + i, 25);
    }

    const totalRow = startRow + catRows.length;
    sheet.getRange(totalRow, 1, 1, 7).setValues([[
      'جمع کل هزینه‌ها',
      `=SUM(B${startRow}:B${totalRow - 1})`,
      `=SUM(C${startRow}:C${totalRow - 1})`,
      `=SUM(D${startRow}:D${totalRow - 1})`,
      `=SUM(E${startRow}:E${totalRow - 1})`,
      `=SUM(F${startRow}:F${totalRow - 1})`,
      `=SUM(G${startRow}:G${totalRow - 1})`
    ]])
      .setBackground('#ecfdf5')
      .setFontColor('#065f46')
      .setFontWeight('bold')
      .setFontFamily('Vazirmatn')
      .setHorizontalAlignment('center');
    sheet.setRowHeight(totalRow, 28);

    sheet.getRange(startRow, 2, catRows.length + 1, 1).setNumberFormat('#,##0');
    sheet.getRange(startRow, 4, catRows.length + 1, 1).setNumberFormat('#,##0');
    sheet.getRange(startRow, 6, catRows.length + 1, 1).setNumberFormat('#,##0');
    sheet.getRange(startRow, 3, catRows.length + 1, 1).setNumberFormat('#,##0');
    sheet.getRange(startRow, 5, catRows.length + 1, 1).setNumberFormat('#,##0');
    sheet.getRange(startRow, 7, catRows.length + 1, 1).setNumberFormat('#,##0');

    sheet.getRange(11, 1, catRows.length + 3, 7).setBorder(true, true, true, true, true, true, '#cbd5e1', SpreadsheetApp.BorderStyle.SOLID);
  }

  // ==========================
  // بخش ۳: گزارش خودکار QUERY (رتبه‌بندی دسته‌بندی‌ها و بیشترین گیرنده‌ها)
  // ==========================
  sheet.getRange('I4:J4').merge()
    .setValue('رتبه‌بندی دسته‌بندی‌ها (QUERY)')
    .setBackground('#334155')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontFamily('Vazirmatn')
    .setHorizontalAlignment('center');

  sheet.getRange('I5').setFormula(
    `=IFERROR(QUERY(${tx}!A2:L, "SELECT G, SUM(H) WHERE E = 'هزینه' AND G <> '' GROUP BY G ORDER BY SUM(H) DESC LIMIT 20 LABEL G 'دسته‌بندی', SUM(H) 'مجموع هزینه (تومان)'", 0), "هنوز هزینه‌ای ثبت نشده")`
  ).setFontFamily('Vazirmatn').setFontSize(9.5);
  sheet.getRange('J6:J26').setNumberFormat('#,##0');

  const topMerchantsRow = 28;
  sheet.getRange(`I${topMerchantsRow}:J${topMerchantsRow}`).merge()
    .setValue('بیشترین فروشگاه‌ها / گیرندگان (QUERY)')
    .setBackground('#1d4ed8')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontFamily('Vazirmatn')
    .setHorizontalAlignment('center');
  sheet.setRowHeight(topMerchantsRow, 28);

  sheet.getRange(`I${topMerchantsRow + 1}`).setFormula(
    `=IFERROR(QUERY(${tx}!A2:L, "SELECT I, SUM(H) WHERE (E = 'هزینه' OR E = 'کارت‌به‌کارت') AND I <> '' GROUP BY I ORDER BY SUM(H) DESC LIMIT 15 LABEL I 'مقصد / گیرنده', SUM(H) 'مجموع (تومان)'", 0), "موردی ثبت نشده")`
  ).setFontFamily('Vazirmatn').setFontSize(9.5);
  sheet.getRange(`J${topMerchantsRow + 2}:J${topMerchantsRow + 20}`).setNumberFormat('#,##0');

  // گزارش ماهانه (سال-ماه) با QUERY
  const monthlyStartRow = Math.max(startRow + catRows.length + 3, 34);
  sheet.getRange(`A${monthlyStartRow}:D${monthlyStartRow}`).merge()
    .setValue('خلاصه ماهانه بر اساس تاریخ میلادی (QUERY)')
    .setBackground('#4338ca')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontFamily('Vazirmatn')
    .setHorizontalAlignment('center');
  sheet.setRowHeight(monthlyStartRow, 28);

  sheet.getRange(`A${monthlyStartRow + 1}`).setFormula(
    `=IFERROR(QUERY(${tx}!A2:L, "SELECT YEAR(C), MONTH(C)+1, E, SUM(H) WHERE C IS NOT NULL GROUP BY YEAR(C), MONTH(C)+1, E ORDER BY YEAR(C) DESC, MONTH(C)+1 DESC LABEL YEAR(C) 'سال', MONTH(C)+1 'ماه', E 'نوع', SUM(H) 'مجموع (تومان)'", 0), "تراکنشی ثبت نشده")`
  ).setFontFamily('Vazirmatn').setFontSize(9.5);
  sheet.getRange(`D${monthlyStartRow + 2}:D${monthlyStartRow + 60}`).setNumberFormat('#,##0');

  return sheet;
}

/**
 * استخراج نام دسته‌بندی‌ها از یک مقدار پیکربندی (آرایه‌ای از اشیاء یا رشته‌ها)
 * پشتیبانی از کلیدهای name / label / title و مقادیر رشته‌ای ساده
 */
function extractCategoryNames_(raw) {
  if (!Array.isArray(raw)) return [];

  const names = [];
  const seen = {};

  raw.forEach((item) => {
    let name = '';
    if (typeof item === 'string') {
      name = item;
    } else if (item && typeof item === 'object') {
      name = item.name || item.label || item.title || '';
    } else if (typeof item === 'number') {
      name = String(item);
    }

    name = String(name || '').trim();
    if (!name) return;
    if (seen[name]) return;

    seen[name] = true;
    names.push(name);
  });

  return names;
}

/**
 * استخراج همه دسته‌بندی‌ها برای ساخت جدول SUMIFS
 * - اگر config.categories در شیت «تنظیمات» آرایه غیرخالی باشد، دقیقاً همان دسته‌ها
 *   مبنای جدول گزارش قرار می‌گیرند (بدون افزودن DEFAULT_CATEGORIES)
 * - در غیر این صورت، به DEFAULT_CATEGORIES و دسته‌بندی‌های ثبت‌شده در ستون G
 *   شیت «تراکنش‌ها» بازگردانده می‌شود
 */
function getAllCategoriesForReport_(ss) {
  let config = {};
  try {
    config = readConfig_(ss) || {};
  } catch (e) {
    config = {};
  }

  const configured = extractCategoryNames_(config.categories);
  if (configured.length > 0) return configured;

  // حالت پشتیبان: تنظیمات خالی است → دسته‌های پیش‌فرض + دسته‌های موجود در تراکنش‌ها
  const set = {};
  DEFAULT_CATEGORIES.forEach((c) => { set[c] = true; });

  const txSheet = ss.getSheetByName(SHEET_NAMES.TRANSACTIONS);
  if (txSheet && txSheet.getLastRow() > 1) {
    const vals = txSheet.getRange(2, 7, txSheet.getLastRow() - 1, 1).getValues();
    vals.forEach((row) => {
      const cat = String(row[0] || '').trim();
      if (cat) set[cat] = true;
    });
  }

  return Object.keys(set);
}

/**
 * پاسخ JSON استاندارد برای Web App
 */
function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * تبدیل رشته YYYY-MM-DD به Date معتبر در منطقه زمانی تهران
 */
function parseGregorianDate_(dateStr) {
  if (!dateStr) return new Date();
  if (Object.prototype.toString.call(dateStr) === '[object Date]' && !isNaN(dateStr)) {
    return dateStr;
  }
  const m = String(dateStr).trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) return new Date();
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
}

/**
 * تبدیل سطر شیت به آبجکت تراکنش
 */
function rowToTransaction_(row) {
  const gDate = row[2];
  let gregorianDate = '';
  if (Object.prototype.toString.call(gDate) === '[object Date]' && !isNaN(gDate)) {
    gregorianDate = Utilities.formatDate(gDate, TIMEZONE, 'yyyy-MM-dd');
  } else {
    gregorianDate = String(gDate || '').trim();
  }

  let createdAt = row[11];
  if (Object.prototype.toString.call(createdAt) === '[object Date]' && !isNaN(createdAt)) {
    createdAt = createdAt.toISOString();
  } else {
    createdAt = String(createdAt || '');
  }

  return {
    id: String(row[0] || '').trim(),
    jalaliDate: String(row[1] || '').trim(),
    gregorianDate: gregorianDate,
    time: String(row[3] || '').trim(),
    type: String(row[4] || 'هزینه').trim(),
    title: String(row[5] || '').trim(),
    category: String(row[6] || 'سایر').trim(),
    amount: Number(row[7]) || 0,
    target: String(row[8] || '').trim(),
    account: String(row[9] || '').trim(),
    note: String(row[10] || '').trim(),
    createdAt: createdAt
  };
}

/**
 * تبدیل آبجکت تراکنش به آرایه سطر شیت
 */
function transactionToRow_(tx) {
  return [
    String(tx.id || Utilities.getUuid()),
    String(tx.jalaliDate || ''),
    parseGregorianDate_(tx.gregorianDate),
    String(tx.time || ''),
    String(tx.type || 'هزینه'),
    String(tx.title || ''),
    String(tx.category || 'سایر'),
    Number(tx.amount) || 0,
    String(tx.target || ''),
    String(tx.account || ''),
    String(tx.note || ''),
    String(tx.createdAt || new Date().toISOString())
  ];
}

/**
 * خواندن کل تراکنش‌ها
 */
function readAllTransactions_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const values = sheet.getRange(2, 1, lastRow - 1, TRANSACTIONS_HEADERS.length).getValues();
  return values
    .filter((row) => String(row[0] || '').trim() !== '')
    .map(rowToTransaction_);
}

/**
 * پیدا کردن شماره سطر بر اساس شناسه تراکنش
 */
function findRowById_(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return -1;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  const targetId = String(id).trim();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim() === targetId) {
      return i + 2;
    }
  }
  return -1;
}

/**
 * خواندن تنظیمات ذخیره شده (دکمه‌های سریع، دسته‌بندی‌ها، کارت‌ها)
 */
function readConfig_(ss) {
  const sheet = ensureConfigSheet_(ss);
  const lastRow = sheet.getLastRow();
  const config = {};
  if (lastRow <= 1) return config;

  const rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  rows.forEach((row) => {
    const key = String(row[0] || '').trim();
    const raw = String(row[1] || '').trim();
    if (!key || !raw) return;
    try {
      config[key] = JSON.parse(raw);
    } catch (e) {
      config[key] = raw;
    }
  });
  return config;
}

/**
 * ذخیره تنظیمات در شیت «تنظیمات»
 */
function saveConfig_(ss, configObj) {
  const sheet = ensureConfigSheet_(ss);
  const existingRows = sheet.getLastRow() > 1
    ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues().map((r) => String(r[0] || '').trim())
    : [];

  const nowStr = new Date().toISOString();
  Object.keys(configObj).forEach((key) => {
    const valStr = JSON.stringify(configObj[key]);
    const idx = existingRows.indexOf(key);
    if (idx !== -1) {
      sheet.getRange(idx + 2, 2, 1, 2).setValues([[valStr, nowStr]]);
    } else {
      sheet.appendRow([key, valStr, nowStr]);
      existingRows.push(key);
    }
  });
}

/**
 * هندلر GET — بررسی اتصال و دریافت لیست تراکنش‌ها
 */
function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'list';
    const ss = getSpreadsheet_();
    const txSheet = ensureTransactionsSheet_(ss);
    ensureConfigSheet_(ss);

    if (action === 'ping') {
      return jsonResponse_({
        ok: true,
        message: 'اتصال به جیب‌یار برقرار است',
        spreadsheetName: ss.getName(),
        spreadsheetUrl: ss.getUrl(),
        count: Math.max(txSheet.getLastRow() - 1, 0),
        timestamp: new Date().toISOString()
      });
    }

    if (action === 'list') {
      return jsonResponse_({
        ok: true,
        spreadsheetName: ss.getName(),
        spreadsheetUrl: ss.getUrl(),
        transactions: readAllTransactions_(txSheet),
        config: readConfig_(ss),
        timestamp: new Date().toISOString()
      });
    }

    if (action === 'rebuildReport') {
      buildReportSheet_(ss);
      return jsonResponse_({ ok: true, message: 'شیت خلاصه و گزارش بازسازی شد' });
    }

    return jsonResponse_({ ok: false, error: 'عملیات نامعتبر است: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/**
 * هندلر POST — افزودن، ویرایش، حذف، همگام‌سازی کامل و ذخیره تنظیمات
 * نکته: فرانت‌اند برای جلوگیری از خطای CORS با Content-Type: text/plain ارسال می‌کند.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const body = JSON.parse(rawBody);
    const action = body.action || '';

    const ss = getSpreadsheet_();
    const txSheet = ensureTransactionsSheet_(ss);
    ensureConfigSheet_(ss);

    if (action === 'ping') {
      return jsonResponse_({
        ok: true,
        message: 'اتصال برقرار است',
        spreadsheetName: ss.getName(),
        spreadsheetUrl: ss.getUrl(),
        count: Math.max(txSheet.getLastRow() - 1, 0)
      });
    }

    if (action === 'list') {
      return jsonResponse_({
        ok: true,
        spreadsheetName: ss.getName(),
        spreadsheetUrl: ss.getUrl(),
        transactions: readAllTransactions_(txSheet),
        config: readConfig_(ss)
      });
    }

    if (action === 'create') {
      const tx = body.transaction;
      if (!tx || !tx.id) {
        return jsonResponse_({ ok: false, error: 'اطلاعات تراکنش ناقص است' });
      }
      const existingRow = findRowById_(txSheet, tx.id);
      const rowData = transactionToRow_(tx);
      if (existingRow > 0) {
        txSheet.getRange(existingRow, 1, 1, TRANSACTIONS_HEADERS.length).setValues([rowData]);
      } else {
        txSheet.appendRow(rowData);
      }
      return jsonResponse_({ ok: true, id: tx.id, action: 'create' });
    }

    if (action === 'update') {
      const tx = body.transaction;
      if (!tx || !tx.id) {
        return jsonResponse_({ ok: false, error: 'شناسه تراکنش برای ویرایش ارسال نشده' });
      }
      const rowIdx = findRowById_(txSheet, tx.id);
      const rowData = transactionToRow_(tx);
      if (rowIdx > 0) {
        txSheet.getRange(rowIdx, 1, 1, TRANSACTIONS_HEADERS.length).setValues([rowData]);
      } else {
        txSheet.appendRow(rowData);
      }
      return jsonResponse_({ ok: true, id: tx.id, action: 'update' });
    }

    if (action === 'delete') {
      const id = body.id;
      if (!id) {
        return jsonResponse_({ ok: false, error: 'شناسه تراکنش برای حذف ارسال نشده' });
      }
      const rowIdx = findRowById_(txSheet, id);
      if (rowIdx > 0) {
        txSheet.deleteRow(rowIdx);
      }
      return jsonResponse_({ ok: true, id: id, deleted: rowIdx > 0 });
    }

    if (action === 'syncAll') {
      const list = Array.isArray(body.transactions) ? body.transactions : [];
      const lastRow = txSheet.getLastRow();
      if (lastRow > 1) {
        txSheet.getRange(2, 1, lastRow - 1, TRANSACTIONS_HEADERS.length).clearContent();
      }
      if (list.length > 0) {
        const rows = list.map(transactionToRow_);
        txSheet.getRange(2, 1, rows.length, TRANSACTIONS_HEADERS.length).setValues(rows);
        txSheet.getRange(2, 2, rows.length, 1).setNumberFormat('@');
        txSheet.getRange(2, 3, rows.length, 1).setNumberFormat('yyyy-mm-dd');
        txSheet.getRange(2, 4, rows.length, 1).setNumberFormat('@');
        txSheet.getRange(2, 8, rows.length, 1).setNumberFormat('#,##0');
      }
      if (body.config && typeof body.config === 'object') {
        saveConfig_(ss, body.config);
      }
      buildReportSheet_(ss);
      return jsonResponse_({
        ok: true,
        syncedCount: list.length,
        spreadsheetUrl: ss.getUrl()
      });
    }

    if (action === 'saveConfig') {
      if (body.config && typeof body.config === 'object') {
        saveConfig_(ss, body.config);
        // اگر دسته‌بندی‌ها تغییر کرده باشد، شیت «خلاصه و گزارش» بازسازی می‌شود
        // تا ردیف‌های SUMIFS دقیقاً با دسته‌بندی‌های جدید همگام بمانند.
        if (Object.prototype.hasOwnProperty.call(body.config, 'categories')) {
          buildReportSheet_(ss);
        }
      }
      return jsonResponse_({ ok: true });
    }

    if (action === 'rebuildReport') {
      buildReportSheet_(ss);
      return jsonResponse_({ ok: true, message: 'شیت خلاصه و گزارش بازسازی شد' });
    }

    return jsonResponse_({ ok: false, error: 'عملیات ناشناخته: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (e) {}
  }
}
