// Approve or reject — client, 26-11-2026: two buttons, green and red, with
// the note above them. It replaces the Stage dialog's stage dropdown, which
// only ever offered these two.
//
// **The note is optional on Approve and required on Reject** (client,
// 26-11-2026): a rejected applicant must be told why, an approved one needs
// no explanation. `ChangeOnboardingStageDto` enforces the same rule, so the
// disabled Reject button and the API agree.
//
// **The API, not this panel, decides what is possible.** `allowedStages` says
// which decisions are reachable and `approval.reasons` says what is blocking
// Approve — both come from the detail call, and the blockers are printed
// rather than guessed, because "Awaiting verification: PAN" is the whole
// value of the route's refusal.

import { useState } from 'react';
import { Input, Label } from 'reactstrap';
import { toast } from 'react-toastify';
import { Btn } from '../../AbstractElements';
import {
  instructorsApi,
  type InstructorDetail,
  type OnboardingStage,
} from '../../Services/instructors.api';

const TrainerDecision = ({
  row,
  onDone,
}: {
  row: InstructorDetail;
  onDone: () => void;
}) => {
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const allowed = row.allowedStages ?? [];
  const canApprove = allowed.includes('APPROVED');
  const canReject = allowed.includes('REJECTED');
  const blockers = row.approval.ok ? [] : row.approval.reasons;

  const decide = async (stage: OnboardingStage) => {
    const trimmed = note.trim();
    setSaving(true);
    const result = await instructorsApi.changeStage(row.id, {
      stage,
      ...(trimmed ? { reason: trimmed } : {}),
    });
    setSaving(false);

    if (result.ok) {
      toast.success(result.message ?? 'Decision saved');
      setNote('');
      onDone();
    } else {
      toast.error(result.error.message);
    }
  };

  return (
    <section className='hf-view-section'>
      <h6 className='hf-view-heading'>Decision</h6>

      {!canApprove && !canReject ? (
        <p className='f-light f-12 mb-0'>
          {`No decision is open — this trainer is already ${row.onboardingStage.toLowerCase()}.`}
        </p>
      ) : (
        <div className='hf-decision'>
          <div className='hf-decision-note'>
            <Label for='decisionNote'>Note</Label>
            <Input
              type='textarea'
              id='decisionNote'
              rows={2}
              maxLength={500}
              placeholder='Optional for an approval, required for a rejection'
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {blockers.length > 0 ? (
            <ul className='hf-decision-blockers'>
              {blockers.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          ) : null}

          <div className='hf-doc-actions'>
            <Btn
              attrBtn={{
                color: 'success',
                disabled: saving || !canApprove || blockers.length > 0,
                onClick: () => void decide('APPROVED'),
              }}>
              Approve
            </Btn>
            <Btn
              attrBtn={{
                color: 'danger',
                disabled: saving || !canReject || note.trim().length < 3,
                onClick: () => void decide('REJECTED'),
              }}>
              Reject
            </Btn>
            {note.trim().length < 3 && canReject ? (
              <span className='f-light f-12'>
                A note is required to reject.
              </span>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
};

export default TrainerDecision;
