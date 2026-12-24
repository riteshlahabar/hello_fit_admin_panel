// Customer Reviews' own toolbar controls: the home page filter, the sort and
// the export. Trainer Reviews does not render this.

import { Input } from 'reactstrap';
import ImportExport from '../Common/ImportExport';
import type { ExportFormat } from '../../Services/transfer.api';
import { SORTS, type CustomerTools } from './customerReviewTools.query';

interface Props {
  value: CustomerTools;
  onChange: (next: CustomerTools) => void;
  exportUrl: (format: ExportFormat) => string;
}

const CustomerReviewTools = ({ value, onChange, exportUrl }: Props) => (
  <>
    <Input
      type='select'
      bsSize='sm'
      value={value.onHomePage}
      onChange={(e) =>
        onChange({
          ...value,
          onHomePage: e.target.value as CustomerTools['onHomePage'],
        })
      }
      className='hf-filter-control'
      aria-label='Filter by home page'>
      <option value=''>Home page: any</option>
      <option value='true'>On home page</option>
      <option value='false'>Not on home page</option>
    </Input>
    <Input
      type='select'
      bsSize='sm'
      value={value.sort}
      onChange={(e) => onChange({ ...value, sort: e.target.value })}
      className='hf-filter-control'
      aria-label='Sort by'>
      {SORTS.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </Input>
    <ImportExport exportUrl={exportUrl} fileBase='customer-reviews' />
  </>
);

export default CustomerReviewTools;
