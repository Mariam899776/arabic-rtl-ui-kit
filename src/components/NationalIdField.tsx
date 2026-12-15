import { useId, useState } from 'react';
import { Field } from './Field.js';
import { validateEgyptianNationalId, type NationalIdValidation } from '../validation/egyptianNationalId.js';
import { formatDual } from '../dates/format.js';
import { useArabicConfig } from '../provider.js';
import { toLatinDigits } from '../numerals/arabicDigits.js';

export interface NationalIdFieldProps {
  label: string;
  value: string;
  onChange: (value: string, validation: NationalIdValidation) => void;
  hint?: string;
  error?: string | null;
  required?: boolean;
  id?: string;
  disabled?: boolean;
  className?: string;
  /** Show the birth date, gender and governorate read out of the ID. Default true. */
  showDerived?: boolean;
}

// The 14 digits already contain the answer to three of the fields on the form.
// Reading them back is the part that makes this field worth having: the person
// sees their own details and catches a typo before submitting.
export function NationalIdField({
  label,
  value,
  onChange,
  hint,
  error,
  required,
  id,
  disabled,
  className,
  showDerived = true,
}: NationalIdFieldProps): JSX.Element {
  const config = useArabicConfig();
  const generatedId = `aru-nid-${useId()}`;
  const [touched, setTouched] = useState(false);

  const validation = validateEgyptianNationalId(value);
  const showError = error ?? (touched && value.trim() !== '' && !validation.valid ? validation.error?.message ?? null : null);

  return (
    <Field
      label={label}
      hint={hint}
      error={showError}
      required={required}
      id={id ?? generatedId}
      className={className}
      labelSuffix={<span className="aru-badge aru-badge--soft">١٤ رقم</span>}
    >
      {(fieldProps) => (
        <div className="aru-stack">
          <input
            {...fieldProps}
            className="aru-input aru-input--numeric aru-input--tracking"
            dir="ltr"
            inputMode="numeric"
            maxLength={14}
            disabled={disabled}
            placeholder="2 99 01 01 01 2345 6"
            value={value}
            onBlur={() => setTouched(true)}
            onChange={(event) => {
              const digits = toLatinDigits(event.target.value).replace(/\D/g, '').slice(0, 14);
              onChange(digits, validateEgyptianNationalId(digits));
            }}
          />
          {showDerived && validation.valid && validation.birthDate ? (
            <dl className="aru-derived" aria-live="polite">
              <div className="aru-derived__item">
                <dt>تاريخ الميلاد</dt>
                <dd>{formatDual(validation.birthDate, { numerals: config.numerals })}</dd>
              </div>
              <div className="aru-derived__item">
                <dt>النوع</dt>
                <dd>{validation.gender === 'male' ? 'ذكر' : 'أنثى'}</dd>
              </div>
              <div className="aru-derived__item">
                <dt>محل الميلاد</dt>
                <dd>{validation.governorate?.name}</dd>
              </div>
              <div className="aru-derived__item">
                <dt>السن</dt>
                <dd>{validation.age}</dd>
              </div>
            </dl>
          ) : null}
        </div>
      )}
    </Field>
  );
}
