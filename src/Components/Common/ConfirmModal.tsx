// A yes/no question in Cuba's ModalTag dialog -- the panel's first one.
// `CrudPage` still calls window.confirm; this exists so a new screen does not
// add another. Same header markup as CrudPage's dialog.

import type { ReactNode } from 'react';
import { Button, Modal, ModalBody } from 'reactstrap';
import { Btn, H5 } from '../../AbstractElements';

interface Props {
  isOpen: boolean;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmModal = ({
  isOpen,
  title,
  children,
  confirmLabel = 'Confirm',
  busy = false,
  onConfirm,
  onCancel,
}: Props) => (
  <Modal className='fade show' isOpen={isOpen} toggle={onCancel} centered>
    <div className='modal-header'>
      <H5 attrH5={{ className: 'modal-title' }}>{title}</H5>
      <Button
        color='transparent'
        className='btn-close float-end'
        onClick={onCancel}
        type='button'
        aria-label='Close'
      />
    </div>
    <ModalBody>
      <div className='mb-3'>{children}</div>
      <div className='d-flex justify-content-end gap-2'>
        <Btn attrBtn={{ color: 'secondary', type: 'button', onClick: onCancel }}>
          Cancel
        </Btn>
        <Btn attrBtn={{ color: 'danger', type: 'button', disabled: busy, onClick: onConfirm }}>
          {busy ? 'Working…' : confirmLabel}
        </Btn>
      </div>
    </ModalBody>
  </Modal>
);

export default ConfirmModal;
