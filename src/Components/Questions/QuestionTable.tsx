// The table body. Cuba's HoverableRows markup with `.hf-crud-table`, the
// shared dots menu and badges -- the same look as every CrudPage screen.

import { DropdownItem, Table } from 'reactstrap';
import { RowMenu } from '../Common/RowMenu';
import StatusBadge from '../Common/StatusBadge';
import {
  ANSWER_LABEL,
  STAGE_LABEL,
  type Question,
  type QuestionSort,
} from '../../Services/questions.api';

interface Props {
  rows: Question[];
  loading: boolean;
  error: string | null;
  sortBy: QuestionSort;
  sortDir: 'asc' | 'desc';
  onSort: (column: QuestionSort) => void;
  /** `null` while sorted on anything but the order -- the moves are hidden. */
  ends: { first: Set<string>; last: Set<string> } | null;
  onEdit: (row: Question) => void;
  onDelete: (row: Question) => void;
  onMove: (row: Question, delta: -1 | 1) => void;
}

const COLUMNS: { header: string; width?: string; sort?: QuestionSort }[] = [
  { header: '#', width: '6%', sort: 'sortOrder' },
  { header: 'Question', width: '28%', sort: 'question' },
  { header: 'Stage', width: '10%' },
  { header: 'Answer type', width: '11%' },
  { header: 'Options', width: '14%' },
  { header: 'Restricts trainers', width: '10%' },
  { header: 'Active', width: '7%' },
  { header: 'Updated', width: '14%' },
];

/** `dd-mm-yyyy HH:mm:ss` from the API, shown to the minute. */
const toMinute = (stamp: string) => (stamp ? stamp.slice(0, 16) : '—');

const QuestionTable = (p: Props) => {
  const span = COLUMNS.length + 1;
  const arrow = (c: QuestionSort) => (p.sortBy === c ? (p.sortDir === 'asc' ? ' ▲' : ' ▼') : '');

  return (
    <div className='table-responsive'>
      <Table hover className='table-border-horizontal hf-crud-table'>
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th scope='col' key={c.header} style={{ width: c.width }}>
                {c.sort ? (
                  <button type='button' className='hf-sort-head' onClick={() => p.onSort(c.sort!)}>
                    {c.header}{arrow(c.sort)}
                  </button>
                ) : c.header}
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
                <td>{r.sortOrder}</td>
                <td className='hf-cell-oneline' title={r.question}>{r.question}</td>
                <td>{STAGE_LABEL[r.stage]}</td>
                <td>{ANSWER_LABEL[r.answerType]}</td>
                <td className='hf-cell-oneline' title={r.options.join(', ')}>
                  {r.options.length ? r.options.join(', ') : '—'}
                </td>
                <td>
                  {r.restrictsTrainers ? <StatusBadge tone='light-warning'>Tier 3/4 only</StatusBadge> : '—'}
                </td>
                <td>
                  <StatusBadge tone={r.isActive ? 'light-success' : 'light-secondary'}>
                    {r.isActive ? 'Active' : 'Inactive'}
                  </StatusBadge>
                </td>
                <td>{toMinute(r.updatedAt)}</td>
                <td>
                  <RowMenu danger={{ label: 'Delete', onClick: () => p.onDelete(r) }}>
                    <DropdownItem onClick={() => p.onEdit(r)}>Edit</DropdownItem>
                    {p.ends ? (
                      <>
                        <DropdownItem disabled={p.ends.first.has(r.id)} onClick={() => p.onMove(r, -1)}>
                          Move up
                        </DropdownItem>
                        <DropdownItem disabled={p.ends.last.has(r.id)} onClick={() => p.onMove(r, 1)}>
                          Move down
                        </DropdownItem>
                      </>
                    ) : null}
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

export default QuestionTable;
