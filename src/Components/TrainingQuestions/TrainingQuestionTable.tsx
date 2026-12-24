// The table body: the four agreed columns, all sorted by the API.

import { DropdownItem, Table } from 'reactstrap';
import { RowMenu } from '../Common/RowMenu';
import StatusBadge from '../Common/StatusBadge';
import {
  yesNo,
  type TrainingQuestion,
  type TrainingSort,
} from '../../Services/trainingQuestions.api';

interface Props {
  rows: TrainingQuestion[];
  loading: boolean;
  error: string | null;
  sortBy: TrainingSort;
  sortDir: 'asc' | 'desc';
  onSort: (column: TrainingSort) => void;
  onEdit: (row: TrainingQuestion) => void;
  onToggle: (row: TrainingQuestion) => void;
  onDelete: (row: TrainingQuestion) => void;
}

const COLUMNS: { header: string; width: string; sort: TrainingSort }[] = [
  { header: 'Question', width: '52%', sort: 'question' },
  { header: 'Correct answer', width: '16%', sort: 'correctAnswer' },
  { header: 'Sort order', width: '14%', sort: 'sortOrder' },
  { header: 'Status', width: '12%', sort: 'isActive' },
];

const TrainingQuestionTable = (p: Props) => {
  const span = COLUMNS.length + 1;
  const arrow = (c: TrainingSort) => (p.sortBy === c ? (p.sortDir === 'asc' ? ' ▲' : ' ▼') : '');

  return (
    // Tall enough that a short list never clips the row menu.
    <div className='table-responsive' style={{ minHeight: '300px' }}>
      <Table hover className='table-border-horizontal hf-crud-table'>
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th scope='col' key={c.sort} style={{ width: c.width }}>
                <button type='button' className='hf-sort-head' onClick={() => p.onSort(c.sort)}>
                  {c.header}{arrow(c.sort)}
                </button>
              </th>
            ))}
            <th scope='col' style={{ width: '72px' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {p.loading ? (
            <tr><td colSpan={span}>Loading…</td></tr>
          ) : p.error ? (
            <tr><td colSpan={span} className='hf-cell-error'>{p.error}</td></tr>
          ) : p.rows.length === 0 ? (
            <tr><td colSpan={span}>Nothing here yet.</td></tr>
          ) : (
            p.rows.map((r) => (
              <tr key={r.id}>
                <td className='hf-cell-oneline' title={r.question}>{r.question}</td>
                <td>{yesNo(r.correctAnswer)}</td>
                <td>{r.sortOrder}</td>
                <td>
                  <StatusBadge tone={r.isActive ? 'light-success' : 'light-secondary'}>
                    {r.isActive ? 'Active' : 'Inactive'}
                  </StatusBadge>
                </td>
                <td>
                  <RowMenu danger={{ label: 'Delete', onClick: () => p.onDelete(r) }}>
                    <DropdownItem onClick={() => p.onEdit(r)}>Edit</DropdownItem>
                    <DropdownItem onClick={() => p.onToggle(r)}>
                      {r.isActive ? 'Make inactive' : 'Make active'}
                    </DropdownItem>
                  </RowMenu>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default TrainingQuestionTable;
