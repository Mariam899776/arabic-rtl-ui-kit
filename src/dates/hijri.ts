// Hijri dates are not a formatting problem, they are a calendar problem. An
// Arabic admin screen shows the Hijri date next to the Gregorian one, and a date
// picker has to be able to walk a Hijri month, which means going both ways
// between the two calendars. Intl already carries the Umm al-Qura calendar, so
// this file wraps it instead of shipping its own arithmetic table.
//
// Every date here is a civil date: a year, a month and a day with no time of
// day and no timezone. That is deliberate. A booking on 12 Rajab is the same day
// whether the server is in Cairo or Frankfurt, and mixing in a clock is how a
// date silently moves by one.

export interface HijriDate {
  year: number;
  month: number;
  day: number;
}

export interface GregorianDate {
  year: number;
  month: number;
  day: number;
}

const HIJRI_LOCALE = 'en-US-u-ca-islamic-umalqura-nu-latn';

const hijriFormatter = new Intl.DateTimeFormat(HIJRI_LOCALE, {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

// Noon UTC, so adding or subtracting whole days can never cross a daylight
// saving boundary and land on 23:00 of the day before.
function civilToDate(civil: GregorianDate): Date {
  return new Date(Date.UTC(civil.year, civil.month - 1, civil.day, 12));
}

// Internal arithmetic runs on UTC noon, so its civil date comes from UTC parts.
function dateToCivil(date: Date): GregorianDate {
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

// A Date handed in by a caller means that day where the caller is, so its civil
// date comes from local parts. Reading UTC here is how a date moves by one day
// for anybody east or west of London.
export function localCivil(date: Date): GregorianDate {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

function addDays(civil: GregorianDate, days: number): GregorianDate {
  return dateToCivil(new Date(civilToDate(civil).getTime() + days * 86_400_000));
}

function compareHijri(a: HijriDate, b: HijriDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function gregorianToHijri(input: Date | GregorianDate): HijriDate {
  const civil = input instanceof Date ? localCivil(input) : input;
  const parts = hijriFormatter.formatToParts(civilToDate(civil));
  let year = 0;
  let month = 0;
  let day = 0;
  for (const part of parts) {
    if (part.type === 'year') year = Number(part.value);
    else if (part.type === 'month') month = Number(part.value);
    else if (part.type === 'day') day = Number(part.value);
  }
  return { year, month, day };
}

export function hijriToGregorian(target: HijriDate): GregorianDate {
  const cacheKey = `${target.year}-${target.month}-${target.day}`;
  const cached = hijriToGregorianCache.get(cacheKey);
  if (cached) return cached;

  const firstOfMonth = firstDayOfHijriMonth(target.year, target.month);
  const length = hijriMonthLengthUncached(target.year, target.month);
  if (target.day < 1 || target.day > length) {
    throw new RangeError(`Hijri month ${target.year}-${target.month} has ${length} days, not ${target.day}`);
  }
  const result = addDays(firstOfMonth, target.day - 1);
  hijriToGregorianCache.set(cacheKey, result);
  return result;
}

// The month is found by walking month by month from a mean-length estimate, then
// the day is a plain offset from day 1. Finding the day directly oscillates: a
// step that overshoots the month end changes the month and the direction at once.
function firstDayOfHijriMonth(year: number, month: number): GregorianDate {
  const cacheKey = `${year}-${month}-first`;
  const cached = firstDayOfMonthCache.get(cacheKey);
  if (cached) return cached;

  const epoch = Date.UTC(622, 6, 19, 12);
  const meanMonthDays = 29.530588;
  const monthIndex = year * 12 + (month - 1);
  let guess = dateToCivil(new Date(epoch + Math.round(monthIndex * meanMonthDays) * 86_400_000));

  for (let guard = 0; guard < 120; guard += 1) {
    const current = gregorianToHijri(guess);
    const currentIndex = current.year * 12 + (current.month - 1);
    if (currentIndex === monthIndex) {
      const first = addDays(guess, 1 - current.day);
      firstDayOfMonthCache.set(cacheKey, first);
      return first;
    }
    const diff = monthIndex - currentIndex;
    guess = addDays(guess, Math.round(diff * meanMonthDays) || (diff > 0 ? 1 : -1));
  }
  throw new Error(`Could not resolve Hijri month ${year}-${month}`);
}

function hijriMonthLengthUncached(year: number, month: number): number {
  const start = firstDayOfHijriMonth(year, month);
  const next = month === 12 ? firstDayOfHijriMonth(year + 1, 1) : firstDayOfHijriMonth(year, month + 1);
  return Math.round((civilToDate(next).getTime() - civilToDate(start).getTime()) / 86_400_000);
}

export function hijriMonthLength(year: number, month: number): number {
  return hijriMonthLengthUncached(year, month);
}

const firstDayOfMonthCache = new Map<string, GregorianDate>();

export function hijriYearLength(year: number): number {
  const start = civilToDate(firstDayOfHijriMonth(year, 1)).getTime();
  const end = civilToDate(firstDayOfHijriMonth(year + 1, 1)).getTime();
  return Math.round((end - start) / 86_400_000);
}

const hijriToGregorianCache = new Map<string, GregorianDate>();

export const HIJRI_MONTHS = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
] as const;

export const GREGORIAN_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
] as const;

export const ARABIC_WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] as const;

// Week starts on Saturday in Egypt. The picker takes this from the provider, so a
// Saudi user gets Sunday and nobody has to fork the component.
export const ARABIC_WEEKDAYS_SHORT = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'] as const;

export function hijriMonthName(month: number): string {
  return HIJRI_MONTHS[Math.min(11, Math.max(0, month - 1))] ?? '';
}

export function gregorianMonthName(month: number): string {
  return GREGORIAN_MONTHS[Math.min(11, Math.max(0, month - 1))] ?? '';
}

export { civilToDate, dateToCivil, addDays };
