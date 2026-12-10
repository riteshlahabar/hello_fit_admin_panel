// Add / Edit dialog. Cuba's ModalTag markup and CrudPage's `hf-crud-dialog`
// height cap, but its own fields: an options list editor and per-field
// messages, neither of which CrudPage's field engine has.

import { useState } from 'react';
import { Button, Form, FormGroup, Input, Label, Modal, ModalBody } from 'reactstrap';
import { toast } from 'react-toastify';
import { Btn, H5 } from '../../AbstractElements';
import {
  ANSWER_LABEL,
  ANSWER_TYPES,
  STAGES,
  STAGE_LABEL,
  canRestrict,
  questionsApi,
  type Question,
} from '../../Services/questions.api';
import OptionsEditor from './OptionsEditor';
import {
  QUESTION_MAX,
  emptyForm,
  focusFirst,
  formFromQuestion,
  mapServerErrors,
  toBody,
  validate,
  type QuestionErrors,
  type QuestionField,
  type QuestionForm,
} from './question.form';

interface Props {
  /** `null` adds, a row edits. */
  editing: Question | null;
  onClose: () => void;
  onSaved: () => void;
}

const Star = () => <span className='hf-required'> *</span>;

const QuestionDialog = ({ editing, onClose, onSaved }: Props) => {
  const [form, setForm] = useState<QuestionForm>(() =>
    editing ? formFromQuestion(editing) : emptyForm(),
  );
  const [errors, setErrors] = useState<QuestionErrors>({});
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof QuestionForm>(key: K, value: QuestionForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key as QuestionField]: undefined }));
  };

  const fail = (found: QuestionErrors, fallback?: string) => {
    setErrors(found);
    // Wait for the inline messages to render before scrolling to them.
    requestAnimationFrame(() => {
      const first = focusFirst(found);
      toast.error(first ?? fallback ?? 'Something went wrong');
    });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(form);
    if (Object.keys(found).length) return fail(found);

    setSaving(true);
    const body = toBody(form);
    const result = editing
      ? await questionsApi.update(editing.id, body)
      : await questionsApi.create(body);
    setSaving(false);

    if (!result.ok) return fail(mapServerErrors(result.error.details), result.error.message);
    toast.success(editing ? 'Question updated' : 'Question added');
    onSaved();
  };

  const err = (f: QuestionField) =>
    errors[f] ? <div className='invalid-feedback d-block'>{errors[f]}</div> : null;

  return (
    <Modal className='fade show hf-crud-dialog' size='lg' isOpen toggle={onClose}>
      <div className='modal-header'>
        <H5 attrH5={{ className: 'modal-title' }}>
          {editing ? 'Edit Question' : 'Add Question'}
        </H5>
        <Button color='transparent' className='btn-close float-end' onClick={onClose} type='button' aria-label='Close' />
      </div>
      <ModalBody>
        <Form noValidate onSubmit={submit}>
          <div className='form-row row'>
            <FormGroup className='col-md-12'>
              <Label for='q-question'>Question<Star /></Label>
              <Input id='q-question' type='textarea' rows={3} maxLength={QUESTION_MAX}
                value={form.question} invalid={Boolean(errors.question)}
                onChange={(e) => set('question', e.target.value)} />
              {err('question')}
            </FormGroup>
            <FormGroup className='col-md-6'>
              <Label for='q-stage'>Stage<Star /></Label>
              <Input id='q-stage' type='select' value={form.stage} invalid={Boolean(errors.stage)}
                onChange={(e) => set('stage', e.target.value as QuestionForm['stage'])}>
                <option value=''>— select —</option>
                {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
              </Input>
              {err('stage')}
            </FormGroup>
            <FormGroup className='col-md-6'>
              <Label for='q-answerType'>Answer type<Star /></Label>
              <Input id='q-answerType' type='select' value={form.answerType} invalid={Boolean(errors.answerType)}
                onChange={(e) => set('answerType', e.target.value as QuestionForm['answerType'])}>
                <option value=''>— select —</option>
                {ANSWER_TYPES.map((t) => <option key={t} value={t}>{ANSWER_LABEL[t]}</option>)}
              </Input>
              {err('answerType')}
            </FormGroup>
            {form.answerType === 'MULTI_CHOICE' ? (
              <FormGroup className='col-md-12'>
                <Label for='q-options'>Options<Star /></Label>
                <OptionsEditor value={form.options} error={errors.options}
                  onChange={(next) => set('options', next)} />
              </FormGroup>
            ) : null}
            {canRestrict(form.stage, form.answerType) ? (
              <FormGroup className='col-md-6'>
                <div className='form-check form-switch mt-2'>
                  <Input type='checkbox' className='form-check-input' id='q-restrictsTrainers'
                    checked={form.restrictsTrainers}
                    onChange={(e) => set('restrictsTrainers', e.target.checked)} />
                  <Label className='form-check-label' for='q-restrictsTrainers'>Restricts trainers</Label>
                </div>
                <span className='f-light f-12'>A &lsquo;Yes&rsquo; answer shows only Tier 3 &amp; 4 trainers</span>
                {err('restrictsTrainers')}
              </FormGroup>
            ) : null}
            <FormGroup className='col-md-6'>
              <div className='form-check form-switch mt-2'>
                <Input type='checkbox' className='form-check-input' id='q-active'
                  checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} />
                <Label className='form-check-label' for='q-active'>Active</Label>
              </div>
            </FormGroup>
          </div>
          <div className='hf-dialog-actions'>
            <Btn attrBtn={{ color: 'primary', type: 'submit', disabled: saving }}>
              {saving ? 'Saving…' : 'Save'}
            </Btn>
            <Btn attrBtn={{ color: 'secondary', className: 'm-l-5', type: 'button', onClick: onClose }}>
              Cancel
            </Btn>
          </div>
        </Form>
      </ModalBody>
    </Modal>
  );
};

export default QuestionDialog;
