// The areas a provider serves, as picked from the Google Places search on
// trainer app page 18 (03-12-2026).
//
// Read-only. The provider owns this list; admin reviews it. It replaced the
// single `Serves` fact on `TrainerFacts`, which read the `serviceLocality`
// column that page 18 no longer writes — ops would have read an em dash on
// every trainer who registered from 03-12-2026 on.
//
// **No date is constructed here.** `addedAt` arrives `dd-mm-yyyy HH:mm:ss`
// from the API (hard rule 4) and is printed as it comes.

import type { InstructorServiceArea } from '../../Services/instructors.types';

/**
 * A row whose `searchable` is false has no active `ServiceArea` master row
 * matching it, so `provider-search` cannot surface this provider for that
 * area. Flagged rather than hidden: it is admin's cue to add the area to
 * Masters, and the provider has done nothing wrong.
 */
const TrainerServiceAreas = ({ rows }: { rows: InstructorServiceArea[] }) => (
  <section className='hf-view-section'>
    <h6 className='hf-view-heading'>{`Service areas (${rows.length})`}</h6>

    {rows.length === 0 ? (
      <p className='f-light f-12 mb-0'>
        None yet — the provider adds these on their own Service Areas screen.
      </p>
    ) : (
      <div className='table-responsive'>
        <table className='table table-sm align-middle mb-0'>
          <thead className='table-light'>
            <tr>
              <th>Area</th>
              <th>City</th>
              <th>PIN code</th>
              <th>Base</th>
              <th>In customer search</th>
              <th>Added on</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td title={row.formattedAddress}>
                  {row.area || row.formattedAddress}
                </td>
                <td>{row.city || '—'}</td>
                <td>{row.pincode || '—'}</td>
                <td>
                  {row.isBase ? (
                    <span className='badge bg-primary'>BASE</span>
                  ) : (
                    '—'
                  )}
                </td>
                <td>
                  {row.searchable ? (
                    <span className='badge bg-success'>Yes</span>
                  ) : (
                    <span
                      className='badge bg-warning text-dark'
                      title='No service area master row matches this. Add it under Masters to make the provider findable here.'
                    >
                      Not seeded
                    </span>
                  )}
                </td>
                <td>{row.addedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
);

export default TrainerServiceAreas;
