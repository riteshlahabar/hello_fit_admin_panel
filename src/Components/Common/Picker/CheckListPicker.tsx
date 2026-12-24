// CrudPage's `checklist` field: a dropdown with a search box over a list of
// checkboxes, for picking several.

import { useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import type { FieldOption } from '../CrudPage';
import PickerShell from './PickerShell';

/** Up to this many are named on the closed control; more show as a count. */
const NAMED = 2;

interface Props {
  id: string;
  label: string;
  required?: boolean;
  requiredMessage?: string;
  options: FieldOption[];
  value: string[];
  disabled?: boolean;
  /** Shown closed while it is off, to say why. */
  disabledText?: string;
  onChange: (next: string[]) => void;
}

const CheckListPicker = ({
  id,
  label,
  required,
  requiredMessage = 'Please pick at least one.',
  options,
  value,
  disabled,
  disabledText,
  onChange,
}: Props) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [refused, setRefused] = useState(false);

  const invalid = refused && value.length === 0;
  const names = options
    .filter((o) => value.includes(o.value))
    .map((o) => o.label);
  // A picked id with no option is still counted, so it is never hidden.
  const summary =
    value.length === 0
      ? ((disabled && disabledText) || '— select —')
      : value.length <= NAMED && names.length === value.length
        ? names.join(', ')
        : `${value.length} selected`;

  const needle = search.trim().toLowerCase();
  const shown = options.filter((o) => o.label.toLowerCase().includes(needle));

  const show = (next: boolean) => {
    if (next) setSearch('');
    setOpen(next);
  };

  // Adds or removes the one id and leaves every other where it was.
  const flip = (id: string) =>
    onChange(
      value.includes(id) ? value.filter((v) => v !== id) : [...value, id],
    );

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLInputElement;
    if (event.key === 'Enter') {
      // Enter in any input submits the dialog's form.
      event.preventDefault();
      if (target.type === 'checkbox') target.click();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const stops = Array.from(event.currentTarget.querySelectorAll('input'));
    const step = event.key === 'ArrowDown' ? 1 : -1;
    stops[stops.indexOf(target) + step]?.focus();
  };

  // The browser refuses the submit through the hidden input below, alongside
  // the other fields' own `required`. Its bubble has nothing to point at, so
  // the message is ours, and the first invalid field takes the focus.
  const onInvalid = (event: FormEvent<HTMLInputElement>) => {
    event.preventDefault();
    setRefused(true);
    const input = event.currentTarget;
    const first = Array.from(input.form?.elements ?? []).find(
      (el) => 'validity' in el && !(el as HTMLInputElement).validity.valid,
    );
    if (first !== input) return;
    // After the browser has moved focus to whatever native field is next.
    setTimeout(() => {
      triggerRef.current?.focus({ preventScroll: true });
      triggerRef.current?.scrollIntoView({ block: 'center' });
    });
  };

  return (
    <>
      <PickerShell
        id={id}
        label={label}
        required={required}
        summary={<span className='hf-picker-value'>{summary}</span>}
        summaryText={
          names.length === value.length && names.length
            ? names.join(', ')
            : summary
        }
        open={open && !disabled}
        setOpen={show}
        triggerRef={triggerRef}
        disabled={disabled}
        errorId={invalid ? `${id}-error` : undefined}>
        <div className='hf-picker-body' onKeyDown={onPanelKeyDown}>
          <input
            type='text'
            className='form-control form-control-sm'
            placeholder='Search…'
            aria-label={`Search ${label}`}
            autoComplete='off'
            data-first-focus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className='hf-picker-list' role='group' aria-label={label}>
            {shown.map((o) => (
              <label className='hf-picker-row' key={o.value}>
                <input
                  type='checkbox'
                  className='form-check-input'
                  checked={value.includes(o.value)}
                  onChange={() => flip(o.value)}
                />
                <span>{o.label}</span>
              </label>
            ))}
            {shown.length === 0 ? (
              <div className='hf-picker-none' role='status'>
                {needle ? 'No match' : 'Nothing to pick'}
              </div>
            ) : null}
          </div>
        </div>
      </PickerShell>
      {required ? (
        <input
          hidden
          required
          value={value.join(',')}
          onChange={() => undefined}
          onInvalid={onInvalid}
        />
      ) : null}
      {invalid ? (
        <div className='hf-picker-error' id={`${id}-error`} role='alert'>
          {requiredMessage}
        </div>
      ) : null}
    </>
  );
};

export default CheckListPicker;
