// The certificates the picked experience option makes mandatory, each with
// the state of the file the trainer actually uploaded (client, 02-12-2026).
//
// The document cards above already offer Verify and Reject; this row is the
// reviewer's checklist — "does this pick stand up?" — so it only reports, and
// it reports against the option currently selected in the dropdown, not the
// one stored, which is what makes a correction visible before it is saved.

import StatusBadge from '../Common/StatusBadge';
import { docLabel } from './documentLabels';
import type { BadgeTone } from '../Common/StatusBadge';
import type { InstructorDocument } from '../../Services/instructors.api';

const TONE: Record<string, BadgeTone> = {
  VERIFIED: 'light-success',
  PENDING: 'light-warning',
  REJECTED: 'light-danger',
};

const WORDS: Record<string, string> = {
  VERIFIED: 'Verified',
  PENDING: 'Awaiting verification',
  REJECTED: 'Rejected',
};

const TrainerExperienceCerts = ({
  certificates,
  documents,
}: {
  certificates: string[];
  documents: InstructorDocument[];
}) => {
  if (certificates.length === 0) {
    return (
      <p className='f-light f-12 mb-0'>
        This option asks for no certificate.
      </p>
    );
  }

  return (
    <div className='hf-service-grid'>
      {certificates.map((docType) => {
        // The newest upload of this type decides: a rejected file replaced by
        // a good one must not keep showing as rejected.
        const held = documents.find((d) => d.docType === docType);
        return (
          <span className='hf-service-pick' key={docType}>
            <span className='hf-service-name'>{docLabel(docType)}</span>
            {held ? (
              <StatusBadge tone={TONE[held.verifyStatus] ?? 'light-dark'}>
                {WORDS[held.verifyStatus] ?? held.verifyStatus}
              </StatusBadge>
            ) : (
              <StatusBadge tone='light-secondary'>Not uploaded</StatusBadge>
            )}
          </span>
        );
      })}
    </div>
  );
};

export default TrainerExperienceCerts;
