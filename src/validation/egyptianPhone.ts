import { toLatinDigits } from '../numerals/arabicDigits.js';

// A phone field that accepts "٠١٠١٢٣٤٥٦٧٨" and "+20 10 1234 5678" and stores
// one canonical value is the difference between a form that works and a form
// that loses customers. Egypt has four mobile prefixes and they are all 01x.

export type MobileCarrier = 'فودافون' | 'اتصالات' | 'أورنج' | 'وي';

export const MOBILE_PREFIXES: Record<string, MobileCarrier> = {
  '010': 'فودافون',
  '011': 'اتصالات',
  '012': 'أورنج',
  '015': 'وي',
};

export type PhoneErrorCode =
  | 'required'
  | 'empty'
  | 'too-short'
  | 'too-long'
  | 'bad-prefix'
  | 'not-egyptian'
  | 'not-a-number';

export interface PhoneValidation {
  valid: boolean;
  /** `+201012345678` — what you store. */
  normalized: string | null;
  /** `01012345678` — what you show back to the person. */
  national: string | null;
  /** Pretty form: `010 1234 5678`. */
  formatted: string | null;
  carrier: MobileCarrier | null;
  error: { code: PhoneErrorCode; message: string } | null;
}

const ERROR_MESSAGES: Record<PhoneErrorCode, string> = {
  required: 'رقم الموبايل مطلوب',
  empty: 'اكتب رقم الموبايل',
  'too-short': 'الرقم ناقص، لازم ١١ رقم',
  'too-long': 'الرقم أطول من اللازم، لازم ١١ رقم',
  'bad-prefix': 'الرقم لازم يبدأ بـ ٠١٠ أو ٠١١ أو ٠١٢ أو ٠١٥',
  'not-egyptian': 'ده مش رقم مصري',
  'not-a-number': 'الرقم فيه حروف أو رموز مش مسموحة',
};

function fail(code: PhoneErrorCode, partial: Partial<PhoneValidation> = {}): PhoneValidation {
  return {
    valid: false,
    normalized: null,
    national: null,
    formatted: null,
    carrier: null,
    error: { code, message: ERROR_MESSAGES[code] },
    ...partial,
  };
}

/** Digits only, Arabic-Indic digits converted, common separators dropped. */
export function normalizePhoneDigits(input: string): string {
  return toLatinDigits(input)
    .replace(/[^\d+]/g, '')
    .replace(/(?!^)\+/g, '');
}

export function formatEgyptianMobile(national: string): string {
  if (national.length !== 11) return national;
  return `${national.slice(0, 3)} ${national.slice(3, 7)} ${national.slice(7)}`;
}

export function validateEgyptianMobile(input: string | null | undefined): PhoneValidation {
  if (input === null || input === undefined) return fail('required');
  const raw = String(input).trim();
  if (raw === '') return fail('empty');

  const cleaned = normalizePhoneDigits(raw);
  if (cleaned === '') return fail('not-a-number');
  if (/[A-Za-z\u0600-\u06ff]/.test(toLatinDigits(raw).replace(/[\d\s\-().+]/g, ''))) return fail('not-a-number');

  let national = cleaned.replace(/^\+/, '');
  if (national.startsWith('00')) national = national.slice(2);
  if (national.startsWith('20')) national = national.slice(2);
  if (national.startsWith('0')) {
    // already national form
  } else if (national.length === 10 && national.startsWith('1')) {
    national = `0${national}`;
  } else {
    return fail('not-egyptian');
  }

  if (national.length < 11) return fail('too-short');
  if (national.length > 11) return fail('too-long');

  const prefix = national.slice(0, 3);
  const carrier = MOBILE_PREFIXES[prefix];
  if (!carrier) return fail('bad-prefix');
  if (!/^01[0125]\d{8}$/.test(national)) return fail('not-a-number');

  return {
    valid: true,
    normalized: `+20${national.slice(1)}`,
    national,
    formatted: formatEgyptianMobile(national),
    carrier,
    error: null,
  };
}

export interface LandlineValidation {
  valid: boolean;
  normalized: string | null;
  areaCode: string | null;
  areaName: string | null;
  error: { code: PhoneErrorCode; message: string } | null;
}

const AREA_CODES: Record<string, { name: string; digits: number }> = {
  '2': { name: 'القاهرة والجيزة والقليوبية', digits: 8 },
  '3': { name: 'الإسكندرية', digits: 7 },
  '40': { name: 'الغربية', digits: 7 },
  '45': { name: 'البحيرة', digits: 7 },
  '46': { name: 'مطروح', digits: 7 },
  '47': { name: 'كفر الشيخ', digits: 7 },
  '48': { name: 'المنوفية', digits: 7 },
  '50': { name: 'الدقهلية', digits: 7 },
  '55': { name: 'الشرقية', digits: 7 },
  '57': { name: 'دمياط', digits: 7 },
  '62': { name: 'بورسعيد', digits: 7 },
  '64': { name: 'الإسماعيلية', digits: 7 },
  '65': { name: 'البحر الأحمر', digits: 7 },
  '66': { name: 'السويس', digits: 7 },
  '68': { name: 'جنوب سيناء', digits: 7 },
  '69': { name: 'شمال سيناء', digits: 7 },
  '82': { name: 'بني سويف', digits: 7 },
  '84': { name: 'الفيوم', digits: 7 },
  '86': { name: 'المنيا', digits: 7 },
  '88': { name: 'أسيوط', digits: 7 },
  '92': { name: 'الأقصر', digits: 7 },
  '95': { name: 'الأقصر', digits: 7 },
  '96': { name: 'قنا', digits: 7 },
  '97': { name: 'أسوان', digits: 7 },
};

export function validateEgyptianLandline(input: string | null | undefined): LandlineValidation {
  const result: LandlineValidation = { valid: false, normalized: null, areaCode: null, areaName: null, error: null };
  if (!input || String(input).trim() === '') {
    return { ...result, error: { code: 'empty', message: ERROR_MESSAGES.empty } };
  }
  let digits = normalizePhoneDigits(String(input)).replace(/^\+/, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('20')) digits = digits.slice(2);
  digits = digits.replace(/^0/, '');

  const oneDigit = AREA_CODES[digits.slice(0, 1)];
  const twoDigit = AREA_CODES[digits.slice(0, 2)];
  const area = oneDigit ?? twoDigit;
  if (!area) return { ...result, error: { code: 'not-egyptian', message: ERROR_MESSAGES['not-egyptian'] } };
  const codeLength = oneDigit ? 1 : 2;
  const local = digits.slice(codeLength);
  if (local.length !== area.digits) {
    return {
      ...result,
      error: {
        code: local.length < area.digits ? 'too-short' : 'too-long',
        message: ERROR_MESSAGES[local.length < area.digits ? 'too-short' : 'too-long'],
      },
    };
  }
  const areaCode = digits.slice(0, codeLength);
  return {
    valid: true,
    normalized: `+20${digits}`,
    areaCode,
    areaName: area.name,
    error: null,
  };
}
