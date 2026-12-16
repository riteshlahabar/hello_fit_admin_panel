// Delete with a mandatory reason, for Customers, Trainers and Bookings
// (client, 16-12-2026). The API refuses while something still holds the row
// ("First delete the bookings…") and that message is shown inside the dialog.
//
// Hidden without the permission; the server checks it again regardless.

import { Fragment, useContext, useState } from 'react';
import { Trash2 } from 'react-feather';
import {
  Button,
  Form,
  FormFeedback,
  Input,
  Label,
  Modal,
  ModalBody,
} from 'reactstrap';
import { toast } from 'react-toastify';
import { Btn, H5 } from '../../AbstractElements';
import AuthContext from '../../_helper/Auth';
import type { ApiResult } from '../../Services/api';

interface DeleteButtonProps {
  id: string;
  /** What is being deleted, in lower case: `customer`. */
  what: string;
  /** Which one, as the admin knows it: name and mobile, or booking code. */
  name: string;
  permission: string;
  remove: (id: string, reason: string) => Promise<ApiResult<unknown>>;
  onDone: () => void;
  /** A bare icon in the Action column, instead of a row-menu item. */
  icon?: boolean;
}

const DeleteButton = ({
  id,
  what,
  name,
  permission,
  remove,
  onDone,
  icon = false,
}: DeleteButtonProps) => {
  const { can } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [refusal, setRefusal] = useState('');
  const [saving, setSaving] = useState(false);

  if (!can(permission)) return null;

  const toggle = () => {
    setReason('');
    setReasonError('');
    setRefusal('');
    setOpen((was) => !was);
  };

  const inputId = `delete-${id}`;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setRefusal('');
    if (reason.trim().length < 3) {
      setReasonError('Enter a reason of at least 3 characters');
      document.getElementById(inputId)?.focus();
      return;
    }

    setSaving(true);
    const result = await remove(id, reason.trim());
    setSaving(false);

    if (result.ok) {
      toast.success(result.message ?? 'Deleted');
      setOpen(false);
      onDone();
    } else {
      setRefusal(result.error.message);
    }
  };

  return (
    <Fragment>
      {icon ? (
        <button
          type='button'
          className='hf-row-view hf-row-delete'
          title={`Delete ${name}`}
          aria-label={`Delete ${name}`}
          onClick={toggle}>
          <Trash2 size={16} />
        </button>
      ) : (
        <Btn attrBtn={{ color: 'light', size: 'sm', onClick: toggle }}>
          Delete
        </Btn>
      )}
      {/* Static: a stray click outside must not throw away a typed reason. */}
      <Modal
        className='fade show'
        backdrop='static'
        isOpen={open}
        toggle={toggle}>
        <div className='modal-header'>
          <H5 attrH5={{ className: 'modal-title' }}>{`Delete ${what}`}</H5>
          <Button
            color='transparent'
            className='btn-close float-end'
            onClick={toggle}
            type='button'
            aria-label='Close'
          />
        </div>
        <ModalBody>
          <Form noValidate onSubmit={submit}>
            <p>
              Delete <strong>{name}</strong>? This cannot be undone.
            </p>
            {refusal ? (
              <div className='alert alert-danger' role='alert'>
                {refusal}
              </div>
            ) : null}
            <div className='mb-3'>
              <Label for={inputId}>
                Reason <span className='hf-required'>*</span>
              </Label>
              <Input
                type='textarea'
                id={inputId}
                rows={3}
                maxLength={500}
                value={reason}
                invalid={reasonError !== ''}
                onChange={(e) => {
                  setReason(e.target.value);
                  setReasonError('');
                }}
              />
              <FormFeedback>{reasonError}</FormFeedback>
            </div>
            <Btn attrBtn={{ color: 'danger', type: 'submit', disabled: saving }}>
              {saving ? 'Deleting…' : 'Delete'}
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

export default DeleteButton;
