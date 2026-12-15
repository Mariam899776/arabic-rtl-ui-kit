import { describe, expect, it } from 'vitest';
import {
  formatDigits,
  hasArabicDigits,
  hasLatinDigits,
  isArabicIndicDigit,
  toArabicDigits,
  toLatinDigits,
} from '../src/numerals/arabicDigits.js';
import { formatCount, formatCurrency, formatNumber, formatPercent, parseNumber } from '../src/numerals/format.js';

describe('digit conversion', () => {
  it('maps the ten Arabic-Indic digits to Latin and back', () => {
    expect(toLatinDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
    expect(toArabicDigits('0123456789')).toBe('٠١٢٣٤٥٦٧٨٩');
  });

  it('reads Eastern Arabic digits, which a Persian keyboard produces', () => {
    expect(toLatinDigits('۱۲۳۴')).toBe('1234');
  });

  it('swaps the Arabic decimal and thousands marks only when asked', () => {
    expect(toArabicDigits('1,234.5')).toBe('١٬٢٣٤٫٥');
    expect(toArabicDigits('1,234.5', { separators: false })).toBe('١,٢٣٤.٥');
  });

  it('leaves Arabic letters untouched', () => {
    expect(toLatinDigits('رقم ١٢٣')).toBe('رقم 123');
    expect(toArabicDigits('رقم 123')).toBe('رقم ١٢٣');
  });

  it('detects which digit system a string uses', () => {
    expect(hasArabicDigits('٤٥')).toBe(true);
    expect(hasArabicDigits('45')).toBe(false);
    expect(hasLatinDigits('45')).toBe(true);
    expect(hasLatinDigits('٤٥')).toBe(false);
    expect(isArabicIndicDigit('٧')).toBe(true);
    expect(isArabicIndicDigit('7')).toBe(false);
  });

  it('formatDigits follows the requested system', () => {
    expect(formatDigits('2026')).toBe('٢٠٢٦');
    expect(formatDigits('2026', 'latin')).toBe('2026');
    expect(formatDigits(2026, 'latin')).toBe('2026');
  });
});

describe('formatNumber', () => {
  it('groups thousands with the Arabic thousands mark by default', () => {
    expect(formatNumber(1234.5)).toBe('١٬٢٣٤٫٥');
  });

  it('can print Latin digits for a developer-facing view', () => {
    expect(formatNumber(1234.5, { numerals: 'latin' })).toBe('1,234.5');
  });

  it('rounds to the requested decimals in both systems', () => {
    expect(formatNumber(2.345, { maximumFractionDigits: 2 })).toBe('٢٫٣٥');
    expect(formatNumber(2, { minimumFractionDigits: 2 })).toBe('٢٫٠٠');
  });

  it('drops grouping when asked, which is what years and IDs need', () => {
    expect(formatNumber(2026, { useGrouping: false })).toBe('٢٠٢٦');
  });

  it('returns an empty string for values that are not numbers', () => {
    expect(formatNumber('abc')).toBe('');
    expect(formatNumber(Number.NaN)).toBe('');
  });
});

describe('parseNumber', () => {
  it('reads a number typed on an Arabic keyboard', () => {
    expect(parseNumber('١٢٣٤٫٥')).toBe(1234.5);
  });

  it('ignores thousands separators and spaces from a paste', () => {
    expect(parseNumber('1,234.5')).toBe(1234.5);
    expect(parseNumber(' 1 234.5 ')).toBe(1234.5);
  });

  it('rejects text and empty input instead of turning it into zero', () => {
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('   ')).toBeNull();
    expect(parseNumber('12abc')).toBeNull();
  });

  it('keeps negative values negative', () => {
    expect(parseNumber('-١٢٫٥')).toBe(-12.5);
  });
});

describe('money and percent', () => {
  it('puts the Egyptian pound symbol after the amount', () => {
    expect(formatCurrency(1250)).toBe('١٬٢٥٠٫٠٠ ج.م');
  });

  it('supports other Gulf currencies and zero decimals', () => {
    expect(formatCurrency(1250, { currency: 'SAR', decimals: 0 })).toBe('١٬٢٥٠ ر.س');
  });

  it('formats a percentage with the Arabic percent sign', () => {
    expect(formatPercent(0.42)).toBe('٤٢٪');
    expect(formatPercent(0.4, { fractionDigits: 1 })).toBe('٤٠٫٠٪');
  });
});

describe('Arabic plurals', () => {
  const rows = { zero: 'صفوف', one: 'صف', two: 'صفين', few: 'صفوف', many: 'صفًا', other: 'صف' };

  it('uses the six Arabic forms instead of singular and plural', () => {
    expect(formatCount(0, rows)).toBe('٠ صفوف');
    expect(formatCount(1, rows)).toBe('١ صف');
    expect(formatCount(2, rows)).toBe('٢ صفين');
    expect(formatCount(5, rows)).toBe('٥ صفوف');
    expect(formatCount(11, rows)).toBe('١١ صفًا');
    expect(formatCount(100, rows)).toBe('١٠٠ صف');
  });

  it('respects the numeral system', () => {
    expect(formatCount(3, rows, 'latin')).toBe('3 صفوف');
  });
});
