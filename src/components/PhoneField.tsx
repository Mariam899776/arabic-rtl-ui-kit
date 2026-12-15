import { useId, useState } from 'react';
import { Field } from './Field.js';
import { formatEgyptianMobile, validateEgyptianMobile, type PhoneValidation } from '../validation/egyptianPhone.js';

export interface PhoneFieldProps {
  label: string;
  value: string;
  onChange: (value: string, validation: PhoneValidation) => void;
  hint?: string;
  error?: string | null;
  required?: boolean;
  placeholder?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}

const PLACEHOLDER = '010 1234 5678';

export function PhoneField({
  label,
  value,
  onChange,
  hint,
  error,
  required,
  placeholder = PLACEHOLDER,
  id,
  disabled,
  className,
}: PhoneFieldProps): JSX.Element {
  const generatedId = `aru-phone-${useId()}`;
  const [touched, setTouched] = useState(false);

  const validation = validateEgyptianMobile(value);
  const showError = error ?? (touched && value.trim() !== '' && !validation.valid ? validation.error?.message ?? null : null);

  return (
    <Field
      label={label}
      hint={hint}
      error={showError}
      required={required}
      id={id ?? generatedId}
      className={className}
      labelSuffix={
        validation.valid && validation.carrier ? (
          <span className="aru-badge aru-badge--soft">{validation.carrier}</span>
        ) : null
      }
    >
      {(fieldProps) => (
        <input
          {...fieldProps}
          className="aru-input aru-input--numeric"
          dir="ltr"
          inputMode="tel"
          autoComplete="tel"
          disabled={disabled}
          placeholder={placeholder}
          value={value}
          onBlur={() => {
            setTouched(true);
            const result = validateEgyptianMobile(value);
            // Normalise on the way out, so the stored value is always one shape.
            if (result.valid && result.formatted) onChange(result.formatted, result);
            else onChange(value, result);
          }}
          onChange={(event) => {
            const next = event.target.value;
            const result = validateEgyptianMobile(next);
            onChange(next, result);
          }}
        />
      )}
    </Field>
  );
}

export { formatEgyptianMobile };
