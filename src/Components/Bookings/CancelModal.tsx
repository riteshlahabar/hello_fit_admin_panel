// The Cancel action of the Bookings table: `POST :id/cancel`, reason
// mandatory.
//
// Cancelling a paid booking gives the customer back all that was paid for the
// sessions it ends, GST included, to their wallet (client, 24-12-2026). The
// amount is the API's (`GET :id/cancel-preview`), read when the dialog opens,
// and Cancel waits for it: the admin is never asked without being told.

import { Fragment, useState } from 'react';
import { Button, Form, Input, Label, Modal, ModalBody } from 'reactstrap';
import { toast } from 'react-toastify';
import { Btn, H5 } from '../../AbstractElements';
import FieldError from '../Common/FieldError';
import { useFieldErrors } from '../Common/useFieldErrors';
import {
  bookingsApi,
  type Booking,
  type CancelPreview,
} from '../../Services/bookings.api';

const CANCEL_FIELDS = [{ name: 'reason', label: 'Reason', id: 'cancelReason' }];

const refundText = (preview: CancelPreview): string => {
  const { cancellableSessions: sessions, refundAmount, paid } = preview;
  if (sessions === 0) {
    return 'Every session on this booking is already finished or cancelled.';
  }
  const ends = `${sessions} session${sessions === 1 ? '' : 's'} will be cancelled.`;
  if (refundAmount > 0) {
    return `${ends} ₹${refundAmount.toFixed(2)}, including GST, will be refunded to the customer's wallet.`;
  }
  return paid
    ? `${ends} There is nothing left to refund.`
    : `${ends} The booking is not paid, so there is nothing to refund.`;
};

const CancelModal = ({
  booking,
  onDone,
}: {
  booking: Booking;
  onDone: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [preview, setPreview] = useState<CancelPreview | null>(null);
  const [previewError, setPreviewError] = useState('');
  const [saving, setSaving] = useState(false);
  const { errorOf, fail, reset } = useFieldErrors(CANCEL_FIELDS, { reason });

  const show = async () => {
    reset();
    setReason('');
    setPreview(null);
    setPreviewError('');
    setOpen(true);
    const result = await bookingsApi.cancelPreview(booking.id);
    if (result.ok) setPreview(result.data);
    else setPreviewError(result.error.message);
  };

  const close = () => setOpen(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const result = await bookingsApi.cancel(booking.id, reason.trim());
    setSaving(false);

    if (result.ok) {
      // The API's own words: how many sessions, and what was refunded.
      toast.success(result.message ?? 'Cancelled');
      close();
      onDone();
    } else {
      fail(result.error);
    }
  };

  return (
    <Fragment>
      <Btn
        attrBtn={{
          color: 'danger',
          size: 'sm',
          outline: true,
          onClick: () => void show(),
        }}>
        Cancel
      </Btn>
      <Modal className='fade show' isOpen={open} toggle={close}>
        <div className='modal-header'>
          <H5
            attrH5={{ className: 'modal-title' }}>{`Cancel ${booking.code}`}</H5>
          <Button
            color='transparent'
            className='btn-close float-end'
            onClick={close}
            type='button'
            aria-label='Close'
          />
        </div>
        <ModalBody>
          <Form className='needs-validation' onSubmit={submit}>
            <p
              className={previewError ? 'text-danger' : undefined}
              aria-live='polite'>
              {previewError || (preview ? refundText(preview) : 'Loading…')}
            </p>
            <div className='mb-3'>
              <Label for='cancelReason'>Reason *</Label>
              <Input
                type='textarea'
                id='cancelReason'
                rows={3}
                required
                minLength={3}
                invalid={Boolean(errorOf('reason'))}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <FieldError message={errorOf('reason')} />
            </div>
            <Btn
              attrBtn={{
                color: 'primary',
                type: 'submit',
                disabled: saving || !preview?.cancellableSessions,
              }}>
              {saving ? 'Cancelling…' : 'Cancel booking'}
            </Btn>
            <Btn
              attrBtn={{
                color: 'secondary',
                className: 'm-l-5',
                type: 'button',
                onClick: close,
              }}>
              Close
            </Btn>
          </Form>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default CancelModal;
