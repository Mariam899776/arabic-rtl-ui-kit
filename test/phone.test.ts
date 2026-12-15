import { describe, expect, it } from 'vitest';
import {
  formatEgyptianMobile,
  validateEgyptianLandline,
  validateEgyptianMobile,
} from '../src/validation/egyptianPhone.js';

describe('Egyptian mobile numbers', () => {
  it('accepts the national form and normalises it to +20', () => {
    const result = validateEgyptianMobile('01012345678');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('+201012345678');
    expect(result.national).toBe('01012345678');
    expect(result.formatted).toBe('010 1234 5678');
    expect(result.carrier).toBe('فودافون');
    expect(result.error).toBeNull();
  });

  it('accepts the same number with spaces, dashes and a country code', () => {
    for (const input of ['+20 101 234 5678', '+201012345678', '00201012345678', '201012345678', '0101-234-5678']) {
      const result = validateEgyptianMobile(input);
      expect(result.valid, input).toBe(true);
      expect(result.normalized).toBe('+201012345678');
    }
  });

  it('accepts Arabic-Indic digits typed on an Arabic keyboard', () => {
    const result = validateEgyptianMobile('٠١٠١٢٣٤٥٦٧٨');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('+201012345678');
  });

  it('adds the leading zero to a number pasted without it', () => {
    expect(validateEgyptianMobile('1012345678').national).toBe('01012345678');
  });

  it('knows all four carriers', () => {
    expect(validateEgyptianMobile('01112345678').carrier).toBe('اتصالات');
    expect(validateEgyptianMobile('01212345678').carrier).toBe('أورنج');
    expect(validateEgyptianMobile('01512345678').carrier).toBe('وي');
  });

  it('rejects a prefix that is not a mobile prefix', () => {
    const result = validateEgyptianMobile('01312345678');
    expect(result.valid).toBe(false);
    expect(result.error?.code).toBe('bad-prefix');
  });

  it('tells a short number apart from a long one', () => {
    expect(validateEgyptianMobile('0101234567').error?.code).toBe('too-short');
    expect(validateEgyptianMobile('010123456789').error?.code).toBe('too-long');
  });

  it('rejects letters instead of silently stripping them', () => {
    expect(validateEgyptianMobile('010abcd5678').error?.code).toBe('not-a-number');
  });

  it('distinguishes empty from missing', () => {
    expect(validateEgyptianMobile('').error?.code).toBe('empty');
    expect(validateEgyptianMobile(null).error?.code).toBe('required');
    expect(validateEgyptianMobile(undefined).error?.code).toBe('required');
  });

  it('rejects a foreign number', () => {
    expect(validateEgyptianMobile('+15551234567').valid).toBe(false);
  });

  it('formats only a complete number', () => {
    expect(formatEgyptianMobile('01012345678')).toBe('010 1234 5678');
    expect(formatEgyptianMobile('0101234')).toBe('0101234');
  });
});

describe('Egyptian landlines', () => {
  it('accepts a Cairo number, which has eight digits after the area code', () => {
    const result = validateEgyptianLandline('0223456789');
    expect(result.valid).toBe(true);
    expect(result.areaCode).toBe('2');
    expect(result.normalized).toBe('+20223456789');
  });

  it('accepts an Alexandria number, which has seven', () => {
    const result = validateEgyptianLandline('034567890');
    expect(result.valid).toBe(true);
    expect(result.areaCode).toBe('3');
  });

  it('accepts a two-digit area code', () => {
    const result = validateEgyptianLandline('0402345678');
    expect(result.valid).toBe(true);
    expect(result.areaCode).toBe('40');
    expect(result.areaName).toBe('الغربية');
  });

  it('rejects the wrong number of digits for the area code', () => {
    expect(validateEgyptianLandline('02234567').valid).toBe(false);
  });

  it('rejects an area code that does not exist', () => {
    expect(validateEgyptianLandline('0991234567').valid).toBe(false);
  });
});
