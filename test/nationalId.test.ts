import { describe, expect, it } from 'vitest';
import { nationalIdCheckDigit, validateEgyptianNationalId } from '../src/validation/egyptianNationalId.js';

// The check digit is recomputed here from the published weighted sum, written out
// a second time on purpose: a test that calls the function it is testing proves
// nothing about the function.
function checkDigitFor(first13: string): number {
  const weights = [2, 7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let index = 0; index < 13; index += 1) sum += Number(first13[index]) * (weights[index] ?? 0);
  return sum % 11;
}

function buildId(first13: string): string {
  return first13 + String(checkDigitFor(first13));
}

describe('check digit', () => {
  it('matches the weighted sum for every prefix it is given', () => {
    for (const prefix of ['3050921131000', '2990101011001', '3010101010101', '2881225123456']) {
      expect(nationalIdCheckDigit(prefix)).toBe(checkDigitFor(prefix));
    }
  });

  it('returns null for input that is not thirteen digits', () => {
    expect(nationalIdCheckDigit('123')).toBeNull();
    expect(nationalIdCheckDigit('30509211312ab')).toBeNull();
  });
});

describe('validating a national ID', () => {
  it('reads the birth date, gender and governorate out of a valid ID', () => {
    const id = buildId('3050921131000'); // born 2005-09-21, Sharqia, female
    const result = validateEgyptianNationalId(id, { today: new Date(2026, 11, 15) });
    expect(result.valid).toBe(true);
    expect(result.error).toBeNull();
    expect(result.birthDate).toEqual({ year: 2005, month: 9, day: 21 });
    expect(result.gender).toBe('female');
    expect(result.governorate?.name).toBe('الشرقية');
    expect(result.age).toBe(21);
  });

  it('marks an odd serial digit as male', () => {
    const id = buildId('2990101011001');
    const result = validateEgyptianNationalId(id, { today: new Date(2026, 11, 15) });
    expect(result.valid).toBe(true);
    expect(result.gender).toBe('male');
    expect(result.birthDate).toEqual({ year: 1999, month: 1, day: 1 });
  });

  it('accepts Arabic-Indic digits and spaces', () => {
    const id = buildId('3050921131000');
    const arabic = id.replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)] ?? digit);
    expect(validateEgyptianNationalId(arabic, { today: new Date(2026, 11, 15) }).valid).toBe(true);
    expect(validateEgyptianNationalId(`${id.slice(0, 7)} ${id.slice(7)}`, { today: new Date(2026, 11, 15) }).valid).toBe(true);
  });

  it('rejects a wrong check digit', () => {
    const id = buildId('3050921131000');
    const wrongLast = id.slice(0, 13) + String((Number(id[13]) + 1) % 10);
    expect(validateEgyptianNationalId(wrongLast, { today: new Date(2026, 11, 15) }).error?.code).toBe('bad-check-digit');
  });

  it('rejects an impossible birth date', () => {
    expect(validateEgyptianNationalId(buildId('3050229131001')).error?.code).toBe('bad-birth-date');
  });

  it('rejects a birth date in the future', () => {
    expect(
      validateEgyptianNationalId(buildId('3300101131000'), { today: new Date(2026, 11, 15) }).error?.code,
    ).toBe('in-the-future');
  });

  it('rejects a governorate code that does not exist', () => {
    expect(validateEgyptianNationalId(buildId('3050921991000')).error?.code).toBe('bad-governorate');
  });

  it('rejects a century digit other than 2 or 3', () => {
    expect(validateEgyptianNationalId(buildId('1050921131000')).error?.code).toBe('bad-century');
  });

  it('reports length and characters separately', () => {
    expect(validateEgyptianNationalId('305092113100').error?.code).toBe('too-short');
    expect(validateEgyptianNationalId('305092113100005').error?.code).toBe('too-long');
    expect(validateEgyptianNationalId('3050921131000a').error?.code).toBe('not-a-number');
    expect(validateEgyptianNationalId('').error?.code).toBe('required');
  });
});
