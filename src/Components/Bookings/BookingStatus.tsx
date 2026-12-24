// The Status cell of the bookings table (client, 24-12-2026).
//
// A package read "Completed" after one session. It now counts them: Pending 4,
// Completed 2, Total 6, with a bar under it, and says "Completed" only when no
// session is left. The API counts and decides (`sessionCounts`); nothing is
// worked out here. A booking with one session keeps its plain status, and so
// does every booking while the API is older than this panel.

import type { ReactNode } from 'react';
import StatusBadge from '../Common/StatusBadge';
import type { Booking } from '../../Services/bookings.api';

const BookingStatus = ({
  booking,
  plain,
}: {
  booking: Booking;
  /** The one-session badge: the current session's own status. */
  plain: ReactNode;
}) => {
  const counts = booking.sessionCounts;
  if (!counts || counts.total <= 1) return plain;

  const { pending, completed, cancelled, total, fullyCompleted } = counts;
  const lost = cancelled > 0 && (
    <StatusBadge tone='light-danger'>{`Cancelled ${cancelled}`}</StatusBadge>
  );

  return (
    <div className='hf-session-counts'>
      <div>
        {pending > 0 ? (
          <>
            <StatusBadge tone='light-warning'>{`Pending ${pending}`}</StatusBadge>
            <StatusBadge tone='light-success'>{`Completed ${completed}`}</StatusBadge>
          </>
        ) : fullyCompleted ? (
          <StatusBadge tone='light-success'>Completed</StatusBadge>
        ) : (
          plain
        )}
        {lost}
        <StatusBadge tone='light-dark'>{`Total ${total}`}</StatusBadge>
      </div>
      <div
        className='progress sm-progress-bar'
        role='progressbar'
        aria-label='Sessions completed'
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completed}>
        <div
          className='progress-bar bg-success'
          style={{ width: `${(completed / total) * 100}%` }}
        />
      </div>
    </div>
  );
};

export default BookingStatus;
