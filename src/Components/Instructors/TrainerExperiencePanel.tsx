// Experience and commission on the trainer review screen — client,
// 02-12-2026. The last piece of point 105.
//
// The trainer picked one of four options on page 16; the pick decides which
// certificates are mandatory and **suggests** the platform's cut. This panel
// is where a reviewer, with the certificates open in front of them, confirms
// or corrects the pick and types the commission.
//
// **The suggestion is never forced.** `commissionPct` is what the payout
// reads (`resolveCommissionPercent`), so the field is filled from the option
// and then left alone — and left empty it clears the override, which puts the
// trainer back on the service's own percent.
//
// **No percent is written in this file.** Every label, certificate list and
// figure comes off `GET /admin/instructors/:id`, which reads the
// `settings.experience` rows. → `state/pricing-rules.md`

import { useEffect, useState } from 'react';
import { Input, Label } from 'reactstrap';
import { toast } from 'react-toastify';
import { Btn } from '../../AbstractElements';
import StatusBadge from '../Common/StatusBadge';
import TrainerExperienceCerts from './TrainerExperienceCerts';
import {
  instructorsApi,
  readCommission,
  type InstructorDetail,
} from '../../Services/instructors.api';

/** The stored override, as text for the input. Null means "service default". */
const asText = (value: string | null) =>
  value === null ? '' : String(Number(value));

const TrainerExperiencePanel = ({
  row,
  onDone,
}: {
  row: InstructorDetail;
  onDone: () => void;
}) => {
  const [option, setOption] = useState(row.experience.option ?? '');
  const [commission, setCommission] = useState(asText(row.commissionPct));
  /** Which field the message is about, so the box itself is marked too. */
  const [error, setError] = useState<{ field: string; message: string } | null>(
    null,
  );
  const [saving, setSaving] = useState(false);

  // Re-seeded whenever the page re-reads itself, so the boxes show what the
  // API stored rather than what was last typed into them.
  useEffect(() => {
    setOption(row.experience.option ?? '');
    setCommission(asText(row.commissionPct));
    setError(null);
  }, [row.experience.option, row.commissionPct]);

  // The dropdown, not the stored pick: a correction shows its own
  // certificates and its own suggestion before anything is saved.
  const picked = row.experienceOptions.find((o) => o.key === option) ?? null;

  const save = async () => {
    if (option === '') {
      setError({
        field: 'option',
        message: 'Choose the experience option this trainer qualifies for.',
      });
      return;
    }
    const parsed = readCommission(commission);
    if (!parsed.ok) {
      setError({ field: 'commission', message: parsed.message });
      return;
    }

    setError(null);
    setSaving(true);
    const result = await instructorsApi.update(row.id, {
      experienceOption: option,
      commissionPct: parsed.value,
    });
    setSaving(false);

    if (result.ok) {
      toast.success(result.message ?? 'Experience and commission saved');
      onDone();
    } else {
      toast.error(result.error.message);
    }
  };

  return (
    <section className='hf-view-section'>
      <h6 className='hf-view-heading'>Experience and commission</h6>

      {row.experience.option === null ? (
        <p className='f-light f-12'>
          This trainer has not picked an experience option yet, so their
          application cannot be submitted. Set it here only if you are
          correcting it on their behalf.
        </p>
      ) : null}

      <div className='hf-fact-grid'>
        <Label className='hf-fact hf-fact-wide'>
          <span className='hf-fact-label'>Experience option *</span>
          <Input
            type='select'
            value={option}
            disabled={saving}
            invalid={error?.field === 'option'}
            onChange={(e) => setOption(e.target.value)}>
            <option value=''>Not picked</option>
            {row.experienceOptions.map((candidate) => (
              <option key={candidate.key} value={candidate.key}>
                {candidate.label}
              </option>
            ))}
          </Input>
        </Label>

        <Label className='hf-fact'>
          <span className='hf-fact-label'>Commission (%)</span>
          <Input
            type='number'
            min={0}
            max={100}
            step='0.01'
            value={commission}
            disabled={saving}
            invalid={error?.field === 'commission'}
            placeholder={
              picked === null ? 'Service default' : String(picked.commissionPct)
            }
            onChange={(e) => setCommission(e.target.value)}
          />
        </Label>

        <div className='hf-fact'>
          <span className='hf-fact-label'>This option is worth</span>
          <span className='hf-fact-value'>
            {picked === null ? (
              '—'
            ) : (
              <StatusBadge tone='light-primary'>
                {`Trainer keeps ${picked.trainerSharePct}% · platform ${picked.commissionPct}%`}
              </StatusBadge>
            )}
          </span>
        </div>
      </div>

      <TrainerExperienceCerts
        certificates={picked?.certificates ?? []}
        documents={row.documents}
      />

      <div className='hf-doc-actions'>
        <Btn
          attrBtn={{
            color: 'primary',
            size: 'sm',
            disabled: saving,
            onClick: () => void save(),
          }}>
          {saving ? 'Saving…' : 'Save experience'}
        </Btn>
        {picked !== null ? (
          <Btn
            attrBtn={{
              color: 'light',
              size: 'sm',
              disabled: saving,
              onClick: () => setCommission(String(picked.commissionPct)),
            }}>
            {`Use suggested ${picked.commissionPct}%`}
          </Btn>
        ) : null}
        <span className={error ? 'txt-danger f-12' : 'f-light f-12'}>
          {error?.message ??
            'Empty commission clears the override — the service percent applies.'}
        </span>
      </div>
    </section>
  );
};

export default TrainerExperiencePanel;
