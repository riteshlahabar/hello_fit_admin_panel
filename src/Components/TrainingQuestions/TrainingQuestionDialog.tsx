// Add / Edit dialog, same markup as the Mandatory Questions one.

import { useState } from 'react';
import { Button, Form, FormGroup, Input, Label, Modal, ModalBody } from 'reactstrap';
import { toast } from 'react-toastify';
import { Btn, H5 } from '../../AbstractElements';
import { trainingQuestionsApi, type TrainingQuestion } from '../../Services/trainingQuestions.api';
import {
  QUESTION_MAX,
  focusFirst,
  formFrom,
  mapServerErrors,
  toBody,
  validate,
  type TrainingErrors,
  type TrainingField,
  type TrainingForm,
} from './trainingQuestion.form';

interface Props {
  /** `null` adds, a row edits. */
  editing: TrainingQuestion | null;
  onClose: () => void;
  onSaved: () => void;
}

const Star = () => <span className='hf-required'> *</span>;

const TrainingQuestionDialog = ({ editing, onClose, onSaved }: Props) => {
  const [form, setForm] = useState<TrainingForm>(() => formFrom(editing));
  const [errors, setErrors] = useState<TrainingErrors>({});
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof TrainingForm>(key: K, value: TrainingForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key as TrainingField]: undefined }));
  };

  /**
   * Checks one field as it is left. Not when leaving it for a button: the
   * message would push the button down from under the click, and Save checks
   * everything itself.
   */
  const check = (field: TrainingField) => (event: React.FocusEvent) => {
    if (event.relatedTarget instanceof HTMLButtonElement) return;
    setErrors((e) => ({ ...e, [field]: validate(form)[field] }));
  };

  const fail = (found: TrainingErrors, fallback?: string) => {
    setErrors(found);
    // Wait for the inline messages to render before scrolling to them.
    requestAnimationFrame(() => {
      toast.error(focusFirst(found) ?? fallback ?? 'Something went wrong');
    });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(form);
    if (Object.keys(found).length) return fail(found);

    setSaving(true);
    const body = toBody(form);
    const result = editing
      ? await trainingQuestionsApi.update(editing.id, body)
      : await trainingQuestionsApi.create(body);
    setSaving(false);

    if (!result.ok) return fail(mapServerErrors(result.error.details), result.error.message);
    toast.success(editing ? 'Question updated' : 'Question added');
    onSaved();
  };

  const err = (f: TrainingField) =>
    errors[f] ? <div className='invalid-feedback d-block'>{errors[f]}</div> : null;

  return (
    <Modal className='fade show hf-crud-dialog' size='lg' isOpen toggle={onClose}>
      <div className='modal-header'>
        <H5 attrH5={{ className: 'modal-title' }}>{editing ? 'Edit Question' : 'Add Question'}</H5>
        <Button color='transparent' className='btn-close float-end' onClick={onClose} type='button' aria-label='Close' />
      </div>
      <ModalBody>
        <Form noValidate onSubmit={submit}>
          <div className='form-row row'>
            <FormGroup className='col-md-12'>
              <Label for='tq-question'>Question<Star /></Label>
              <Input id='tq-question' type='textarea' rows={3} maxLength={QUESTION_MAX}
                value={form.question} invalid={Boolean(errors.question)}
                onBlur={check('question')}
                onChange={(e) => set('question', e.target.value)} />
              {err('question')}
            </FormGroup>
            <FormGroup className='col-md-6'>
              <Label for='tq-correctAnswer'>Correct answer<Star /></Label>
              <Input id='tq-correctAnswer' type='select' value={form.correctAnswer}
                invalid={Boolean(errors.correctAnswer)}
                onBlur={check('correctAnswer')}
                onChange={(e) => set('correctAnswer', e.target.value as TrainingForm['correctAnswer'])}>
                <option value=''>— select —</option>
                <option value='yes'>Yes</option>
                <option value='no'>No</option>
              </Input>
              {err('correctAnswer')}
            </FormGroup>
            <FormGroup className='col-md-6'>
              <Label for='tq-sortOrder'>Sort order</Label>
              <Input id='tq-sortOrder' type='text' inputMode='numeric' maxLength={4}
                value={form.sortOrder} invalid={Boolean(errors.sortOrder)}
                onBlur={check('sortOrder')}
                onChange={(e) => set('sortOrder', e.target.value)} />
              {err('sortOrder')}
            </FormGroup>
            <FormGroup className='col-md-6'>
              <div className='form-check form-switch mt-2'>
                <Input type='checkbox' className='form-check-input' id='tq-active'
                  checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} />
                <Label className='form-check-label' for='tq-active'>Active</Label>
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

export default TrainingQuestionDialog;
