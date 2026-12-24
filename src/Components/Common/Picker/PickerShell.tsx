// The closed control and floating panel shared by the dialog's own dropdowns.
// What goes inside the panel is the caller's.
//
// The panel is `position: fixed` and placed by hand: the dialog's body scrolls,
// so an absolutely placed panel would be cut off at its edge. It stays inside
// the dialog's DOM because reactstrap's Modal pulls focus back from anything
// outside it.

import { useEffect, useLayoutEffect, useRef } from 'react';
import type { FocusEvent, KeyboardEvent, ReactNode, RefObject } from 'react';

const GAP = 4;
const EDGE = 8;
const TALLEST = 320;

/** Sits the panel under the control, or above it when there is more room. */
function place(trigger: HTMLElement, panel: HTMLElement) {
  const box = trigger.getBoundingClientRect();
  const visible = window.visualViewport?.height ?? window.innerHeight;
  const below = visible - box.bottom - GAP - EDGE;
  const above = box.top - GAP - EDGE;
  const under = below >= TALLEST || below >= above;

  panel.style.left = `${box.left}px`;
  panel.style.width = `${box.width}px`;
  panel.style.maxHeight = `${Math.min(TALLEST, under ? below : above)}px`;
  panel.style.top = under ? `${box.bottom + GAP}px` : 'auto';
  panel.style.bottom = under
    ? 'auto'
    : `${window.innerHeight - box.top + GAP}px`;
}

/** Whether the control has been scrolled out of the dialog's visible part. */
function outOfView(trigger: HTMLElement) {
  const area = trigger.closest('.modal-body')?.getBoundingClientRect();
  const box = trigger.getBoundingClientRect();
  return Boolean(area && (box.bottom < area.top || box.top > area.bottom));
}

/** Eats the keyup of the Escape that closed the panel: the Modal closes on it. */
function swallowEscapeKeyUp() {
  const onKeyUp = (event: globalThis.KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    document.removeEventListener('keyup', onKeyUp, true);
  };
  document.addEventListener('keyup', onKeyUp, true);
}

interface Props {
  id: string;
  label: string;
  required?: boolean;
  /** What the closed control shows, and the same in words for a screen reader. */
  summary: ReactNode;
  summaryText: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  disabled?: boolean;
  /** Id of the message under the field, when it is in error. */
  errorId?: string;
  children: ReactNode;
}

const PickerShell = ({
  id,
  label,
  required,
  summary,
  summaryText,
  open,
  setOpen,
  triggerRef,
  disabled,
  errorId,
  children,
}: Props) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // No dependencies: ticking a box can move the control, so place every render.
  useLayoutEffect(() => {
    if (open && triggerRef.current && panelRef.current)
      place(triggerRef.current, panelRef.current);
  });

  useEffect(() => {
    if (!open) return;
    const follow = () => {
      const trigger = triggerRef.current;
      if (!trigger || !panelRef.current) return;
      if (outOfView(trigger)) {
        setOpen(false);
        trigger.focus({ preventScroll: true });
      } else place(trigger, panelRef.current);
    };
    const onMouseDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      swallowEscapeKeyUp();
      setOpen(false);
      triggerRef.current?.focus();
    };

    panelRef.current
      ?.querySelector<HTMLElement>('[data-first-focus]')
      ?.focus({ preventScroll: true });

    document.addEventListener('mousedown', onMouseDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    window.visualViewport?.addEventListener('resize', follow);
    return () => {
      document.removeEventListener('mousedown', onMouseDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
      window.visualViewport?.removeEventListener('resize', follow);
    };
  }, [open, setOpen, triggerRef]);

  // Tabbing on to another field closes the panel. Focus landing on an ancestor
  // is only a click on something that takes no focus of its own.
  const onBlur = (event: FocusEvent) => {
    const next = event.relatedTarget;
    const root = rootRef.current;
    if (next instanceof Node && !root?.contains(next) && !next.contains(root))
      setOpen(false);
  };

  const onTriggerKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowDown' || open) return;
    event.preventDefault();
    setOpen(true);
  };

  return (
    <div className='hf-picker' ref={rootRef} onBlur={onBlur}>
      <button
        type='button'
        id={id}
        ref={triggerRef}
        className={`form-select hf-picker-toggle${errorId ? ' is-invalid' : ''}`}
        disabled={disabled}
        title={summaryText}
        aria-label={`${label}${required ? ' (required)' : ''}: ${summaryText}`}
        aria-haspopup='dialog'
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        aria-describedby={errorId}
        onKeyDown={onTriggerKeyDown}
        onClick={() => setOpen(!open)}>
        {summary}
      </button>
      {open ? (
        <div
          id={`${id}-panel`}
          ref={panelRef}
          className='hf-picker-panel'
          role='dialog'
          aria-label={label}
          tabIndex={-1}>
          {children}
        </div>
      ) : null}
    </div>
  );
};

export default PickerShell;
