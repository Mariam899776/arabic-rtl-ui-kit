// Digits are the first place Arabic gets treated as a translation: a number is
// printed with 1 2 3 and the reader is expected to do the mapping in their head.
// Egyptian interfaces use ٠١٢٣٤٥٦٧٨٩ for anything a person reads, so the switch
// here is a display choice, never a change to the value underneath.

export const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
export const EASTERN_ARABIC_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

// Arabic has its own decimal and thousands marks. Using '.' and ',' inside an
// Arabic number is the thing that makes ١٢٣٤٫٥ look like a date to a reader.
export const ARABIC_DECIMAL_SEPARATOR = '\u066B';
export const ARABIC_GROUP_SEPARATOR = '\u066C';

const ARABIC_INDIC_ZERO = 0x0660;
const EASTERN_ARABIC_ZERO = 0x06f0;
const ASCII_ZERO = 0x30;

export type NumeralSystem = 'arabic-indic' | 'latin';

function isArabicIndicCode(code: number): boolean {
  return code >= ARABIC_INDIC_ZERO && code <= ARABIC_INDIC_ZERO + 9;
}

function isEasternArabicCode(code: number): boolean {
  return code >= EASTERN_ARABIC_ZERO && code <= EASTERN_ARABIC_ZERO + 9;
}

export function isArabicIndicDigit(char: string): boolean {
  const code = char.codePointAt(0);
  return code !== undefined && (isArabicIndicCode(code) || isEasternArabicCode(code));
}

export function hasArabicDigits(input: string): boolean {
  for (const char of input) {
    if (isArabicIndicDigit(char)) return true;
  }
  return false;
}

export function hasLatinDigits(input: string): boolean {
  for (const char of input) {
    const code = char.codePointAt(0);
    if (code !== undefined && code >= ASCII_ZERO && code <= ASCII_ZERO + 9) return true;
  }
  return false;
}

// Everything that parses a value goes through here first, so a user typing on an
// Arabic keyboard and a user typing on an English one send the same digits.
export function toLatinDigits(input: string): string {
  let out = '';
  for (const char of input) {
    const code = char.codePointAt(0);
    if (code === undefined) continue;
    if (isArabicIndicCode(code)) out += String.fromCharCode(ASCII_ZERO + code - ARABIC_INDIC_ZERO);
    else if (isEasternArabicCode(code)) out += String.fromCharCode(ASCII_ZERO + code - EASTERN_ARABIC_ZERO);
    else if (char === ARABIC_DECIMAL_SEPARATOR) out += '.';
    else if (char === ARABIC_GROUP_SEPARATOR) out += ',';
    else out += char;
  }
  return out;
}

export interface ToArabicDigitsOptions {
  /** Also swap the decimal and thousands marks for the Arabic ones. Default true. */
  separators?: boolean;
}

export function toArabicDigits(input: string, options: ToArabicDigitsOptions = {}): string {
  const { separators = true } = options;
  let out = '';
  for (const char of input) {
    const code = char.codePointAt(0);
    if (code !== undefined && code >= ASCII_ZERO && code <= ASCII_ZERO + 9) {
      out += ARABIC_INDIC_DIGITS[code - ASCII_ZERO] ?? char;
    } else if (separators && char === '.') out += ARABIC_DECIMAL_SEPARATOR;
    else if (separators && char === ',') out += ARABIC_GROUP_SEPARATOR;
    else out += char;
  }
  return out;
}

export function formatDigits(value: string | number, numerals: NumeralSystem = 'arabic-indic'): string {
  const text = typeof value === 'number' ? String(value) : value;
  return numerals === 'latin' ? toLatinDigits(text) : toArabicDigits(text);
}
