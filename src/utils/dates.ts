import type { ApiDate } from '../api/types';

export function todayInputDate(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function monthEndInputDate(year: number, month: number): string {
  const last = new Date(year, month, 0).getDate();
  return `${year}-${String(month).padStart(2, '0')}-${String(last).padStart(2, '0')}`;
}

export function formatApiDate(value: ApiDate | undefined): string {
  if (value == null) return '';

  if (Array.isArray(value)) {
    const [year, month, day] = value;
    if (!year || !month || !day) return '';
    return formatParts(year, month, day);
  }

  if (typeof value === 'number') {
    const date = new Date(value);
    return formatParts(date.getFullYear(), date.getMonth() + 1, date.getDate());
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  return formatParts(Number(match[1]), Number(match[2]), Number(match[3]));
}

function formatParts(year: number, month: number, day: number): string {
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function monthName(month: number): string {
  return MONTH_NAMES[month - 1] ?? `Month ${month}`;
}
