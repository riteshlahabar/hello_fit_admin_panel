// Teacher recruitment and verification (spec 5.2) — /admin/instructors on the
// API, the Teacher Manager role's main screen.
//
// On ../Common/CrudPage, like every other menu.
//
// No Add: a teacher applies from the app. Delete (client, 16-12-2026) is a soft
// delete, so their earnings and reviews survive it.
//
// **The row has two icons: View** (client, 26-11-2026) **and Delete.** Documents, Edit and
// Stage were three dialogs here until that day; all three are now sections of
// the review page at `/management/instructors/:id`, so the dots menu would
// hold a single item and `CrudPage` renders the icon on its own instead.
// Status is the exception the client kept in the row (20-11-2026):
// `StatusToggle.tsx` renders in the Status column with the reason dialog the
// route demands.
//
// **No `fields` and no `update`.** The ops form went with the dialog: Services
// moved to the page, and Branch and the daily session cap came off the panel
// entirely (client, 26-11-2026). Both are still columns on the record and the
// API still accepts them — nothing in the panel sets them now.

import { useCallback, useState } from 'react';
import { Input } from 'reactstrap';
import columns from './instructorColumns';
import TrainerViewLink from './TrainerViewLink';
import CrudPage from '../Common/CrudPage';
import DeleteButton from '../Common/DeleteButton';
import {
  instructorsApi,
  ONBOARDING_STAGES,
  type Instructor,
  type OnboardingStage,
} from '../../Services/instructors.api';

const Instructors = () => {
  const [stage, setStage] = useState('');
  const [deletions, setDeletions] = useState(0);

  // No "show deleted" flag on this list, so CrudPage's switch is off. The API
  // also filters on `kycStatus` and `status`; the client asked for neither as
  // a control, so those are shown and not filtered on.
  const load = useCallback(
    (query: { q?: string; page?: number }) =>
      instructorsApi.list({
        q: query.q,
        page: query.page,
        ...(stage ? { stage: stage as OnboardingStage } : {}),
      }),
    [stage],
  );

  return (
    <CrudPage<Instructor>
      title='Trainers'
      singular='Trainer'
      parent='Management'
      columns={columns}
      fields={[]}
      load={load}
      canCreate={false}
      hasActiveFlag={false}
      reloadKey={deletions}
      actionsWidth='112px'
      rowView={(row) => (
        <div className='d-inline-flex gap-1'>
          <TrainerViewLink id={row.id} name={row.name || row.user.mobile} />
          <DeleteButton
            icon
            id={row.id}
            what='trainer'
            name={[row.name, row.user.mobile].filter(Boolean).join(' · ')}
            permission='instructors:delete'
            remove={instructorsApi.remove}
            onDone={() => setDeletions((n) => n + 1)}
          />
        </div>
      )}
      toolbar={
        <Input
          type='select'
          bsSize='sm'
          value={stage}
          onChange={(e) => setStage(e.target.value)}
          className='hf-filter-control'
          aria-label='Filter by stage'>
          <option value=''>Any stage</option>
          {ONBOARDING_STAGES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Input>
      }
    />
  );
};

export default Instructors;
