// Support Messages (PDF 3.11, US-C16; client, 24-12-2026): what was sent from
// the website's Contact page. /admin/support/messages.
//
// No Add, Edit or Delete: the sender writes the message and an admin marks it
// solved. Answering is by phone or email, outside the panel.

import { useCallback, useMemo, useRef, useState } from 'react';
import CrudPage from '../Common/CrudPage';
import {
  NO_FILTERS,
  supportApi,
  supportQuery,
  type SupportMessage,
} from '../../Services/support.api';
import SolveButton from './SolveButton';
import SupportMessageView from './SupportMessageView';
import SupportToolbar from './SupportToolbar';
import { supportColumns } from './supportColumns';

const SupportMessages = () => {
  const [filters, setFilters] = useState(NO_FILTERS);
  // Compared by value: half a typed date changes the input, not the list.
  const key = JSON.stringify(supportQuery(filters));
  const query = useMemo(
    () => JSON.parse(key) as ReturnType<typeof supportQuery>,
    [key],
  );
  // What the last load searched for, so the export carries the same search.
  const searched = useRef<string | undefined>(undefined);

  const load = useCallback(
    ({ q, page }: { q?: string; page?: number }) => {
      searched.current = q;
      return supportApi.list({ q, page, ...query });
    },
    [query],
  );

  return (
    <CrudPage<SupportMessage>
      title='Support Messages'
      singular='Message'
      parent='Management'
      columns={supportColumns}
      fields={[]}
      load={load}
      canCreate={false}
      hasActiveFlag={false}
      rowView={(row) => <SupportMessageView row={row} />}
      rowActions={(row, refresh) => <SolveButton row={row} onDone={refresh} />}
      toolbar={
        <SupportToolbar
          value={filters}
          onChange={setFilters}
          exportUrl={(format) =>
            supportApi.exportUrl(format, { q: searched.current, ...query })
          }
        />
      }
    />
  );
};

export default SupportMessages;
