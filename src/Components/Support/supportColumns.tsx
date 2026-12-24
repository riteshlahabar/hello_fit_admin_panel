import StatusBadge from '../Common/StatusBadge';
import type { ColumnDef } from '../Common/CrudPage';
import {
  topicLabel,
  type SupportMessage,
  type SupportStatus,
} from '../../Services/support.api';

export const MessageStatus = ({ status }: { status: SupportStatus }) =>
  status === 'NEW' ? (
    <StatusBadge tone='light-warning'>New</StatusBadge>
  ) : (
    <StatusBadge tone='light-success'>Solved</StatusBadge>
  );

/** The booking, and whether it is known to be the sender's. */
export const BookingRef = ({ row }: { row: SupportMessage }) =>
  row.booking ? (
    <div>
      <div>{row.booking}</div>
      {row.bookingVerified ? null : (
        <span className='f-light f-12'>Typed, not checked</span>
      )}
    </div>
  ) : (
    <>—</>
  );

const short = (text: string) =>
  text.length > 70 ? `${text.slice(0, 70).trimEnd()}…` : text;

/** `dd-mm-yyyy HH:mm:ss` from the API, in two lines and to the minute. */
const DateCell = ({ stamp }: { stamp: string }) => (
  <div className='text-nowrap'>
    <div>{stamp.slice(0, 10)}</div>
    <span className='f-light f-12'>{stamp.slice(11, 16)}</span>
  </div>
);

export const supportColumns: ColumnDef<SupportMessage>[] = [
  { header: 'Date', width: '10%', cell: (r) => <DateCell stamp={r.createdAt} /> },
  { header: 'Name', width: '13%', cell: (r) => r.name },
  {
    header: 'Mobile/Email',
    width: '18%',
    cell: (r) => (
      <div>
        {r.mobile ? <div>{r.mobile}</div> : null}
        {r.email ? <div>{r.email}</div> : null}
      </div>
    ),
  },
  { header: 'Topic', width: '13%', cell: (r) => topicLabel(r.topic) },
  { header: 'Booking', width: '12%', cell: (r) => <BookingRef row={r} /> },
  { header: 'Message', width: '20%', cell: (r) => short(r.message) },
  { header: 'Status', width: '8%', cell: (r) => <MessageStatus status={r.status} /> },
];
