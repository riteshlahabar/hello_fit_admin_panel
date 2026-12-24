import { Fragment, useState } from 'react';
import { Button, Modal, ModalBody } from 'reactstrap';
import { Btn, H5 } from '../../AbstractElements';
import { topicLabel, type SupportMessage } from '../../Services/support.api';
import { BookingRef, MessageStatus } from './supportColumns';

/** The whole message. The list already carries it, so nothing is fetched. */
const SupportMessageView = ({ row }: { row: SupportMessage }) => {
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen((v) => !v);

  return (
    <Fragment>
      <Btn attrBtn={{ color: 'light', size: 'sm', onClick: toggle }}>View</Btn>
      <Modal className='fade show' size='lg' isOpen={open} toggle={toggle}>
        <div className='modal-header'>
          <H5 attrH5={{ className: 'modal-title' }}>{`Message ${row.number}`}</H5>
          <Button
            color='transparent'
            className='btn-close float-end'
            onClick={toggle}
            type='button'
            aria-label='Close'
          />
        </div>
        <ModalBody>
          <table className='table hf-support-message'>
            <tbody>
              <tr>
                <th scope='row'>Date</th>
                <td>{row.createdAt}</td>
              </tr>
              <tr>
                <th scope='row'>Name</th>
                <td>{row.name}</td>
              </tr>
              <tr>
                <th scope='row'>Mobile</th>
                <td>{row.mobile ?? '—'}</td>
              </tr>
              <tr>
                <th scope='row'>Email</th>
                <td>{row.email ?? '—'}</td>
              </tr>
              <tr>
                <th scope='row'>Topic</th>
                <td>{topicLabel(row.topic)}</td>
              </tr>
              <tr>
                <th scope='row'>Booking</th>
                <td>
                  <BookingRef row={row} />
                </td>
              </tr>
              <tr>
                <th scope='row'>Status</th>
                <td>
                  <MessageStatus status={row.status} />
                </td>
              </tr>
              <tr>
                <th scope='row'>Message</th>
                <td className='hf-support-text'>{row.message}</td>
              </tr>
            </tbody>
          </table>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default SupportMessageView;
