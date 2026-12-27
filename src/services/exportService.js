import * as XLSX from 'xlsx';
import { todayJalaliStr } from '../utils/jalali';

const COLUMNS = [
  'تاریخ شمسی',
  'تاریخ میلادی',
  'ساعت',
  'نوع تراکنش',
  'عنوان',
  'دسته‌بندی',
  'مبلغ (تومان)',
  'مقصد / فروشگاه / گیرنده',
  'حساب / کارت مبدأ',
  'یادداشت'
];

function escapeCsvCell(value) {
  const s = String(value ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export function exportToCSV(transactions, filenamePrefix = 'jibyar-transactions') {
  const sorted = [...transactions].sort((a, b) =>
    `${b.gregorianDate} ${b.time}`.localeCompare(`${a.gregorianDate} ${a.time}`)
  );

  const lines = [COLUMNS.map(escapeCsvCell).join(',')];
  for (const tx of sorted) {
    lines.push(
      [
        tx.jalaliDate,
        tx.gregorianDate,
        tx.time,
        tx.type,
        tx.title,
        tx.category,
        Number(tx.amount) || 0,
        tx.target,
        tx.account,
        tx.note
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  // UTF-8 BOM ensures Excel opens Persian text cleanly without encoding issues
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const dateTag = todayJalaliStr().replace(/\//g, '-');
  triggerDownload(blob, `${filenamePrefix}-${dateTag}.csv`);
}

export function exportToExcel(transactions, filenamePrefix = 'jibyar-report') {
  const sorted = [...transactions].sort((a, b) =>
    `${b.gregorianDate} ${b.time}`.localeCompare(`${a.gregorianDate} ${a.time}`)
  );

  const txRows = sorted.map((tx) => ({
    'تاریخ شمسی': tx.jalaliDate || '',
    'تاریخ میلادی': tx.gregorianDate || '',
    'ساعت': tx.time || '',
    'نوع تراکنش': tx.type || '',
    'عنوان': tx.title || '',
    'دسته‌بندی': tx.category || '',
    'مبلغ (تومان)': Number(tx.amount) || 0,
    'مقصد / فروشگاه / گیرنده': tx.target || '',
    'حساب / کارت مبدأ': tx.account || '',
    'یادداشت': tx.note || ''
  }));

  const wb = XLSX.utils.book_new();
  const wsTx = XLSX.utils.json_to_sheet(txRows, { header: COLUMNS });
  wsTx['!views'] = [{ RTL: true }];
  wsTx['!cols'] = [
    { wch: 13 },
    { wch: 13 },
    { wch: 8 },
    { wch: 13 },
    { wch: 24 },
    { wch: 18 },
    { wch: 15 },
    { wch: 22 },
    { wch: 16 },
    { wch: 28 }
  ];
  XLSX.utils.book_append_sheet(wb, wsTx, 'تراکنش‌ها');

  // Build summary sheet by category
  const totalIncome = sorted
    .filter((t) => t.type === 'درآمد')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const totalExpense = sorted
    .filter((t) => t.type === 'هزینه')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const totalTransfer = sorted
    .filter((t) => t.type === 'کارت‌به‌کارت')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const catTotals = {};
  for (const tx of sorted) {
    if (tx.type !== 'هزینه') continue;
    catTotals[tx.category] = (catTotals[tx.category] || 0) + (Number(tx.amount) || 0);
  }

  const summaryRows = [
    ['شاخص', 'مبلغ (تومان)'],
    ['کل درآمد', totalIncome],
    ['کل هزینه', totalExpense],
    ['مجموع کارت‌به‌کارت', totalTransfer],
    ['تراز خالص (درآمد − هزینه)', totalIncome - totalExpense],
    ['', ''],
    ['دسته‌بندی هزینه', 'مجموع (تومان)'],
    ...Object.entries(catTotals).sort((a, b) => b[1] - a[1])
  ];

  const wsSum = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSum['!views'] = [{ RTL: true }];
  wsSum['!cols'] = [{ wch: 28 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsSum, 'خلاصه و گزارش');

  const dateTag = todayJalaliStr().replace(/\//g, '-');
  XLSX.writeFile(wb, `${filenamePrefix}-${dateTag}.xlsx`);
}

export function exportJsonBackup(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const dateTag = todayJalaliStr().replace(/\//g, '-');
  triggerDownload(blob, `jibyar-backup-${dateTag}.json`);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
