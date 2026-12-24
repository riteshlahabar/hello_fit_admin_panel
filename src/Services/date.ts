// Dates in the admin panel: **Asia/Kolkata**, printed `dd-mm-yyyy`.
//
// Two rules in one file, because they fail together. Several screens called
// a bare `new Date(iso).toLocaleDateString()`, which takes both its zone and
// its field order from the machine the browser runs on — so the same booking
// read `02-12-2026` on one laptop, `12/2/2026` on another, and a day earlier
// on either of them for anything timestamped after 18:30 IST.
//
// Mirrors `hello_fit_backend/src/common/dates/format.ts`. A fixed +05:30,
// because India has no daylight saving.
//
// **Most dates in this panel never come here.** The API already sends
// `dd-mm-yyyy` on the routes that have been converted, and those strings are
// printed as they arrive — `new Date('02-12-2026')` is a parse error waiting
// to happen. This is only for the routes that still send an ISO instant.

export const IST_ZONE = 'Asia/Kolkata';

const IST_OFFSET_MS = 330 * 60_000;

/** UTC fields of the result read as the IST wall clock. Display only. */
const istWallClock = (instant: Date): Date =>
  new Date(instant.getTime() + IST_OFFSET_MS);

const pad = (value: number): string => String(value).padStart(2, '0');

/**
 * An ISO date or instant → `02-12-2026`, read in IST.
 *
 * Anything unparseable comes back as an em dash rather than
 * "Invalid Date" — a table cell is not the place to report a bad payload.
 */
export function ddMmYyyy(value: string | Date | null | undefined): string {
  if (!value) return '—';

  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';

  const ist = istWallClock(parsed);

  return [
    pad(ist.getUTCDate()),
    pad(ist.getUTCMonth() + 1),
    ist.getUTCFullYear(),
  ].join('-');
}

/** The same, with the clock: `02-12-2026 17:24:39`. */
export function ddMmYyyyHhMmSs(value: string | Date | null | undefined): string {
  if (!value) return '—';

  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';

  const ist = istWallClock(parsed);
  const clock = [
    pad(ist.getUTCHours()),
    pad(ist.getUTCMinutes()),
    pad(ist.getUTCSeconds()),
  ].join(':');

  return `${ddMmYyyy(parsed)} ${clock}`;
}

/** Whether a date input's `YYYY-MM-DD` is after today in India. Empty is not. */
export const isFutureDay = (day: string): boolean => day > istDayInput();

/**
 * `YYYY-MM-DD` for an `<input type="date">`, `offsetDays` from today **in
 * India** — the value every From/To filter on this panel starts at.
 *
 * ISO on purpose: that is the only format a date input accepts, whatever the
 * browser shows the user. The `dd-mm-yyyy` rule governs what a person reads,
 * not what an input element holds.
 */
export function istDayInput(offsetDays = 0, now: Date = new Date()): string {
  const ist = istWallClock(now);
  ist.setUTCDate(ist.getUTCDate() + offsetDays);

  return [
    ist.getUTCFullYear(),
    pad(ist.getUTCMonth() + 1),
    pad(ist.getUTCDate()),
  ].join('-');
}
