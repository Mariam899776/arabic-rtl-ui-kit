import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { NumeralSystem } from './numerals/arabicDigits.js';
import type { CalendarSystem } from './dates/format.js';

// Direction is not a prop you remember to pass on every screen, it is the thing
// the whole tree starts from. The provider puts dir="rtl" on the root once, so
// every logical CSS property and every component below already reads correctly.

export interface ArabicConfig {
  numerals: NumeralSystem;
  calendar: CalendarSystem;
  locale: string;
  direction: 'rtl' | 'ltr';
  /** 0 = Sunday, 6 = Saturday. Egypt starts the week on Saturday. */
  weekStartsOn: number;
}

export const defaultArabicConfig: ArabicConfig = {
  numerals: 'arabic-indic',
  calendar: 'both',
  locale: 'ar-EG',
  direction: 'rtl',
  weekStartsOn: 6,
};

const ArabicConfigContext = createContext<ArabicConfig>(defaultArabicConfig);

export interface ArabicProviderProps {
  children: ReactNode;
  numerals?: NumeralSystem;
  calendar?: CalendarSystem;
  locale?: string;
  direction?: 'rtl' | 'ltr';
  weekStartsOn?: number;
  className?: string;
  /** Render as a plain fragment instead of a div, when the root already exists. */
  asChild?: boolean;
}

export function ArabicProvider({
  children,
  numerals = defaultArabicConfig.numerals,
  calendar = defaultArabicConfig.calendar,
  locale = defaultArabicConfig.locale,
  direction = defaultArabicConfig.direction,
  weekStartsOn = defaultArabicConfig.weekStartsOn,
  className,
  asChild = false,
}: ArabicProviderProps): JSX.Element {
  const value = useMemo<ArabicConfig>(
    () => ({ numerals, calendar, locale, direction, weekStartsOn }),
    [numerals, calendar, locale, direction, weekStartsOn],
  );

  const content = <ArabicConfigContext.Provider value={value}>{children}</ArabicConfigContext.Provider>;

  if (asChild) return content;
  return (
    <div dir={direction} lang={locale} className={['aru-root', className].filter(Boolean).join(' ')} data-aru-root="">
      {content}
    </div>
  );
}

export function useArabicConfig(): ArabicConfig {
  return useContext(ArabicConfigContext);
}

/** The numeral system in force, so a component never has to ask twice. */
export function useNumerals(): NumeralSystem {
  return useContext(ArabicConfigContext).numerals;
}
