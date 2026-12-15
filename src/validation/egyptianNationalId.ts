import { toLatinDigits } from '../numerals/arabicDigits.js';

// The Egyptian national ID is 14 digits that are not random:
//   1        century       2 = 1900s, 3 = 2000s
//   2-7      date of birth YYMMDD
//   8-9      governorate of birth
//   10-13    serial, where an odd 13th digit means male
//   14       check digit
// A validator that only checks "14 digits" passes IDs that belong to nobody, and
// the ones it wrongly rejects are the real users. So this checks the date, the
// governorate, the check digit, and reads the rest back out.

export type Gender = 'male' | 'female';

export interface Governorate {
  code: string;
  name: string;
  nameEn: string;
}

export const GOVERNORATES: Governorate[] = [
  { code: '01', name: 'القاهرة', nameEn: 'Cairo' },
  { code: '02', name: 'الإسكندرية', nameEn: 'Alexandria' },
  { code: '03', name: 'بورسعيد', nameEn: 'Port Said' },
  { code: '04', name: 'السويس', nameEn: 'Suez' },
  { code: '11', name: 'دمياط', nameEn: 'Damietta' },
  { code: '12', name: 'الدقهلية', nameEn: 'Dakahlia' },
  { code: '13', name: 'الشرقية', nameEn: 'Sharqia' },
  { code: '14', name: 'القليوبية', nameEn: 'Qalyubia' },
  { code: '15', name: 'كفر الشيخ', nameEn: 'Kafr El Sheikh' },
  { code: '16', name: 'الغربية', nameEn: 'Gharbia' },
  { code: '17', name: 'المنوفية', nameEn: 'Monufia' },
  { code: '18', name: 'البحيرة', nameEn: 'Beheira' },
  { code: '19', name: 'الإسماعيلية', nameEn: 'Ismailia' },
  { code: '21', name: 'الجيزة', nameEn: 'Giza' },
  { code: '22', name: 'بني سويف', nameEn: 'Beni Suef' },
  { code: '23', name: 'الفيوم', nameEn: 'Fayoum' },
  { code: '24', name: 'المنيا', nameEn: 'Minya' },
  { code: '25', name: 'أسيوط', nameEn: 'Assiut' },
  { code: '26', name: 'سوهاج', nameEn: 'Sohag' },
  { code: '27', name: 'قنا', nameEn: 'Qena' },
  { code: '28', name: 'أسوان', nameEn: 'Aswan' },
  { code: '29', name: 'الأقصر', nameEn: 'Luxor' },
  { code: '31', name: 'البحر الأحمر', nameEn: 'Red Sea' },
  { code: '32', name: 'الوادي الجديد', nameEn: 'New Valley' },
  { code: '33', name: 'مطروح', nameEn: 'Matrouh' },
  { code: '34', name: 'شمال سيناء', nameEn: 'North Sinai' },
  { code: '35', name: 'جنوب سيناء', nameEn: 'South Sinai' },
  { code: '88', name: 'خارج مصر', nameEn: 'Outside Egypt' },
];

const GOVERNORATE_BY_CODE = new Map(GOVERNORATES.map((entry) => [entry.code, entry]));

export type NationalIdErrorCode =
  | 'required'
  | 'too-short'
  | 'too-long'
  | 'not-a-number'
  | 'bad-century'
  | 'bad-birth-date'
  | 'bad-governorate'
  | 'bad-check-digit'
  | 'in-the-future';

export interface NationalIdValidation {
  valid: boolean;
  normalized: string | null;
  error: { code: NationalIdErrorCode; message: string } | null;
  birthDate: { year: number; month: number; day: number } | null;
  gender: Gender | null;
  governorate: Governorate | null;
  /** Age in whole years, counted to the day. */
  age: number | null;
}

const MESSAGES: Record<NationalIdErrorCode, string> = {
  required: 'الرقم القومي مطلوب',
  'too-short': 'الرقم القومي ١٤ رقم',
  'too-long': 'الرقم القومي ١٤ رقم بالظبط',
  'not-a-number': 'الرقم القومي أرقام بس',
  'bad-century': 'أول رقم في الرقم القومي لازم يكون ٢ أو ٣',
  'bad-birth-date': 'تاريخ الميلاد اللي جوه الرقم مش صحيح',
  'bad-governorate': 'كود المحافظة اللي جوه الرقم مش معروف',
  'bad-check-digit': 'الرقم القومي فيه غلطة، راجعيه',
  'in-the-future': 'تاريخ الميلاد في المستقبل',
};

// The check digit is a weighted sum of the first 13 digits, mod 11.
const CHECK_WEIGHTS = [2, 7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2] as const;

export function nationalIdCheckDigit(first13: string): number | null {
  if (!/^\d{13}$/.test(first13)) return null;
  let sum = 0;
  for (let index = 0; index < 13; index += 1) {
    const digit = Number(first13[index]);
    const weight = CHECK_WEIGHTS[index];
    if (weight === undefined) return null;
    sum += digit * weight;
  }
  const remainder = sum % 11;
  // A remainder of 10 has no single-digit check digit, so no valid ID ends there.
  return remainder > 9 ? null : remainder;
}

export function isEgyptianNationalId(input: string | null | undefined): boolean {
  return validateEgyptianNationalId(input).valid;
}

export function validateEgyptianNationalId(
  input: string | null | undefined,
  options: { today?: Date } = {},
): NationalIdValidation {
  const empty: NationalIdValidation = {
    valid: false,
    normalized: null,
    error: null,
    birthDate: null,
    gender: null,
    governorate: null,
    age: null,
  };
  const fail = (code: NationalIdErrorCode, extra: Partial<NationalIdValidation> = {}): NationalIdValidation => ({
    ...empty,
    ...extra,
    error: { code, message: MESSAGES[code] },
  });

  if (input === null || input === undefined || String(input).trim() === '') return fail('required');
  const digits = toLatinDigits(String(input)).replace(/[\s-]/g, '');
  if (/[^\d]/.test(digits)) return fail('not-a-number');
  if (digits.length < 14) return fail('too-short');
  if (digits.length > 14) return fail('too-long');

  const centuryDigit = digits[0];
  if (centuryDigit !== '2' && centuryDigit !== '3') return fail('bad-century');
  const centuryBase = centuryDigit === '2' ? 1900 : 2000;

  const year = centuryBase + Number(digits.slice(1, 3));
  const month = Number(digits.slice(3, 5));
  const day = Number(digits.slice(5, 7));
  const birthDate = { year, month, day };
  const dateCheck = new Date(Date.UTC(year, month - 1, day, 12));
  const dateIsReal =
    dateCheck.getUTCFullYear() === year && dateCheck.getUTCMonth() === month - 1 && dateCheck.getUTCDate() === day;
  if (!dateIsReal) return fail('bad-birth-date');

  const today = options.today ?? new Date();
  if (dateCheck.getTime() > today.getTime()) return fail('in-the-future');

  const governorate = GOVERNORATE_BY_CODE.get(digits.slice(7, 9));
  if (!governorate) return fail('bad-governorate');

  const expected = nationalIdCheckDigit(digits.slice(0, 13));
  if (expected === null || Number(digits[13]) !== expected) {
    return fail('bad-check-digit', { birthDate, governorate });
  }

  const genderDigit = Number(digits[12]);
  const gender: Gender = genderDigit % 2 === 1 ? 'male' : 'female';
  const age = yearsBetween(birthDate, today);

  return {
    valid: true,
    normalized: digits,
    error: null,
    birthDate,
    gender,
    governorate,
    age,
  };
}

function yearsBetween(from: { year: number; month: number; day: number }, to: Date): number {
  let age = to.getFullYear() - from.year;
  const beforeBirthday =
    to.getMonth() + 1 < from.month || (to.getMonth() + 1 === from.month && to.getDate() < from.day);
  if (beforeBirthday) age -= 1;
  return age;
}
