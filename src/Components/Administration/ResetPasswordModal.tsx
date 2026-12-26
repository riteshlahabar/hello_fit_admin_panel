// The Password row action on Admin Users, for a colleague's account. One's own
// goes through ChangePasswordModal: the API refuses it here.

import { Fragment, useState } from 'react';
import { Button, Form, Input, Label, Modal, ModalBody } from 'reactstrap';
import { toast } from 'react-toastify';
import { Btn, H5 } from '../../AbstractElements';
import FieldError from '../Common/FieldError';
import { useFieldErrors } from '../Common/useFieldErrors';
import {
  adminUsersApi,
  PASSWORD_HELP,
  type AdminUser,
} from '../../Services/admins.api';

const PASSWORD_FIELDS = [
  { name: 'password', label: 'New password', id: 'newPassword' },
  { name: 'confirm', label: 'Confirm', id: 'confirmPassword' },
];

/** `POST :id/password`. Handed over out of band — no email is sent yet. */
const ResetPasswordModal = ({ admin }: { admin: AdminUser }) => {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const { errorOf, show, fail, reset } = useFieldErrors(PASSWORD_FIELDS, {
    password,
    confirm,
  });

  const toggle = () => {
    reset();
    setPassword('');
    setConfirm('');
    setOpen((v) => !v);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== confirm) {
      show({ confirm: 'The two passwords do not match' });
      return;
    }
    setSaving(true);
    const result = await adminUsersApi.resetPassword(admin.id, password);
    setSaving(false);

    if (result.ok) {
      toast.success('Password reset. Their sessions have been signed out.');
      setOpen(false);
    } else {
      fail(result.error);
    }
  };

  return (
    <Fragment>
      <Btn attrBtn={{ color: 'light', size: 'sm', onClick: toggle }}>
        Password
      </Btn>
      <Modal className='fade show' isOpen={open} toggle={toggle}>
        <div className='modal-header'>
          <H5
            attrH5={{
              className: 'modal-title',
            }}>{`Reset password — ${admin.name}`}</H5>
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
              <Label for='newPassword'>New password *</Label>
              <Input
                type='password'
                id='newPassword'
                required
                autoComplete='new-password'
                invalid={Boolean(errorOf('password'))}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <FieldError message={errorOf('password')} />
              <span className='f-light f-12'>{PASSWORD_HELP}</span>
            </div>
            <div className='mb-3'>
              <Label for='confirmPassword'>Confirm *</Label>
              <Input
                type='password'
                id='confirmPassword'
                required
                autoComplete='new-password'
                invalid={Boolean(errorOf('confirm'))}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
              <FieldError message={errorOf('confirm')} />
            </div>
            <Btn attrBtn={{ color: 'primary', type: 'submit', disabled: saving }}>
              {saving ? 'Resetting…' : 'Reset'}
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

export default ResetPasswordModal;
