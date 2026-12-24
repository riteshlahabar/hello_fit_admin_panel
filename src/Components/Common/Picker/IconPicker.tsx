// CrudPage's `icon` field: a dropdown grid of ready-made symbols, one of which
// may be picked. "No icon" is the empty value.

import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { FieldOption } from '../CrudPage';
import PickerShell from './PickerShell';

const NONE: FieldOption = { value: '', label: 'No icon' };

interface Props {
  id: string;
  label: string;
  options: FieldOption[];
  value: string;
  onChange: (next: string) => void;
}

/** How far an arrow key moves: one along, or a whole row of the grid. */
function stepOf(key: string, cells: HTMLElement[]) {
  // The first cell is "No icon", a full-width row of its own.
  const top = cells[1]?.offsetTop;
  const perRow = cells.filter((c) => c.offsetTop === top).length;
  return { ArrowRight: 1, ArrowLeft: -1, ArrowDown: perRow, ArrowUp: -perRow }[
    key
  ];
}

const IconPicker = ({ id, label, options, value, onChange }: Props) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const picked = options.find((o) => o.value === value) ?? NONE;

  const pick = (next: string) => {
    onChange(next);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const cells = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('button'),
    );
    const step = stepOf(event.key, cells);
    if (!step) return;
    event.preventDefault();
    const from = cells.indexOf(event.target as HTMLElement);
    // Down from "No icon" is the first icon; up from the first row is back.
    const to = from === 0 && step > 0 ? 1 : Math.max(0, from + step);
    cells[to]?.focus();
  };

  return (
    <PickerShell
      id={id}
      label={label}
      summary={
        <span className='hf-picker-value'>
          {picked.value ? (
            <span className='hf-picker-icon'>{picked.value}</span>
          ) : (
            picked.label
          )}
        </span>
      }
      summaryText={picked.label}
      open={open}
      setOpen={setOpen}
      triggerRef={triggerRef}>
      <div
        className='hf-picker-icons'
        role='listbox'
        aria-label={label}
        onKeyDown={onKeyDown}>
        {[NONE, ...options].map((o) => (
          <button
            type='button'
            role='option'
            key={o.value}
            className={o.value ? 'hf-picker-icon' : 'hf-picker-no-icon'}
            title={o.label}
            aria-label={o.label}
            aria-selected={o.value === picked.value}
            data-first-focus={o.value === picked.value ? true : undefined}
            onClick={() => pick(o.value)}>
            {o.value || o.label}
          </button>
        ))}
      </div>
    </PickerShell>
  );
};

export default IconPicker;
