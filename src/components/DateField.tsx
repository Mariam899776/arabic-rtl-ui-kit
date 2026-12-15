import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Field } from './Field.js';
import { useArabicConfig } from '../provider.js';
import { formatDate } from '../dates/format.js';
import { formatNumber } from '../numerals/format.js';
import {
  ARABIC_WEEKDAYS,
  ARABIC_WEEKDAYS_SHORT,
  GREGORIAN_MONTHS,
  HIJRI_MONTHS,
  addDays,
  gregorianToHijri,
  hijriMonthLength,
  hijriToGregorian,
  type GregorianDate,
} from '../dates/hijri.js';
import { daysInGregorianMonth, weekdayIndex } from '../dates/format.js';

export interface DateFieldProps {
  label: string;
  value: Date | null;
  onChange: (value: Date | null) => void;
  hint?: string;
  error?: string | null;
  required?: boolean;
  id?: string;
  disabled?: boolean;
  className?: string;
  /** Which calendar the popup grid walks. Defaults to the provider's calendar. */
  mode?: 'gregorian' | 'hijri';
  min?: Date;
  max?: Date;
}

type GridMode = 'gregorian' | 'hijri';

function toCivil(date: Date): GregorianDate {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

function fromCivil(civil: GregorianDate): Date {
  return new Date(civil.year, civil.month - 1, civil.day);
}

function compareCivil(a: GregorianDate, b: GregorianDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

// A date field that only knows Gregorian is the single most common way an Arabic
// form feels foreign. This one opens on either calendar, shows the other date
// underneath, and keeps the stored value as a normal Date.
export function DateField({
  label,
  value,
  onChange,
  hint,
  error,
  required,
  id,
  disabled,
  className,
  mode,
  min,
  max,
}: DateFieldProps): JSX.Element {
  const config = useArabicConfig();
  const generatedId = `aru-date-${useId()}`;
  const fieldId = id ?? generatedId;
  const dialogId = `${fieldId}-dialog`;

  const initialMode: GridMode = mode ?? (config.calendar === 'hijri' ? 'hijri' : 'gregorian');
  const [open, setOpen] = useState(false);
  const [gridMode, setGridMode] = useState<GridMode>(initialMode);
  const [focusDay, setFocusDay] = useState<GregorianDate>(() => (value ? toCivil(value) : toCivil(new Date())));
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const today = useMemo(() => toCivil(new Date()), []);

  const [view, setView] = useState<{ year: number; month: number }>(() => {
    const civil = value ? toCivil(value) : today;
    if (initialMode === 'hijri') {
      const hijri = gregorianToHijri(civil);
      return { year: hijri.year, month: hijri.month };
    }
    return { year: civil.year, month: civil.month };
  });

  // Opening puts focus on the day that is already selected, so the arrow keys work
  // straight away instead of after one extra click.
  useEffect(() => {
    if (!open) return;
    const target = gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]');
    target?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const openAt = (civil: GregorianDate) => {
    setFocusDay(civil);
    if (gridMode === 'hijri') {
      const hijri = gregorianToHijri(civil);
      setView({ year: hijri.year, month: hijri.month });
    } else {
      setView({ year: civil.year, month: civil.month });
    }
    setOpen(true);
  };

  const firstOfMonth: GregorianDate =
    gridMode === 'gregorian'
      ? { year: view.year, month: view.month, day: 1 }
      : hijriToGregorian({ year: view.year, month: view.month, day: 1 });

  const totalDays = gridMode === 'gregorian' ? daysInGregorianMonth(view.year, view.month) : hijriMonthLength(view.year, view.month);
  const offset = (weekdayIndex(firstOfMonth) - config.weekStartsOn + 7) % 7;

  const cells: Array<GregorianDate | null> = [];
  for (let index = 0; index < offset; index += 1) cells.push(null);
  for (let index = 0; index < totalDays; index += 1) cells.push(addDays(firstOfMonth, index));
  while (cells.length % 7 !== 0) cells.push(null);

  const weekdays = useMemo(() => {
    const names: string[] = [];
    for (let index = 0; index < 7; index += 1) {
      const weekday = (config.weekStartsOn + index) % 7;
      names.push(ARABIC_WEEKDAYS_SHORT[weekday] ?? '');
    }
    return names;
  }, [config.weekStartsOn]);

  const monthLabel =
    gridMode === 'gregorian'
      ? `${GREGORIAN_MONTHS[view.month - 1] ?? ''} ${formatNumber(view.year, { numerals: config.numerals, useGrouping: false })}`
      : `${HIJRI_MONTHS[view.month - 1] ?? ''} ${formatNumber(view.year, { numerals: config.numerals, useGrouping: false })} هـ`;

  const otherLabel =
    gridMode === 'gregorian'
      ? formatDate(firstOfMonth, { numerals: config.numerals, calendar: 'hijri' })
      : formatDate(firstOfMonth, { numerals: config.numerals, calendar: 'gregorian' });

  const shiftMonth = (delta: number) => {
    if (gridMode === 'gregorian') {
      const total = view.year * 12 + (view.month - 1) + delta;
      setView({ year: Math.floor(total / 12), month: (total % 12) + 1 });
      return;
    }
    const total = view.year * 12 + (view.month - 1) + delta;
    setView({ year: Math.floor(total / 12), month: (total % 12) + 1 });
  };

  const isDisabledDay = (civil: GregorianDate): boolean => {
    if (min && compareCivil(civil, toCivil(min)) < 0) return true;
    if (max && compareCivil(civil, toCivil(max)) > 0) return true;
    return false;
  };

  const moveFocus = (days: number) => {
    const next = addDays(focusDay, days);
    setFocusDay(next);
    if (gridMode === 'hijri') {
      const hijri = gregorianToHijri(next);
      if (hijri.year !== view.year || hijri.month !== view.month) setView({ year: hijri.year, month: hijri.month });
    } else if (next.year !== view.year || next.month !== view.month) {
      setView({ year: next.year, month: next.month });
    }
  };

  const onGridKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const rtl = config.direction === 'rtl';
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        moveFocus(rtl ? 1 : -1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        moveFocus(rtl ? -1 : 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        moveFocus(-7);
        break;
      case 'ArrowDown':
        event.preventDefault();
        moveFocus(7);
        break;
      case 'PageUp':
        event.preventDefault();
        shiftMonth(-1);
        break;
      case 'PageDown':
        event.preventDefault();
        shiftMonth(1);
        break;
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!isDisabledDay(focusDay)) {
          onChange(fromCivil(focusDay));
          setOpen(false);
        }
        break;
      }
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      default:
        break;
    }
  };

  const dayLabel = (civil: GregorianDate): string => {
    if (gridMode === 'hijri') {
      const hijri = gregorianToHijri(civil);
      return formatNumber(hijri.day, { numerals: config.numerals, maximumFractionDigits: 0 });
    }
    return formatNumber(civil.day, { numerals: config.numerals, maximumFractionDigits: 0 });
  };

  return (
    <Field label={label} hint={hint} error={error} required={required} id={fieldId} className={className}>
      {(fieldProps) => (
        <div className="aru-date" ref={rootRef}>
          <button
            {...fieldProps}
            type="button"
            ref={triggerRef}
            className={['aru-input', 'aru-date__trigger', open ? 'aru-date__trigger--open' : ''].filter(Boolean).join(' ')}
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? dialogId : undefined}
            onClick={() => {
              if (disabled) return;
              if (open) setOpen(false);
              else openAt(value ? toCivil(value) : today);
            }}
          >
            <span className={value ? '' : 'aru-date__placeholder'}>
              {value ? formatDate(value, { numerals: config.numerals, calendar: config.calendar }) : 'اختاري التاريخ'}
            </span>
            <span className="aru-date__icon" aria-hidden="true">
              ▦
            </span>
          </button>

          {open ? (
            <div className="aru-date__popup" id={dialogId} role="dialog" aria-modal="false" aria-label={`اختيار التاريخ — ${label}`}>
              <div className="aru-date__head">
                <button type="button" className="aru-date__nav" onClick={() => shiftMonth(-1)} aria-label="الشهر السابق">
                  ›
                </button>
                <div className="aru-date__titles">
                  <strong>{monthLabel}</strong>
                  <span className="aru-date__other">{otherLabel}</span>
                </div>
                <button type="button" className="aru-date__nav" onClick={() => shiftMonth(1)} aria-label="الشهر التالي">
                  ‹
                </button>
              </div>

              <div className="aru-date__modes" role="group" aria-label="نظام التاريخ">
                <button
                  type="button"
                  className={gridMode === 'gregorian' ? 'aru-chip aru-chip--on' : 'aru-chip'}
                  aria-pressed={gridMode === 'gregorian'}
                  onClick={() => {
                    setGridMode('gregorian');
                    const civil = gregorianToHijri(focusDay);
                    void civil;
                    setView({ year: focusDay.year, month: focusDay.month });
                  }}
                >
                  ميلادي
                </button>
                <button
                  type="button"
                  className={gridMode === 'hijri' ? 'aru-chip aru-chip--on' : 'aru-chip'}
                  aria-pressed={gridMode === 'hijri'}
                  onClick={() => {
                    setGridMode('hijri');
                    const hijri = gregorianToHijri(focusDay);
                    setView({ year: hijri.year, month: hijri.month });
                  }}
                >
                  هجري
                </button>
              </div>

              <div className="aru-date__grid" role="grid" onKeyDown={onGridKeyDown} tabIndex={-1} ref={gridRef}>
                <div className="aru-date__week" role="row">
                  {weekdays.map((name, index) => (
                    <span key={`${name}-${index}`} role="columnheader" className="aru-date__weekday">
                      {name}
                    </span>
                  ))}
                </div>
                <div className="aru-date__days" role="rowgroup">
                  {Array.from({ length: Math.ceil(cells.length / 7) }, (_, rowIndex) => (
                    <div className="aru-date__row" role="row" key={`row-${rowIndex}`}>
                      {cells.slice(rowIndex * 7, rowIndex * 7 + 7).map((civil, columnIndex) => {
                        if (!civil) return <span key={`empty-${rowIndex}-${columnIndex}`} className="aru-date__empty" role="gridcell" />;
                        const isFocused = compareCivil(civil, focusDay) === 0;
                        const isSelected = value ? compareCivil(civil, toCivil(value)) === 0 : false;
                        const isToday = compareCivil(civil, today) === 0;
                        const dayDisabled = isDisabledDay(civil);
                        return (
                          <button
                            key={`${civil.year}-${civil.month}-${civil.day}`}
                            type="button"
                            role="gridcell"
                            tabIndex={isFocused ? 0 : -1}
                            className={[
                              'aru-date__day',
                              isSelected ? 'aru-date__day--selected' : '',
                              isToday ? 'aru-date__day--today' : '',
                              isFocused ? 'aru-date__day--focus' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                            aria-selected={isSelected}
                            aria-current={isToday ? 'date' : undefined}
                            aria-label={formatDate(civil, { numerals: config.numerals, withWeekday: true })}
                            disabled={dayDisabled}
                            onClick={() => {
                              onChange(fromCivil(civil));
                              setOpen(false);
                              triggerRef.current?.focus();
                            }}
                          >
                            {dayLabel(civil)}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              <div className="aru-date__foot">
                <button
                  type="button"
                  className="aru-date__quick"
                  onClick={() => {
                    onChange(fromCivil(today));
                    setOpen(false);
                  }}
                >
                  النهارده
                </button>
                {value ? (
                  <button
                    type="button"
                    className="aru-date__quick"
                    onClick={() => {
                      onChange(null);
                      setOpen(false);
                    }}
                  >
                    مسح
                  </button>
                ) : null}
              </div>
              <p className="aru-date__hint">
                {ARABIC_WEEKDAYS.join(' · ')} — الأسهم تنقل يوم، PageUp/PageDown تنقل شهر
              </p>
            </div>
          ) : null}
        </div>
      )}
    </Field>
  );
}
