// The card header's filters, both sent to the API: status applies on change,
// the search on Enter or the Search button.

import { useState } from 'react';
import { Form, Input } from 'reactstrap';
import { Btn } from '../../AbstractElements';
import type { TrainingFilters } from './useTrainingQuestions';

interface Props {
  value: TrainingFilters;
  onChange: (next: TrainingFilters) => void;
}

const TrainingFilterBar = ({ value, onChange }: Props) => {
  const [draft, setDraft] = useState(value.search);

  return (
    <>
      <Input type='select' bsSize='sm' className='hf-filter-control' aria-label='Filter by status'
        value={value.active}
        onChange={(e) => onChange({ ...value, active: e.target.value as TrainingFilters['active'] })}>
        <option value=''>Active and inactive</option>
        <option value='active'>Active</option>
        <option value='inactive'>Inactive</option>
      </Input>
      <Form className='d-flex gap-2' onSubmit={(e) => {
        e.preventDefault();
        onChange({ ...value, search: draft });
      }}>
        <Input type='search' bsSize='sm' className='hf-filter-control' placeholder='Search question…'
          value={draft} onChange={(e) => {
            setDraft(e.target.value);
            // The box's own clear (x) shows everything again without a submit.
            if (!e.target.value && value.search) onChange({ ...value, search: '' });
          }} />
        <Btn attrBtn={{ color: 'light', size: 'sm', type: 'submit' }}>Search</Btn>
      </Form>
    </>
  );
};

export default TrainingFilterBar;
