import { describe, expect, it } from 'vitest';
import {
  addCalendarDays,
  addGregorianMonths,
  addHijriMonths,
  daysInGregorianMonth,
  formatDate,
  formatDual,
  formatGregorian,
  formatHijri,
  fromISODate,
  isSameDay,
  toISODate,
  weekdayIndex,
  weekdayName,
} from '../src/dates/format.js';

describe('formatting a date', () => {
  const date = new Date(2026, 11, 15);

  it('writes the Hijri date with Arabic digits and the Hijri era', () => {
    expect(formatHijri(date)).toBe('٦ رجب ١٤٤٨ هـ');
  });

  it('writes the Gregorian date in Arabic month names', () => {
    expect(formatGregorian(date)).toBe('١٥ ديسمبر ٢٠٢٦ م');
  });

  it('shows both calendars on one line', () => {
    expect(formatDual(date)).toBe('٦ رجب ١٤٤٨ هـ · ١٥ ديسمبر ٢٠٢٦ م');
  });

  it('switches to Latin digits on request', () => {
    expect(formatHijri(date, { numerals: 'latin' })).toBe('6 رجب 1448 هـ');
    expect(formatGregorian(date, { numerals: 'latin' })).toBe('15 ديسمبر 2026 م');
  });

  it('adds the weekday when asked', () => {
    expect(formatGregorian(date, { withWeekday: true })).toBe('الثلاثاء ١٥ ديسمبر ٢٠٢٦ م');
  });

  it('picks the calendar the caller asked for', () => {
    expect(formatDate(date, { calendar: 'hijri' })).toBe('٦ رجب ١٤٤٨ هـ');
    expect(formatDate(date, { calendar: 'gregorian' })).toBe('١٥ ديسمبر ٢٠٢٦ م');
    expect(formatDate(date, { calendar: 'both' })).toBe('٦ رجب ١٤٤٨ هـ · ١٥ ديسمبر ٢٠٢٦ م');
  });

  it('names the weekday in Arabic', () => {
    expect(weekdayName(date)).toBe('الثلاثاء');
    expect(weekdayName(new Date(2025, 2, 1))).toBe('السبت');
  });
});

describe('stored values', () => {
  it('keeps ISO as the storage format, always Latin digits', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('parses ISO back, and rejects a date that does not exist', () => {
    expect(fromISODate('2026-01-05')).toEqual({ year: 2026, month: 1, day: 5 });
    expect(fromISODate('2026-02-30')).toBeNull();
    expect(fromISODate('05/01/2026')).toBeNull();
  });
});

describe('calendar arithmetic', () => {
  it('knows February in a leap year', () => {
    expect(daysInGregorianMonth(2024, 2)).toBe(29);
    expect(daysInGregorianMonth(2026, 2)).toBe(28);
  });

  it('clamps the day when a month is shorter', () => {
    expect(addGregorianMonths({ year: 2026, month: 1, day: 31 }, 1)).toEqual({ year: 2026, month: 2, day: 28 });
  });

  it('wraps the year boundary in both calendars', () => {
    expect(addGregorianMonths({ year: 2026, month: 12, day: 15 }, 1)).toEqual({ year: 2027, month: 1, day: 15 });
    expect(addHijriMonths({ year: 1448, month: 12, day: 5 }, 1)).toEqual({ year: 1449, month: 1, day: 5 });
  });

  it('adds days across a month boundary', () => {
    expect(addCalendarDays({ year: 2026, month: 12, day: 31 }, 1)).toEqual({ year: 2027, month: 1, day: 1 });
  });

  it('compares days without a time of day', () => {
    expect(isSameDay(new Date(2026, 11, 15, 23, 59), new Date(2026, 11, 15, 0, 1))).toBe(true);
    expect(isSameDay(new Date(2026, 11, 15), new Date(2026, 11, 16))).toBe(false);
  });

  it('reports the weekday index used to place the first day of a month', () => {
    expect(weekdayIndex({ year: 2026, month: 12, day: 1 })).toBe(2);
  });
});
