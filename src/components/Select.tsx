import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Field } from './Field.js';
import { useArabicConfig } from '../provider.js';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  label: string;
  options: SelectOption[];
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}

// Arabic labels need two things a native select does not give: matching that
// ignores the alef/hamza spelling differences, and arrow keys that follow the
// reading direction. Both live here.
function normalizeForSearch(text: string): string {
  return text
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/[\u0649]/g, '\u064a')
    .replace(/[\u0629]/g, '\u0647')
    .replace(/[\u064b-\u0652\u0670\u0640]/g, '')
    .trim()
    .toLowerCase();
}

export function Select({
  label,
  options,
  value,
  onChange,
  placeholder = 'اختاري…',
  hint,
  error,
  required,
  disabled,
  id,
  className,
}: SelectProps): JSX.Element {
  const config = useArabicConfig();
  const generatedId = `aru-select-${useId()}`;
  const fieldId = id ?? generatedId;
  const listId = `${fieldId}-listbox`;
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [query, setQuery] = useState('');
  const queryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selected = useMemo(() => options.find((option) => option.value === value) ?? null, [options, value]);
  const enabledIndexes = useMemo(
    () => options.map((option, index) => (option.disabled ? -1 : index)).filter((index) => index >= 0),
    [options],
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const openWithSelected = () => {
    const index = options.findIndex((option) => option.value === value);
    setActiveIndex(index >= 0 ? index : (enabledIndexes[0] ?? -1));
    setOpen(true);
  };

  const move = (direction: 1 | -1) => {
    if (enabledIndexes.length === 0) return;
    const current = enabledIndexes.indexOf(activeIndex);
    const nextPos =
      current === -1
        ? direction === 1
          ? 0
          : enabledIndexes.length - 1
        : (current + direction + enabledIndexes.length) % enabledIndexes.length;
    const next = enabledIndexes[nextPos];
    if (next !== undefined) setActiveIndex(next);
  };

  const commit = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    setOpen(false);
  };

  const typeAhead = (key: string) => {
    const next = query + key;
    setQuery(next);
    if (queryTimer.current) clearTimeout(queryTimer.current);
    queryTimer.current = setTimeout(() => setQuery(''), 600);
    const needle = normalizeForSearch(next);
    const match = options.findIndex((option) => !option.disabled && normalizeForSearch(option.label).startsWith(needle));
    if (match >= 0) {
      setActiveIndex(match);
      if (!open) setOpen(true);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const rtl = config.direction === 'rtl';
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) openWithSelected();
        else move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) openWithSelected();
        else move(-1);
        break;
      case 'ArrowRight':
        // In RTL the right arrow goes back, the same way it does in the text.
        event.preventDefault();
        if (!open) openWithSelected();
        else move(rtl ? -1 : 1);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (!open) openWithSelected();
        else move(rtl ? 1 : -1);
        break;
      case 'Home':
        if (open) {
          event.preventDefault();
          setActiveIndex(enabledIndexes[0] ?? -1);
        }
        break;
      case 'End':
        if (open) {
          event.preventDefault();
          setActiveIndex(enabledIndexes[enabledIndexes.length - 1] ?? -1);
        }
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!open) openWithSelected();
        else if (activeIndex >= 0) commit(activeIndex);
        break;
      case 'Escape':
        if (open) {
          event.preventDefault();
          setOpen(false);
        }
        break;
      case 'Tab':
        setOpen(false);
        break;
      default:
        if (event.key.length === 1 && /\S/.test(event.key)) typeAhead(event.key);
    }
  };

  return (
    <Field label={label} hint={hint} error={error} required={required} id={fieldId} className={className}>
      {(fieldProps) => (
        <div className="aru-select" ref={rootRef}>
          <div
            {...fieldProps}
            className={['aru-select__control', open ? 'aru-select__control--open' : ''].filter(Boolean).join(' ')}
            role="combobox"
            tabIndex={disabled ? -1 : 0}
            aria-expanded={open}
            aria-controls={listId}
            aria-haspopup="listbox"
            aria-activedescendant={open && activeIndex >= 0 ? `${fieldId}-option-${activeIndex}` : undefined}
            aria-disabled={disabled || undefined}
            onKeyDown={onKeyDown}
            onClick={() => (disabled ? undefined : open ? setOpen(false) : openWithSelected())}
          >
            <span className={selected ? 'aru-select__value' : 'aru-select__placeholder'}>
              {selected ? selected.label : placeholder}
            </span>
            <span className="aru-select__chevron" aria-hidden="true">
              ▾
            </span>
          </div>
          {open ? (
            <ul className="aru-select__list" role="listbox" id={listId} aria-labelledby={fieldProps.id}>
              {options.map((option, index) => (
                <li
                  key={option.value}
                  id={`${fieldId}-option-${index}`}
                  role="option"
                  aria-selected={option.value === value}
                  aria-disabled={option.disabled || undefined}
                  className={[
                    'aru-select__option',
                    index === activeIndex ? 'aru-select__option--active' : '',
                    option.value === value ? 'aru-select__option--selected' : '',
                    option.disabled ? 'aru-select__option--disabled' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onMouseEnter={() => !option.disabled && setActiveIndex(index)}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    commit(index);
                  }}
                >
                  {option.label}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )}
    </Field>
  );
}
