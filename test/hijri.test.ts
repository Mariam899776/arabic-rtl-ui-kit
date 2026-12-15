import { describe, expect, it } from 'vitest';
import { gregorianToHijri, hijriMonthLength, hijriToGregorian, hijriYearLength } from '../src/dates/hijri.js';

// The expected values below are the Umm al-Qura calendar that ships in the
// runtime's ICU data, which is the same calendar Intl uses in the browser.
describe('Gregorian to Hijri', () => {
  it('maps a known date', () => {
    expect(gregorianToHijri(new Date(2026, 11, 15))).toEqual({ year: 1448, month: 7, day: 6 });
  });

  it('maps the first day of a Hijri year', () => {
    expect(gregorianToHijri(new Date(2026, 5, 16))).toEqual({ year: 1448, month: 1, day: 1 });
  });

  it('maps the first day of Ramadan', () => {
    expect(gregorianToHijri(new Date(2025, 2, 1))).toEqual({ year: 1446, month: 9, day: 1 });
    expect(gregorianToHijri(new Date(2026, 1, 18))).toEqual({ year: 1447, month: 9, day: 1 });
  });

  it('maps dates from the previous century', () => {
    expect(gregorianToHijri(new Date(2000, 0, 1))).toEqual({ year: 1420, month: 9, day: 24 });
    expect(gregorianToHijri(new Date(1990, 5, 15))).toEqual({ year: 1410, month: 11, day: 21 });
  });

  it('accepts a civil date object as well as a Date', () => {
    expect(gregorianToHijri({ year: 2027, month: 1, day: 5 })).toEqual({ year: 1448, month: 7, day: 27 });
  });
});

describe('Hijri to Gregorian', () => {
  it('maps a known Hijri date back', () => {
    expect(hijriToGregorian({ year: 1448, month: 1, day: 1 })).toEqual({ year: 2026, month: 6, day: 16 });
    expect(hijriToGregorian({ year: 1447, month: 9, day: 1 })).toEqual({ year: 2026, month: 2, day: 18 });
  });

  it('round-trips every day of five years', () => {
    let checked = 0;
    for (let time = Date.UTC(2024, 0, 1, 12); time < Date.UTC(2029, 0, 1, 12); time += 86_400_000) {
      const date = new Date(time);
      const hijri = gregorianToHijri(date);
      const back = hijriToGregorian(hijri);
      expect({ year: back.year, month: back.month, day: back.day }).toEqual({
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate(),
      });
      checked += 1;
    }
    expect(checked).toBeGreaterThan(1800);
  });

  it('refuses a day the month does not have', () => {
    expect(() => hijriToGregorian({ year: 1448, month: 1, day: 31 })).toThrow(RangeError);
    expect(() => hijriToGregorian({ year: 1448, month: 1, day: 0 })).toThrow(RangeError);
  });
});

describe('month and year lengths', () => {
  it('every Hijri month is 29 or 30 days', () => {
    for (let month = 1; month <= 12; month += 1) {
      expect([29, 30]).toContain(hijriMonthLength(1448, month));
    }
  });

  it('a Hijri year is 354 or 355 days', () => {
    for (const year of [1446, 1447, 1448, 1449, 1450]) {
      expect([354, 355]).toContain(hijriYearLength(year));
    }
  });

  it('rolls from Dhul-Hijjah into the next year', () => {
    const lastDay = hijriToGregorian({ year: 1448, month: 12, day: 30 });
    const nextMonthFirst = hijriToGregorian({ year: 1449, month: 1, day: 1 });
    expect(hijriMonthLength(1448, 12)).toBe(30);
    expect(nextMonthFirst).toEqual({ year: lastDay.year, month: lastDay.month, day: lastDay.day + 1 });
  });
});
