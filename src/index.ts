// Arabic-first RTL kit. Everything public is exported here, in one place, so the
// typed surface a consumer sees is exactly this file.

export { ArabicProvider, useArabicConfig, useNumerals, defaultArabicConfig } from './provider.js';
export type { ArabicConfig, ArabicProviderProps } from './provider.js';

export {
  ARABIC_INDIC_DIGITS,
  EASTERN_ARABIC_DIGITS,
  ARABIC_DECIMAL_SEPARATOR,
  ARABIC_GROUP_SEPARATOR,
  formatDigits,
  hasArabicDigits,
  hasLatinDigits,
  isArabicIndicDigit,
  toArabicDigits,
  toLatinDigits,
} from './numerals/arabicDigits.js';
export type { NumeralSystem, ToArabicDigitsOptions } from './numerals/arabicDigits.js';

export {
  CURRENCY_SYMBOLS,
  formatCount,
  formatCurrency,
  formatNumber,
  formatPercent,
  parseNumber,
} from './numerals/format.js';
export type { ArabicPluralForms, CurrencyFormatOptions, NumberFormatOptions } from './numerals/format.js';

export {
  ARABIC_WEEKDAYS,
  ARABIC_WEEKDAYS_SHORT,
  GREGORIAN_MONTHS,
  HIJRI_MONTHS,
  addDays,
  gregorianToHijri,
  gregorianMonthName,
  hijriMonthLength,
  hijriMonthName,
  hijriToGregorian,
  hijriYearLength,
} from './dates/hijri.js';
export type { GregorianDate, HijriDate } from './dates/hijri.js';

export {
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
  isValidGregorianDate,
  startOfGregorianMonth,
  toISODate,
  weekdayIndex,
  weekdayName,
} from './dates/format.js';
export type { CalendarSystem, DateFormatOptions } from './dates/format.js';

export {
  MOBILE_PREFIXES,
  formatEgyptianMobile,
  normalizePhoneDigits,
  validateEgyptianLandline,
  validateEgyptianMobile,
} from './validation/egyptianPhone.js';
export type {
  LandlineValidation,
  MobileCarrier,
  PhoneErrorCode,
  PhoneValidation,
} from './validation/egyptianPhone.js';

export {
  GOVERNORATES,
  isEgyptianNationalId,
  nationalIdCheckDigit,
  validateEgyptianNationalId,
} from './validation/egyptianNationalId.js';
export type { Gender, Governorate, NationalIdErrorCode, NationalIdValidation } from './validation/egyptianNationalId.js';

export {
  FSI,
  LRI,
  LRM,
  PDI,
  RLI,
  RLM,
  balanceIsolates,
  detectDirection,
  isolate,
  isolateLtrRuns,
  isolateNumbers,
  stripBidiControls,
  visibleLength,
} from './bidi/isolate.js';
export type { Direction } from './bidi/isolate.js';

export {
  graphemeLength,
  graphemes,
  needsTruncation,
  truncate,
  truncateEnd,
  truncateMiddle,
  truncateStart,
} from './bidi/truncate.js';
export type { TruncateOptions } from './bidi/truncate.js';

export { Button } from './components/Button.js';
export type { ButtonProps } from './components/Button.js';
export { Field } from './components/Field.js';
export type { FieldProps, FieldRenderProps } from './components/Field.js';
export { TextField } from './components/TextField.js';
export type { TextFieldProps } from './components/TextField.js';
export { NumberField } from './components/NumberField.js';
export type { NumberFieldProps } from './components/NumberField.js';
export { PhoneField } from './components/PhoneField.js';
export type { PhoneFieldProps } from './components/PhoneField.js';
export { NationalIdField } from './components/NationalIdField.js';
export type { NationalIdFieldProps } from './components/NationalIdField.js';
export { Select } from './components/Select.js';
export type { SelectOption, SelectProps } from './components/Select.js';
export { DateField } from './components/DateField.js';
export type { DateFieldProps } from './components/DateField.js';
export { DataTable } from './components/DataTable.js';
export type { Column, DataTableProps } from './components/DataTable.js';
export { Dialog } from './components/Dialog.js';
export type { DialogProps } from './components/Dialog.js';
