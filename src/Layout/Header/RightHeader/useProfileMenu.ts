// Opens and closes the header's profile menu on a phone.
//
// Above 576px Cuba shows the menu on hover, and that is left alone. Below it
// Cuba hides every header menu that has no `active` class, and nothing ever
// gave this one the class. So `isPhone` is Cuba's own breakpoint, and `isOpen`
// can only be true under it.

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

const phone = window.matchMedia('(max-width: 575.98px)');

const onPhoneChange = (notify: () => void) => {
  phone.addEventListener('change', notify);
  return () => phone.removeEventListener('change', notify);
};

export function useProfileMenu() {
  const isPhone = useSyncExternalStore(onPhoneChange, () => phone.matches);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const isOpen = isPhone && open;

  useEffect(() => {
    if (!open) return;

    // A tap outside, or tabbing on past the last entry.
    const onLeave = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener('pointerdown', onLeave);
    document.addEventListener('focusin', onLeave);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onLeave);
      document.removeEventListener('focusin', onLeave);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // An entry is hidden with the menu, so focus goes back to the picture first,
  // and the password dialog returns it there.
  const close = () => {
    if (isPhone) triggerRef.current?.focus();
    setOpen(false);
  };

  return {
    isPhone,
    isOpen,
    rootRef,
    triggerRef,
    toggle: () => setOpen(!isOpen),
    close,
  };
}
