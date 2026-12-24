import { Input, Label } from 'reactstrap';
import ImportExport from '../Common/ImportExport';
import type { ExportFormat } from '../../Services/transfer.api';
import {
  SUPPORT_TOPICS,
  type SupportFilters,
} from '../../Services/support.api';

interface Props {
  value: SupportFilters;
  onChange: (next: SupportFilters) => void;
  exportUrl: (format: ExportFormat) => string;
}

const FORMATS: ExportFormat[] = ['csv', 'xlsx'];

/** Status, Topic, the two dates and the export. */
const SupportToolbar = ({ value, onChange, exportUrl }: Props) => {
  const set = (part: Partial<SupportFilters>) => onChange({ ...value, ...part });

  return (
    <>
      <Input
        type='select'
        bsSize='sm'
        className='hf-filter-control'
        aria-label='Filter by status'
        value={value.status}
        onChange={(e) => set({ status: e.target.value as SupportFilters['status'] })}>
        <option value=''>Any status</option>
        <option value='NEW'>New</option>
        <option value='SOLVED'>Solved</option>
      </Input>
      <Input
        type='select'
        bsSize='sm'
        className='hf-filter-control'
        aria-label='Filter by topic'
        value={value.topic}
        onChange={(e) => set({ topic: e.target.value as SupportFilters['topic'] })}>
        <option value=''>Any topic</option>
        {SUPPORT_TOPICS.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </Input>
      {(['from', 'to'] as const).map((end) => (
        <div className='d-flex align-items-center gap-1' key={end}>
          <Label className='mb-0 f-12' for={`support-${end}`}>
            {end === 'from' ? 'From' : 'To'}
          </Label>
          <Input
            type='date'
            bsSize='sm'
            className='hf-filter-control'
            id={`support-${end}`}
            value={value[end]}
            onChange={(e) => set({ [end]: e.target.value })}
          />
        </div>
      ))}
      <ImportExport
        exportUrl={exportUrl}
        fileBase='support-messages'
        formats={FORMATS}
      />
    </>
  );
};

export default SupportToolbar;
