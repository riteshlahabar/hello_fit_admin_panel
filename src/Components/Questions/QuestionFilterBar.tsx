// The card header's filters, all sent to the API: Stage and Active apply on
// change, the search on Enter or the Search button (as on every CrudPage).

import { useState } from 'react';
import { Form, Input } from 'reactstrap';
import { Btn } from '../../AbstractElements';
import { STAGES, STAGE_LABEL, type QuestionStage } from '../../Services/questions.api';
import type { ActiveFilter, QuestionFilters } from './useQuestions';

interface Props {
  value: QuestionFilters;
  onChange: (next: QuestionFilters) => void;
}

const QuestionFilterBar = ({ value, onChange }: Props) => {
  const [draft, setDraft] = useState(value.search);

  return (
    <>
      <Input type='select' bsSize='sm' className='hf-filter-control' aria-label='Filter by stage'
        value={value.stage}
        onChange={(e) => onChange({ ...value, stage: e.target.value as QuestionStage | '' })}>
        <option value=''>All stages</option>
        {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
      </Input>
      <Input type='select' bsSize='sm' className='hf-filter-control' aria-label='Filter by active'
        value={value.active}
        onChange={(e) => onChange({ ...value, active: e.target.value as ActiveFilter })}>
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

export default QuestionFilterBar;
