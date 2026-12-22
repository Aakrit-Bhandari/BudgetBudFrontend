import type { ApiBudget, ApiDate } from '../../../../api/types';
import type { BandSegment, CalendarBudget } from './types';

const COLUMNS = 4;
const ROW_COUNT = 3;
const CELL_WIDTH = 66;
const CELL_HEIGHT = 60;
const BAND_HEIGHT = 40;
const EDGE_INSET = 3;

const HUE_COUNT = 20;
const LEVELS_PER_HUE = 5;
/** First 100 colours. Budgets after that keep shifting onto new hues. */
const BAND_COLOR_COUNT = HUE_COUNT * LEVELS_PER_HUE;

function hslToHex(hue: number, saturation: number, lightness: number): string {
  const normalizedHue = ((hue % 360) + 360) % 360;
  const s = saturation / 100;
  const l = lightness / 100;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const hueSector = normalizedHue / 60;
  const second = chroma * (1 - Math.abs((hueSector % 2) - 1));
  const match = l - chroma / 2;
  const hueChannels: ReadonlyArray<readonly [number, number, number]> = [
    [chroma, second, 0],
    [second, chroma, 0],
    [0, chroma, second],
    [0, second, chroma],
    [second, 0, chroma],
    [chroma, 0, second],
  ];
  const [red, green, blue] = hueChannels[Math.floor(hueSector)] ?? hueChannels[0];

  const channel = (value: number) =>
    Math.round((value + match) * 255)
      .toString(16)
      .padStart(2, '0');

  return `#${channel(red)}${channel(green)}${channel(blue)}`;
}

function bandColor(index: number): string {
  const safeIndex = Number.isInteger(index) && index >= 0 ? index : 0;
  const cycle = Math.floor(safeIndex / BAND_COLOR_COUNT);
  const slot = safeIndex % BAND_COLOR_COUNT;
  const hueStep = 360 / HUE_COUNT;
  const hue = (slot % HUE_COUNT) * hueStep + cycle * (hueStep / 2);
  const level = Math.floor(slot / HUE_COUNT);
  const lightness = 36 + level * 8 + (cycle % 2) * 4;
  const saturation = level % 2 === 0 ? 78 : 64;

  return hslToHex(hue, saturation, Math.min(lightness, 72));
}

function colorIndexFor(budget: ApiBudget, index: number): number {
  if (Number.isInteger(budget.id) && budget.id >= 0) return budget.id;
  return index;
}

interface YearMonth {
  year: number;
  month: number;
}

function monthNumber(value: number): number | null {
  if (!Number.isInteger(value) || value < 1 || value > 12) return null;
  return value;
}

function readYearMonth(value: ApiDate | undefined): YearMonth | null {
  if (value == null) return null;

  if (Array.isArray(value)) {
    const [year, month] = value;
    if (!Number.isInteger(year) || monthNumber(month) == null) return null;
    return { year, month };
  }

  if (typeof value === 'number') {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return { year: date.getFullYear(), month: date.getMonth() + 1 };
  }

  const match = /^(\d{4})-(\d{2})/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (monthNumber(month) == null) return null;
  return { year, month };
}

function monthIndex(year: number, month: number): number {
  return year * 12 + (month - 1);
}

function clipToYear(
  budget: ApiBudget,
  year: number,
): { startMonth: number; endMonth: number } | null {
  const startMonth = monthNumber(budget.month);
  if (startMonth == null || !Number.isInteger(budget.year)) return null;

  const finish = readYearMonth(budget.finishDate);
  const endYear = finish?.year ?? budget.year;
  const endMonth = finish?.month ?? startMonth;
  if (!Number.isInteger(endYear) || monthNumber(endMonth) == null) return null;

  const start = monthIndex(budget.year, startMonth);
  const end = Math.max(start, monthIndex(endYear, endMonth));
  const from = Math.max(start, monthIndex(year, 1));
  const to = Math.min(end, monthIndex(year, 12));
  if (from > to) return null;

  return { startMonth: (from % 12) + 1, endMonth: (to % 12) + 1 };
}

export function toCalendarBudgets(
  budgets: readonly ApiBudget[],
  year: number,
): CalendarBudget[] {
  const visible: CalendarBudget[] = [];

  budgets.forEach((budget, index) => {
    const range = clipToYear(budget, year);
    if (!range) return;
    visible.push({
      id: String(budget.id),
      name: budget.budgetName?.trim() || 'Budget',
      startMonth: range.startMonth,
      endMonth: range.endMonth,
      color: bandColor(colorIndexFor(budget, index)),
    });
  });

  return visible;
}

function rowOf(month: number): number {
  return Math.floor((month - 1) / COLUMNS);
}

function columnOf(month: number): number {
  return (month - 1) % COLUMNS;
}

export function toBandSegments(
  budgets: readonly CalendarBudget[],
): BandSegment[][] {
  const rows: BandSegment[][] = Array.from({ length: ROW_COUNT }, () => []);

  for (const budget of budgets) {
    const startMonth = monthNumber(budget.startMonth);
    const endMonth = monthNumber(budget.endMonth);
    if (startMonth == null || endMonth == null || endMonth < startMonth)
      continue;

    const firstRow = rowOf(startMonth);
    const lastRow = rowOf(endMonth);

    for (let row = firstRow; row <= lastRow; row += 1) {
      const rowStart = row * COLUMNS + 1;
      const rowEnd = rowStart + COLUMNS - 1;
      const segmentStart = Math.max(startMonth, rowStart);
      const segmentEnd = Math.min(endMonth, rowEnd);
      const left = columnOf(segmentStart) * CELL_WIDTH + EDGE_INSET;
      const right = (columnOf(segmentEnd) + 1) * CELL_WIDTH - EDGE_INSET;

      rows[row].push({
        budgetId: budget.id,
        color: budget.color,
        top: row * CELL_HEIGHT + (CELL_HEIGHT - BAND_HEIGHT) / 2,
        left,
        width: right - left,
        roundStart: true,
        roundEnd: true,
      });
    }
  }

  return rows;
}
