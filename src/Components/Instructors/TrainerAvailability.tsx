// The hours the provider set for themselves on trainer app page 67, read back
// for admin (client, 04-12-2026).
//
// Read-only, and placed beside Service areas because both are things the
// provider decided and admin only reviews. The provider owns their schedule;
// nothing here writes.
//
// Current and upcoming ranges only — an expired range tells ops nothing about
// whether this trainer can be booked, which is the question the panel answers.
//
// **No date or time is constructed here.** `fromDate` / `toDate` arrive
// `dd-mm-yyyy` and the slot times `09:00 AM` from the API (hard rule 4), and
// are printed as they come.

import type { InstructorAvailability } from '../../Services/instructors.types';

const STATE_BADGE: Record<string, string> = {
  ACTIVE: 'badge bg-success',
  UPCOMING: 'badge bg-primary',
};

/**
 * Why an empty list is two different findings: a trainer who never saved a
 * range has never been bookable, while one whose ranges have all run out was
 * bookable and silently stopped being so. Both need a word with the provider,
 * but not the same word.
 */
const emptyReason = (everPublished: boolean) =>
  everPublished
    ? 'Every range this trainer saved has now passed, so they cannot be booked until they add a new one.'
    : 'Not published — this trainer cannot be booked until they save their availability.';

const TrainerAvailability = ({ rows }: { rows: InstructorAvailability }) => (
  <section className='hf-view-section'>
    <h6 className='hf-view-heading'>{`Availability (${rows.ranges.length})`}</h6>

    {rows.ranges.length === 0 ? (
      <p className='f-light f-12 mb-0'>{emptyReason(rows.everPublished)}</p>
    ) : (
      <div className='table-responsive'>
        <table className='table table-sm align-middle mb-0'>
          <thead className='table-light'>
            <tr>
              <th>From</th>
              <th>To</th>
              <th>Days</th>
              <th>Time slots</th>
              <th>State</th>
            </tr>
          </thead>
          <tbody>
            {rows.ranges.map((range) => (
              <tr key={range.rangeId}>
                <td>{range.fromDate}</td>
                {/* A null `toDate` is a pre-02-12-2026 row that never ends,
                    not a missing value. */}
                <td>{range.toDate || 'Open-ended'}</td>
                <td>{range.weekdayLabels.join(', ') || '—'}</td>
                <td>
                  {range.slots.map((slot) => (
                    <div key={`${slot.startTime}-${slot.endTime}`}>
                      {`${slot.startTime} – ${slot.endTime}`}
                    </div>
                  ))}
                </td>
                <td>
                  <span className={STATE_BADGE[range.state] ?? 'badge bg-dark'}>
                    {range.state === 'ACTIVE' ? 'Active' : 'Upcoming'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
);

export default TrainerAvailability;
