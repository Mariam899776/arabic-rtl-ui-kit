import { useId, type ReactNode } from 'react';

export interface FieldRenderProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  'aria-required'?: boolean;
}

export interface FieldProps {
  label: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  id?: string;
  className?: string;
  /** Rendered after the label, e.g. an optional badge. */
  labelSuffix?: ReactNode;
  children: (props: FieldRenderProps) => ReactNode;
}

export function Field({ label, hint, error, required = false, id, className, labelSuffix, children }: FieldProps): JSX.Element {
  const generatedId = useId();
  const fieldId = id ?? `aru-field-${generatedId}`;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={['aru-field', error ? 'aru-field--invalid' : '', className].filter(Boolean).join(' ')}>
      <div className="aru-field__labelRow">
        <label className="aru-field__label" htmlFor={fieldId}>
          {label}
          {required ? (
            <span className="aru-field__required" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        {labelSuffix}
      </div>
      {children({
        id: fieldId,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        'aria-required': required || undefined,
      })}
      {error ? (
        <p className="aru-field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p className="aru-field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
