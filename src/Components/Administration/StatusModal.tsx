// The Status row action on Admin Users.

import { Fragment, useState } from 'react';
import { Button, Form, Input, Label, Modal, ModalBody } from 'reactstrap';
import { toast } from 'react-toastify';
import { Btn, H5 } from '../../AbstractElements';
import FieldError from '../Common/FieldError';
import { useFieldErrors } from '../Common/useFieldErrors';
import {
  adminUsersApi,
  type AdminUser,
  type UserStatus,
} from '../../Services/admins.api';

const STATUS_FIELDS = [
  { name: 'reason', label: 'Reason', id: 'adminStatusReason' },
];

/** `POST :id/status`. Suspending also revokes their refresh tokens. */
const StatusModal = ({
  admin,
  onDone,
}: {
  admin: AdminUser;
  onDone: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<UserStatus>(admin.status);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const { errorOf, fail, reset } = useFieldErrors(STATUS_FIELDS, { reason });

  const toggle = () => {
    reset();
    setStatus(admin.status);
    setReason('');
    setOpen((v) => !v);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const result = await adminUsersApi.changeStatus(admin.id, {
      status,
      // The API wants 3+ characters or nothing at all.
      ...(reason.trim().length >= 3 ? { reason: reason.trim() } : {}),
    });
    setSaving(false);

    if (result.ok) {
      toast.success('Status updated');
      setOpen(false);
      onDone();
    } else {
      fail(result.error);
    }
  };

  return (
    <Fragment>
      <Btn attrBtn={{ color: 'light', size: 'sm', onClick: toggle }}>
        Status
      </Btn>
      <Modal className='fade show' isOpen={open} toggle={toggle}>
        <div className='modal-header'>
          <H5 attrH5={{ className: 'modal-title' }}>{`Status — ${admin.name}`}</H5>
          <Button
            color='transparent'
            className='btn-close float-end'
            onClick={toggle}
            type='button'
            aria-label='Close'
          />
        </div>
        <ModalBody>
          <Form className='needs-validation' onSubmit={submit}>
            <div className='mb-3'>
              <Label for='adminStatus'>Status *</Label>
              <Input
                type='select'
                id='adminStatus'
                required
                value={status}
                onChange={(e) => setStatus(e.target.value as UserStatus)}>
                <option value='ACTIVE'>Active</option>
                <option value='SUSPENDED'>Suspended</option>
              </Input>
            </div>
            <div className='mb-3'>
              <Label for='adminStatusReason'>Reason</Label>
              <Input
                type='textarea'
                id='adminStatusReason'
                rows={3}
                invalid={Boolean(errorOf('reason'))}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <FieldError message={errorOf('reason')} />
            </div>
            <Btn attrBtn={{ color: 'primary', type: 'submit', disabled: saving }}>
              {saving ? 'Saving…' : 'Save'}
            </Btn>
            <Btn
              attrBtn={{
                color: 'secondary',
                className: 'm-l-5',
                type: 'button',
                onClick: toggle,
              }}>
              Cancel
            </Btn>
          </Form>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default StatusModal;
