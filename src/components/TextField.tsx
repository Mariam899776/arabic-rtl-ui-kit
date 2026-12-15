import { useId, type InputHTMLAttributes } from 'react';
import { Field } from './Field.js';
import { detectDirection } from '../bidi/isolate.js';
import { useArabicConfig } from '../provider.js';

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'dir' | 'id'> {
  label: string;
  hint?: string;
  error?: string | null;
  value?: string;
  onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  /**
   * auto: the input flips to the direction of what is typed, which is what makes
   * one field usable for an Arabic name and an English email without two forms.
   */
  dirMode?: 'auto' | 'rtl' | 'ltr';
  id?: string;
  startAdornment?: React.ReactNode;
}

export function TextField({
  label,
  hint,
  error,
  value = '',
  onChange,
  dirMode = 'auto',
  id,
  required,
  startAdornment,
  className,
  ...rest
}: TextFieldProps): JSX.Element {
  const config = useArabicConfig();
  const generatedId = `aru-text-${useId()}`;
  const resolvedDir =
    dirMode === 'auto' ? (detectDirection(value) === 'ltr' ? 'ltr' : config.direction) : dirMode;

  return (
    <Field label={label} hint={hint} error={error} required={required} id={id ?? generatedId} className={className}>
      {(fieldProps) => (
        <div className="aru-inputWrap">
          {startAdornment ? <span className="aru-inputWrap__adornment">{startAdornment}</span> : null}
          <input
            {...rest}
            {...fieldProps}
            className="aru-input"
            dir={resolvedDir}
            value={value}
            onChange={(event) => onChange?.(event.target.value, event)}
          />
        </div>
      )}
    </Field>
  );
}
