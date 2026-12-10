// The choices of a multiple-choice question: type one, press Enter or Add,
// remove with the x. One line each, no repeats -- the API refuses both, so
// they are stopped here with the same wording.

import { useState } from 'react';
import { X } from 'react-feather';
import { Button, Input, InputGroup } from 'reactstrap';
import { OPTION_MAX, OPTIONS_MAX } from './question.form';

interface Props {
  value: string[];
  error?: string;
  onChange: (next: string[]) => void;
}

const OptionsEditor = ({ value, error, onChange }: Props) => {
  const [draft, setDraft] = useState('');
  const [local, setLocal] = useState<string | null>(null);

  const add = () => {
    const choice = draft.trim();
    if (!choice) return;
    if (value.some((v) => v.toLowerCase() === choice.toLowerCase())) {
      setLocal('That choice is already in the list');
      return;
    }
    if (value.length >= OPTIONS_MAX) {
      setLocal(`At most ${OPTIONS_MAX} choices`);
      return;
    }
    onChange([...value, choice]);
    setDraft('');
    setLocal(null);
  };

  const shown = local ?? error;

  return (
    <div className='hf-options-editor'>
      <InputGroup size='sm'>
        <Input
          id='q-options'
          value={draft}
          maxLength={OPTION_MAX}
          placeholder='Type a choice and press Enter'
          invalid={Boolean(shown)}
          onChange={(e) => setDraft(e.target.value.replace(/[\r\n]/g, ''))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button color='light' type='button' onClick={add}>
          Add
        </Button>
      </InputGroup>
      {shown ? <div className='invalid-feedback d-block'>{shown}</div> : null}
      {value.length ? (
        <div className='hf-option-tags'>
          {value.map((choice) => (
            <span className='badge badge-light-primary hf-option-tag' key={choice}>
              {choice}
              <button
                type='button'
                aria-label={`Remove ${choice}`}
                onClick={() => onChange(value.filter((v) => v !== choice))}>
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <span className='f-light f-12'>No choices yet -- at least two are needed.</span>
      )}
    </div>
  );
};

export default OptionsEditor;
