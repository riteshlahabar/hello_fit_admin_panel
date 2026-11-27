// What this trainer is allowed to deliver — client, 26-11-2026: the Edit
// dialog's content moves onto the review page, services only. Branch and the
// daily session cap came off the panel in the same instruction.
//
// **One list, not two.** Every service in the trainer's registration
// categories is shown once; the ones they picked during registration arrive
// already ticked and are labelled with their state, so admin sees the
// trainer's own choice before changing it. Keep it, or tick and untick
// freely — either way it is the same Save.
//
// **Saving is approving** (client, 26-11-2026, confirming the 20-11 rule):
// `PATCH :id` with the whole set marks every ticked service approved, which
// is what puts the trainer on the public website. An id left out is
// withdrawn.

import { useEffect, useMemo, useState } from 'react';
import { Input, Label } from 'reactstrap';
import { toast } from 'react-toastify';
import { Btn } from '../../AbstractElements';
import StatusBadge from '../Common/StatusBadge';
import { useTrainerServiceOptions } from './useTrainerServiceOptions';
import {
  instructorsApi,
  type InstructorDetail,
} from '../../Services/instructors.api';

const TrainerServicesPanel = ({
  row,
  onDone,
}: {
  row: InstructorDetail;
  onDone: () => void;
}) => {
  const servicesFor = useTrainerServiceOptions();
  const options = servicesFor(row.specialisations);

  /** Service id -> whether the trainer's own pick is approved yet. */
  const held = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const offering of row.offerings) {
      if (offering.isActive) {
        map.set(offering.service.id, offering.approvedAt !== null);
      }
    }
    return map;
  }, [row.offerings]);

  const [ticked, setTicked] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // Re-seeded whenever the page re-reads itself, so a save lands back on the
  // set the API actually stored rather than on what was typed.
  useEffect(() => {
    setTicked([...held.keys()]);
  }, [held]);

  const toggle = (serviceId: string) =>
    setTicked((was) =>
      was.includes(serviceId)
        ? was.filter((id) => id !== serviceId)
        : [...was, serviceId],
    );

  const save = async () => {
    setSaving(true);
    const result = await instructorsApi.update(row.id, {
      serviceIds: ticked.join(','),
    });
    setSaving(false);

    if (result.ok) {
      toast.success(result.message ?? 'Services saved');
      onDone();
    } else {
      // "Service X is retired" — the API names the one it refused.
      toast.error(result.error.message);
    }
  };

  return (
    <section className='hf-view-section'>
      <h6 className='hf-view-heading'>{`Services (${ticked.length} selected)`}</h6>

      {options.length === 0 ? (
        <p className='f-light f-12 mb-0'>
          No services in this trainer’s categories yet — add them under
          Catalog.
        </p>
      ) : (
        <div className='hf-service-grid'>
          {options.map((option) => {
            const state = held.get(String(option.value));
            return (
              <Label className='hf-service-pick' key={option.value}>
                <Input
                  type='checkbox'
                  checked={ticked.includes(String(option.value))}
                  onChange={() => toggle(String(option.value))}
                />
                <span className='hf-service-name'>{option.label}</span>
                {state === undefined ? null : state ? (
                  <StatusBadge tone='light-success'>Approved</StatusBadge>
                ) : (
                  <StatusBadge tone='light-warning'>
                    Picked by trainer
                  </StatusBadge>
                )}
              </Label>
            );
          })}
        </div>
      )}

      <div className='hf-doc-actions'>
        <Btn
          attrBtn={{
            color: 'primary',
            size: 'sm',
            disabled: saving || options.length === 0,
            onClick: () => void save(),
          }}>
          {saving ? 'Saving…' : 'Save services'}
        </Btn>
        <span className='f-light f-12'>
          Saved services are approved and shown on the website.
        </span>
      </div>
    </section>
  );
};

export default TrainerServicesPanel;
