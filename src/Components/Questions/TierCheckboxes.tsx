// "Tiers shown on Yes" -- one checkbox per trainer experience tier. Nothing
// ticked = the question does not narrow the trainer list. The first box
// carries the field's id so focusFirst can scroll to it.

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
      {/* The theme's `checkbox checkbox-primary` (as on Roles): the bare
          `form-check-input` is styled transparent there, so its tick vanished. */}
      <div className='m-checkbox-inline d-flex flex-wrap gap-3 mt-1'>
        {EXPERIENCE_TIERS.map((t, i) => {
          const id = i === 0 ? 'q-allowedExperienceOptions' : `q-tier-${t.key}`;
          return (
            <div className='checkbox checkbox-primary' key={t.key}>
              <input id={id} type='checkbox' checked={value.includes(t.key)}
                onChange={(e) => toggle(t.key, e.target.checked)} />
              <label htmlFor={id}>{t.label}</label>
            </div>
          );
        })}
      </div>
      <span className='f-light f-12'>
        A &lsquo;Yes&rsquo; shows only trainers of the ticked tiers. None ticked = all trainers.
      </span>
      {error ? <div className='invalid-feedback d-block'>{error}</div> : null}
    </>
  );
};

export default TierCheckboxes;
