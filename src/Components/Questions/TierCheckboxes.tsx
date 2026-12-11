// "Tiers shown on Yes" -- one checkbox per trainer experience tier. Nothing
// ticked = the question does not narrow the trainer list. The first box
// carries the field's id so focusFirst can scroll to it.

import { Input, Label } from 'reactstrap';
import { EXPERIENCE_TIERS } from '../../Services/experienceTiers';

interface Props {
  value: string[];
  error?: string;
  onChange: (next: string[]) => void;
}

const TierCheckboxes = ({ value, error, onChange }: Props) => {
  const toggle = (key: string, on: boolean) => {
    const picked = new Set(value);
    if (on) picked.add(key);
    else picked.delete(key);
    // Keep tier order, whatever order they were ticked in.
    onChange(EXPERIENCE_TIERS.filter((t) => picked.has(t.key)).map((t) => t.key));
  };

  return (
    <>
      <div className='d-flex flex-wrap gap-3 mt-1'>
        {EXPERIENCE_TIERS.map((t, i) => (
          <div className='form-check' key={t.key}>
            <Input type='checkbox' className='form-check-input'
              id={i === 0 ? 'q-allowedExperienceOptions' : `q-tier-${t.key}`}
              checked={value.includes(t.key)} invalid={Boolean(error)}
              onChange={(e) => toggle(t.key, e.target.checked)} />
            <Label className='form-check-label'
              for={i === 0 ? 'q-allowedExperienceOptions' : `q-tier-${t.key}`}>{t.label}</Label>
          </div>
        ))}
      </div>
      <span className='f-light f-12'>
        A &lsquo;Yes&rsquo; shows only trainers of the ticked tiers. None ticked = all trainers.
      </span>
      {error ? <div className='invalid-feedback d-block'>{error}</div> : null}
    </>
  );
};

export default TierCheckboxes;
