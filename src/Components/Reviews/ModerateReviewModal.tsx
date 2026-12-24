import { Fragment, useState } from 'react';
import { Button, Form, Input, Label, Modal, ModalBody } from 'reactstrap';
import { toast } from 'react-toastify';
import { Btn, H5 } from '../../AbstractElements';
import FieldError from '../Common/FieldError';
import { useFieldErrors } from '../Common/useFieldErrors';
import { reviewsApi, type Review } from '../../Services/reviews.api';
import ReviewFacts from './ReviewFacts';

const NOTE_FIELDS = [{ name: 'reason', label: 'Note', id: 'moderationNote' }];

/**
 * Approve / hide, with the full comment and the open reports in view — the
 * moderator should not have to decide from a truncated cell.
 */
const ModerateReviewModal = ({
  review,
  onDone,
}: {
  review: Review;
  onDone: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const { errorOf, show, fail, reset } = useFieldErrors(NOTE_FIELDS, { reason });

  const toggle = () => {
    reset();
    setReason('');
    setOpen((v) => !v);
  };

  const act = async (action: 'approve' | 'hide') => {
    const text = reason.trim();
    if (!text) return show({ reason: 'Note is required' });
    setSaving(true);
    const result =
      action === 'approve'
        ? await reviewsApi.approve(review.id, text)
        : await reviewsApi.hide(review.id, text);
    setSaving(false);

    if (result.ok) {
      toast.success(result.message ?? 'Saved');
      setOpen(false);
      onDone();
    } else {
      fail(result.error);
    }
  };

  return (
    <Fragment>
      <Btn attrBtn={{ color: 'light', size: 'sm', onClick: toggle }}>
        Moderate
      </Btn>
      <Modal className='fade show' size='lg' isOpen={open} toggle={toggle}>
        <div className='modal-header'>
          <H5
            attrH5={{ className: 'modal-title' }}>{`Review — ${review.booking?.code ?? ''}`}</H5>
          <Button
            color='transparent'
            className='btn-close float-end'
            onClick={toggle}
            type='button'
            aria-label='Close'
          />
        </div>
        <ModalBody>
          <ReviewFacts review={review} />

          <Form
            className='needs-validation'
            onSubmit={(e) => e.preventDefault()}>
            <div className='mb-3'>
              {/* The API refuses either decision without one. */}
              <Label for='moderationNote'>
                Note<span className='hf-required'> *</span>
              </Label>
              <Input
                type='textarea'
                id='moderationNote'
                rows={2}
                invalid={Boolean(errorOf('reason'))}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <FieldError message={errorOf('reason')} />
            </div>
            <Btn
              attrBtn={{
                color: 'primary',
                type: 'button',
                disabled: saving,
                onClick: () => void act('approve'),
              }}>
              Approve
            </Btn>
            <Btn
              attrBtn={{
                color: 'danger',
                outline: true,
                className: 'm-l-5',
                type: 'button',
                disabled: saving,
                onClick: () => void act('hide'),
              }}>
              Hide
            </Btn>
            <Btn
              attrBtn={{
                color: 'secondary',
                className: 'm-l-5',
                type: 'button',
                onClick: toggle,
              }}>
              Close
            </Btn>
          </Form>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default ModerateReviewModal;
