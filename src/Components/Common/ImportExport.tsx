// The list toolbar's Export (CSV / XLSX / XLS) and Import buttons. Generic:
// a screen hands in how to build its export URL (so the file carries the
// filters on screen) and where to post an import. First user: Mandatory
// Questions (10-12-2026); any list can adopt it.

import { useRef, useState } from 'react';
import { DropdownItem, DropdownMenu, DropdownToggle, UncontrolledDropdown } from 'reactstrap';
import { toast } from 'react-toastify';
import { Btn } from '../../AbstractElements';
import {
  EXPORT_FORMATS,
  IMPORT_ACCEPT,
  downloadExport,
  uploadImport,
  type ExportFormat,
  type ImportOutcome,
} from '../../Services/transfer.api';
import ImportErrorsModal from './ImportErrorsModal';

interface Props {
  /** API path for one format, the screen's filters included. */
  exportUrl: (format: ExportFormat) => string;
  /** API path the file is POSTed to. Omit for export-only lists. */
  importUrl?: string;
  /** Fallback download name when the API sends none -- e.g. `questions`. */
  fileBase: string;
  /** What the Export menu offers. All three unless a list says otherwise. */
  formats?: ExportFormat[];
  /** Called after an import wrote rows, to reload the table. */
  onImported?: () => void;
}

const ALLOWED = /\.(csv|xlsx|xls)$/i;

const ImportExport = ({
  exportUrl,
  importUrl,
  fileBase,
  formats = EXPORT_FORMATS,
  onImported,
}: Props) => {
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<ImportOutcome | null>(null);

  const exportAs = async (format: ExportFormat) => {
    setBusy(true);
    const error = await downloadExport(exportUrl(format), fileBase, format);
    setBusy(false);
    if (error) toast.error(error);
  };

  const importFile = async (file: File | undefined) => {
    if (picker.current) picker.current.value = '';
    if (!file || !importUrl) return;
    if (!ALLOWED.test(file.name)) {
      toast.error('Choose a .csv, .xlsx or .xls file');
      return;
    }
    setBusy(true);
    const outcome = await uploadImport(importUrl, file);
    setBusy(false);
    if (outcome.errors.length) setFailed(outcome);
    else if (outcome.ok) toast.success(
      outcome.count === undefined ? outcome.message : `${outcome.count} row(s) imported`,
    );
    else toast.error(outcome.message);
    if (outcome.ok || (outcome.count ?? 0) > 0) onImported?.();
  };

  return (
    <>
      <UncontrolledDropdown>
        <DropdownToggle color='light' size='sm' caret disabled={busy}>
          Export
        </DropdownToggle>
        <DropdownMenu end>
          {formats.map((f) => (
            <DropdownItem key={f} onClick={() => void exportAs(f)}>
              {f.toUpperCase()}
            </DropdownItem>
          ))}
        </DropdownMenu>
      </UncontrolledDropdown>
      {importUrl ? (
        <>
          <input ref={picker} type='file' accept={IMPORT_ACCEPT} hidden
            onChange={(e) => void importFile(e.target.files?.[0])} />
          <Btn attrBtn={{ color: 'light', size: 'sm', disabled: busy, onClick: () => picker.current?.click() }}>
            {busy ? 'Working…' : 'Import'}
          </Btn>
        </>
      ) : null}
      <ImportErrorsModal outcome={failed} onClose={() => setFailed(null)} />
    </>
  );
};

export default ImportExport;
