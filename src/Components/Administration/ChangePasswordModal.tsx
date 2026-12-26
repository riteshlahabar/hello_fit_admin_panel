// "Change my password" (client, 26-12-2026) — any signed-in admin, their own
// account. Opened from the header's profile menu and from one's own row in
// Admin Users. `POST /admin/admin-users/me/password`.
//
// The API revokes every refresh token of the account, this browser's too, so
// the session would die within minutes at some unrelated click. It is ended
// here instead, and the login page says why.

import { useContext, useState } from 'react';
import { Button, Form, Input, Label, Modal, ModalBody } from 'reactstrap';
import { Btn, H5 } from '../../AbstractElements';
import AuthContext from '../../_helper/Auth';
import FieldError from '../Common/FieldError';
import { useFieldErrors } from '../Common/useFieldErrors';
import {
  adminUsersApi,
  PASSWORD_HELP,
  STRONG_PASSWORD,
} from '../../Services/admins.api';

const FIELDS = [
  {
    name: 'currentPassword',
    label: 'Current password',
    autoComplete: 'current-password',
  },
  {
    name: 'newPassword',
    label: 'New password',
    autoComplete: 'new-password',
    help: PASSWORD_HELP,
  },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    autoComplete: 'new-password',
  },
] as const;

type Values = Record<(typeof FIELDS)[number]['name'], string>;

const EMPTY: Values = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

function validate(values: Values): Partial<Values> {
  const errors: Partial<Values> = {};
  for (const { name, label } of FIELDS)
    if (!values[name]) errors[name] = `${label} is required`;

  const { newPassword, confirmPassword } = values;
  if (newPassword.length > 128)
    errors.newPassword = 'New password must be at most 128 characters';
  else if (newPassword && !STRONG_PASSWORD.test(newPassword))
    errors.newPassword =
      'New password must be at least 12 characters and include an upper-case letter, a lower-case letter, a digit and a symbol';
  if (confirmPassword && confirmPassword !== newPassword)
    errors.confirmPassword = 'The two passwords do not match';
  return errors;
}

const ChangePasswordModal = ({ onClose }: { onClose: () => void }) => {
  const { endSession } = useContext(AuthContext);
  const [values, setValues] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const { errorOf, show, fail } = useFieldErrors([...FIELDS], values);

  // Not while saving: the answer signs the admin out, so it must be seen.
  const close = () => {
    if (!saving) onClose();
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const errors = validate(values);
    if (Object.keys(errors).length) {
      show(errors);
      return;
    }

    setSaving(true);
    const result = await adminUsersApi.changeOwnPassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    });
    setSaving(false);

    if (result.ok) {
      onClose();
      endSession('Password changed. Please sign in with your new password.');
    } else {
      fail(result.error);
    }
  };

  return (
    <Modal className='fade show' isOpen toggle={close}>
      <div className='modal-header'>
        <H5 attrH5={{ className: 'modal-title' }}>Change my password</H5>
        <Button
          color='transparent'
          className='btn-close float-end'
          onClick={close}
          type='button'
          aria-label='Close'
        />
      </div>
      <ModalBody>
        <Form noValidate onSubmit={submit}>
          {FIELDS.map((field) => (
            <div className='mb-3' key={field.name}>
              <Label for={field.name}>
                {field.label}
                <span className='hf-required'> *</span>
              </Label>
              <Input
                type='password'
                id={field.name}
                required
                autoComplete={field.autoComplete}
                invalid={Boolean(errorOf(field.name))}
                value={values[field.name]}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [field.name]: e.target.value }))
                }
              />
              <FieldError message={errorOf(field.name)} />
              {'help' in field ? (
                <span className='f-light f-12'>{field.help}</span>
              ) : null}
            </div>
          ))}
          <Btn attrBtn={{ color: 'primary', type: 'submit', disabled: saving }}>
            {saving ? 'Saving…' : 'Save'}
          </Btn>
          <Btn
            attrBtn={{
              color: 'secondary',
              className: 'm-l-5',
              type: 'button',
              disabled: saving,
              onClick: close,
            }}>
            Cancel
          </Btn>
        </Form>
      </ModalBody>
    </Modal>
  );
};

export default ChangePasswordModal;
