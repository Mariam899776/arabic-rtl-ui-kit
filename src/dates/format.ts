import { formatNumber } from '../numerals/format.js';
import type { NumeralSystem } from '../numerals/arabicDigits.js';
import {
  ARABIC_WEEKDAYS,
  GREGORIAN_MONTHS,
  HIJRI_MONTHS,
  addDays,
  dateToCivil,
  localCivil,
  gregorianToHijri,
  hijriToGregorian,
  type GregorianDate,
  type HijriDate,
} from './hijri.js';

export type CalendarSystem = 'gregorian' | 'hijri' | 'both';

export interface DateFormatOptions {
  numerals?: NumeralSystem;
  calendar?: CalendarSystem;
  /** Include the weekday name in front of the date. Default false. */
  withWeekday?: boolean;
  /** Hijri years get the هـ suffix, Gregorian get م. Default true. */
  withEra?: boolean;
}

function toDate(value: Date | GregorianDate | HijriDate, calendar: CalendarSystem): GregorianDate {
  if (value instanceof Date) return localCivil(value);
  if ('day' in value && 'year' in value) {
    const candidate = value as Partial<GregorianDate & HijriDate>;
    if (typeof candidate.month !== 'number') throw new Error('Invalid date');
    if (isHijri(value, calendar)) return hijriToGregorian(value as HijriDate);
    return value as GregorianDate;
  }
  throw new Error('Invalid date');
}

function isHijri(value: Date | GregorianDate | HijriDate, calendar: CalendarSystem): boolean {
  if (value instanceof Date) return false;
  const tagged = value as HijriDate & { hijri?: boolean };
  if (tagged.hijri === true) return true;
  return calendar === 'hijri' && !(value as GregorianDate & { gregorian?: boolean }).gregorian;
}

export function formatGregorian(value: Date | GregorianDate, options: DateFormatOptions = {}): string {
  const { numerals = 'arabic-indic', withWeekday = false, withEra = true } = options;
  const civil = toDate(value, 'gregorian');
  const monthName = GREGORIAN_MONTHS[civil.month - 1] ?? '';
  const day = formatNumber(civil.day, { numerals, maximumFractionDigits: 0 });
  const year = formatNumber(civil.year, { numerals, useGrouping: false, maximumFractionDigits: 0 });
  const body = `${day} ${monthName} ${year}${withEra ? ' م' : ''}`;
  if (!withWeekday) return body;
  return `${weekdayName(civil)} ${body}`;
}

export function formatHijri(value: Date | HijriDate, options: DateFormatOptions = {}): string {
  const { numerals = 'arabic-indic', withWeekday = false, withEra = true } = options;
  const hijri = value instanceof Date ? gregorianToHijri(value) : value;
  const monthName = HIJRI_MONTHS[hijri.month - 1] ?? '';
  const day = formatNumber(hijri.day, { numerals, maximumFractionDigits: 0 });
  const year = formatNumber(hijri.year, { numerals, useGrouping: false, maximumFractionDigits: 0 });
  const body = `${day} ${monthName} ${year}${withEra ? ' هـ' : ''}`;
  if (!withWeekday) return body;
  const civil = hijriToGregorian(hijri);
  return `${weekdayName(civil)} ${body}`;
}

// The dual label is the whole point: one line, Hijri first because that is the
// date the reader plans by, Gregorian second because that is the date the system
// stores. Both always present so nobody has to convert in their head.
export function formatDual(value: Date | GregorianDate | HijriDate, options: DateFormatOptions = {}): string {
  const { numerals = 'arabic-indic', withWeekday = false } = options;
  const civil = value instanceof Date ? localCivil(value) : hijriToGregorianIfNeeded(value);
  const hijri = gregorianToHijri(civil);
  return `${formatHijri(hijri, { numerals, withWeekday })} · ${formatGregorian(civil, { numerals })}`;
}

function hijriToGregorianIfNeeded(value: GregorianDate | HijriDate): GregorianDate {
  const tagged = value as HijriDate & { hijri?: boolean };
  return tagged.hijri === true ? hijriToGregorian(value as HijriDate) : (value as GregorianDate);
}

export function formatDate(
  value: Date | GregorianDate | HijriDate,
  options: DateFormatOptions = {},
): string {
  const calendar = options.calendar ?? 'both';
  if (calendar === 'hijri') {
    const hijri = value instanceof Date ? gregorianToHijri(value) : value;
    return formatHijri(hijri as HijriDate | Date, options);
  }
  if (calendar === 'gregorian') {
    const civil = value instanceof Date ? localCivil(value) : hijriToGregorianIfNeeded(value as GregorianDate | HijriDate);
    return formatGregorian(civil, options);
  }
  return formatDual(value, options);
}

export function weekdayName(value: Date | GregorianDate): string {
  const civil = value instanceof Date ? localCivil(value) : value;
  const date = new Date(Date.UTC(civil.year, civil.month - 1, civil.day, 12));
  return ARABIC_WEEKDAYS[date.getUTCDay()] ?? '';
}

/** ISO `yyyy-mm-dd`, always Latin digits, because this is the value a system stores. */
export function toISODate(value: Date | GregorianDate): string {
  const civil = value instanceof Date ? localCivil(value) : value;
  const month = String(civil.month).padStart(2, '0');
  const day = String(civil.day).padStart(2, '0');
  return `${civil.year}-${month}-${day}`;
}

export function fromISODate(iso: string): GregorianDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isValidGregorianDate({ year, month, day })) return null;
  return { year, month, day };
}

export function isValidGregorianDate(value: GregorianDate): boolean {
  if (value.month < 1 || value.month > 12) return false;
  if (value.day < 1) return false;
  const date = new Date(Date.UTC(value.year, value.month - 1, value.day, 12));
  return date.getUTCMonth() === value.month - 1 && date.getUTCDate() === value.day;
}

export function daysInGregorianMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0, 12)).getUTCDate();
}

export function startOfGregorianMonth(value: Date | GregorianDate): GregorianDate {
  const civil = value instanceof Date ? localCivil(value) : value;
  return { year: civil.year, month: civil.month, day: 1 };
}

export function addGregorianMonths(value: GregorianDate, months: number): GregorianDate {
  const total = value.year * 12 + (value.month - 1) + months;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  const day = Math.min(value.day, daysInGregorianMonth(year, month));
  return { year, month, day };
}

export function addHijriMonths(value: HijriDate, months: number): HijriDate {
  const total = value.year * 12 + (value.month - 1) + months;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  return { year, month, day: value.day };
}

export function addCalendarDays(value: Date | GregorianDate, days: number): GregorianDate {
  const civil = value instanceof Date ? localCivil(value) : value;
  return addDays(civil, days);
}

export function isSameDay(a: Date | GregorianDate, b: Date | GregorianDate): boolean {
  const left = a instanceof Date ? localCivil(a) : a;
  const right = b instanceof Date ? localCivil(b) : b;
  return left.year === right.year && left.month === right.month && left.day === right.day;
}

/** 0 = Sunday. Used to place the first day of a month in a 7-column grid. */
export function weekdayIndex(value: Date | GregorianDate): number {
  const civil = value instanceof Date ? localCivil(value) : value;
  return new Date(Date.UTC(civil.year, civil.month - 1, civil.day, 12)).getUTCDay();
}

export { gregorianToHijri, hijriToGregorian, hijriMonthLength } from './hijri.js';
export type { GregorianDate, HijriDate };
