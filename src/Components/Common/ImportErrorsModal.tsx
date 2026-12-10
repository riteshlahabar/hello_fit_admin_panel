// What an import refused, row by row -- the row number as the admin sees it
// in their spreadsheet, the column, and the reason.

import { Button, Modal, ModalBody, Table } from 'reactstrap';
import { H5 } from '../../AbstractElements';
import type { ImportOutcome } from '../../Services/transfer.api';

interface Props {
  outcome: ImportOutcome | null;
  onClose: () => void;
}

const ImportErrorsModal = ({ outcome, onClose }: Props) => (
  <Modal className='fade show hf-crud-dialog' size='lg' isOpen={outcome !== null} toggle={onClose}>
    <div className='modal-header'>
      <H5 attrH5={{ className: 'modal-title' }}>Import problems</H5>
      <Button color='transparent' className='btn-close float-end' onClick={onClose} type='button' aria-label='Close' />
    </div>
    <ModalBody>
      <p>
        {outcome?.message}
        {outcome?.count ? ` — ${outcome.count} row(s) imported.` : ''}
        {' '}Fix these rows and import the file again.
      </p>
      <div className='table-responsive'>
        <Table className='table-border-horizontal hf-crud-table'>
          <thead>
            <tr>
              <th style={{ width: '12%' }}>Row</th>
              <th style={{ width: '22%' }}>Field</th>
              <th>Problem</th>
            </tr>
          </thead>
          <tbody>
            {outcome?.errors.map((e, i) => (
              <tr key={`${e.row}-${e.field ?? ''}-${i}`}>
                <td>{e.row || '—'}</td>
                <td>{e.field ?? '—'}</td>
                <td>{e.message}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </ModalBody>
  </Modal>
);

export default ImportErrorsModal;
