// The session a booking's row speaks for. It was always session 1, so a
// 24-session package read "Completed" after its first visit (15-12-2026).
//
// The website's `shownSession` rule: the earliest unfinished session from
// today (IST) on, else the last unfinished one, else the last of all.

import { istDayInput } from '../../Services/date';
import type { Booking, BookingSessionRow } from '../../Services/bookings.api';

const isFinished = (s: BookingSessionRow) =>
  s.status === 'COMPLETED' ||
  s.status.startsWith('CANCELLED_') ||
  s.status.startsWith('NO_SHOW_');

/** `dd-mm-yyyy` from the API -> `yyyy-mm-dd`, which sorts as text. */
const dayKey = (s: BookingSessionRow) => s.sessionDate.split('-').reverse().join('-');

export function currentSession(booking: Booking): BookingSessionRow | undefined {
  const ordered = [...(booking.sessions ?? [])].sort(
    (a, b) => dayKey(a).localeCompare(dayKey(b)) || a.fromMinute - b.fromMinute,
  );
  const open = ordered.filter((s) => !isFinished(s));
  const today = istDayInput();

  return (
    open.find((s) => dayKey(s) >= today) ??
    open[open.length - 1] ??
    ordered[ordered.length - 1]
  );
}
