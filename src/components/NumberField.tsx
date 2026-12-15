import { useEffect, useId, useState } from 'react';
import { Field } from './Field.js';
import { formatNumber, parseNumber } from '../numerals/format.js';
import { toLatinDigits } from '../numerals/arabicDigits.js';
import { useArabicConfig } from '../provider.js';

export interface NumberFieldProps {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  hint?: string;
  error?: string | null;
  required?: boolean;
  min?: number;
  max?: number;
  decimals?: number;
  suffix?: string;
  placeholder?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}

// The field shows Arabic-Indic digits while it is idle, and switches to plain
// digits while you type, so the cursor and the keyboard never disagree with the
// number you are entering.
export function NumberField({
  label,
  value,
  onChange,
  hint,
  error,
  required,
  min,
  max,
  decimals = 0,
  suffix,
  placeholder,
  id,
  disabled,
  className,
}: NumberFieldProps): JSX.Element {
  const config = useArabicConfig();
  const generatedId = `aru-number-${useId()}`;
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!focused) setDraft(value === null ? '' : String(value));
  }, [value, focused]);

  const display = focused ? draft : value === null ? '' : formatNumber(value, { numerals: config.numerals, minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  return (
    <Field label={label} hint={hint} error={error} required={required} id={id ?? generatedId} className={className}>
      {(fieldProps) => (
        <div className="aru-inputWrap">
          <input
            {...fieldProps}
            className="aru-input aru-input--numeric"
            dir="ltr"
            inputMode="decimal"
            disabled={disabled}
            placeholder={placeholder}
            value={display}
            onFocus={() => {
              setFocused(true);
              setDraft(value === null ? '' : String(value));
            }}
            onBlur={() => {
              setFocused(false);
              const parsed = parseNumber(draft);
              if (parsed === null) {
                onChange(null);
                return;
              }
              const clamped = Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min ?? Number.NEGATIVE_INFINITY, parsed));
              onChange(Number(clamped.toFixed(decimals)));
            }}
            onChange={(event) => {
              // Accept Arabic-Indic digits typed on an Arabic keyboard, store Latin.
              setDraft(toLatinDigits(event.target.value).replace(/[^\d.-]/g, ''));
            }}
          />
          {suffix ? <span className="aru-inputWrap__adornment aru-inputWrap__adornment--end">{suffix}</span> : null}
        </div>
      )}
    </Field>
  );
}
