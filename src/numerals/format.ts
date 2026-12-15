import { ARABIC_DECIMAL_SEPARATOR, ARABIC_GROUP_SEPARATOR, toArabicDigits, toLatinDigits } from './arabicDigits.js';
import type { NumeralSystem } from './arabicDigits.js';

export interface NumberFormatOptions {
  /** Which digit shapes the reader sees. The value never changes. Default arabic-indic. */
  numerals?: NumeralSystem;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  /** Group thousands with the Arabic thousands mark. Default true. */
  useGrouping?: boolean;
}

const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = JSON.stringify(options);
  const cached = formatterCache.get(key);
  if (cached) return cached;
  const created = new Intl.NumberFormat('en-US', options);
  formatterCache.set(key, created);
  return created;
}

// The number is formatted with the Latin locale and then the digit shapes are
// swapped. That keeps grouping and rounding identical whichever shape is shown,
// so switching to Latin numerals never changes a value's meaning.
export function formatNumber(value: number | string, options: NumberFormatOptions = {}): string {
  const { numerals = 'arabic-indic', minimumFractionDigits, maximumFractionDigits, useGrouping = true } = options;
  const parsed = typeof value === 'string' ? parseNumber(value) : value;
  if (parsed === null || !Number.isFinite(parsed)) return '';
  const intlOptions: Intl.NumberFormatOptions = { useGrouping };
  if (minimumFractionDigits !== undefined) intlOptions.minimumFractionDigits = minimumFractionDigits;
  if (maximumFractionDigits !== undefined) intlOptions.maximumFractionDigits = maximumFractionDigits;
  const text = getFormatter(intlOptions).format(parsed);
  return numerals === 'latin' ? text : toArabicDigits(text);
}

// Accepts what a person actually types: Arabic digits, Arabic decimal mark,
// spaces as thousand separators, a trailing currency word left over from a paste.
export function parseNumber(input: string): number | null {
  const normalized = toLatinDigits(input)
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => toLatinDigits(digit))
    .replace(/[\s\u00a0\u202f']/g, '')
    .replace(/,/g, '')
    .trim();
  if (normalized === '') return null;
  if (!/^-?\d*\.?\d+$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function formatPercent(value: number, options: NumberFormatOptions & { fractionDigits?: number } = {}): string {
  const { fractionDigits = 0, ...rest } = options;
  const percent = value * 100;
  const text = formatNumber(percent, {
    ...rest,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return text === '' ? '' : `${text}٪`;
}

export const CURRENCY_SYMBOLS: Record<string, string> = {
  EGP: 'ج.م',
  SAR: 'ر.س',
  AED: 'د.إ',
  KWD: 'د.ك',
  QAR: 'ر.ق',
  JOD: 'د.أ',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export interface CurrencyFormatOptions extends NumberFormatOptions {
  /** ISO code. Default EGP, because that is the currency of the market this kit is for. */
  currency?: string;
  /** Default 2. Use 0 for whole pounds when the interface reads better that way. */
  decimals?: number;
  /** Put the symbol after the number, which is how Arabic reads an amount. Default true. */
  symbolAfter?: boolean;
}

export function formatCurrency(value: number | string, options: CurrencyFormatOptions = {}): string {
  const { currency = 'EGP', decimals = 2, symbolAfter = true, numerals = 'arabic-indic', ...rest } = options;
  const text = formatNumber(value, {
    ...rest,
    numerals,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (text === '') return '';
  const symbol = CURRENCY_SYMBOLS[currency] ?? currency;
  return symbolAfter ? `${text} ${symbol}` : `${symbol} ${text}`;
}

// Arabic has six plural forms, not two. A table footer that says "5 صفوف" and a
// counter that says "١ صف" are the same feature done twice without this.
export interface ArabicPluralForms {
  zero?: string;
  one: string;
  two: string;
  few: string;
  many: string;
  other?: string;
}

const pluralRules = new Intl.PluralRules('ar-EG');

export function formatCount(count: number, forms: ArabicPluralForms, numerals: NumeralSystem = 'arabic-indic'): string {
  const category = pluralRules.select(count);
  const word =
    category === 'zero'
      ? forms.zero ?? forms.other ?? forms.many
      : category === 'one'
        ? forms.one
        : category === 'two'
          ? forms.two
          : category === 'few'
            ? forms.few
            : category === 'many'
              ? forms.many
              : forms.other ?? forms.many;
  const digits = formatNumber(count, { numerals, maximumFractionDigits: 0 });
  return `${digits} ${word}`;
}

export { ARABIC_DECIMAL_SEPARATOR, ARABIC_GROUP_SEPARATOR };
