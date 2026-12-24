import StatusBadge from '../Common/StatusBadge';
import type { BadgeTone } from '../Common/StatusBadge';
import type { ColumnDef } from '../Common/CrudPage';
import {
  REVIEW_STATES,
  type Review,
  type ReviewDirection,
  type ReviewState,
} from '../../Services/reviews.api';
import { ddMmYyyy } from '../../Services/date';
import HomePageCheckbox from './HomePageCheckbox';

const STATE_TONE: Record<ReviewState, BadgeTone> = {
  PENDING: 'light-secondary',
  SUBMITTED: 'light-info',
  PUBLISHED: 'light-success',
  FLAGGED: 'light-warning',
  HIDDEN: 'light-danger',
  EXPIRED: 'light-secondary',
};

const labelOf = (state: ReviewState) =>
  REVIEW_STATES.find((s) => s.value === state)?.label ?? state;

/** The columns both screens share. */
const sharedColumns = (direction: ReviewDirection): ColumnDef<Review>[] => [
  { header: 'Booking', cell: (r) => r.booking?.code ?? '—' },
  // Author first, subject second, so the row reads in the direction the
  // review was written.
  ...(direction === 'CUSTOMER_TO_INSTRUCTOR'
    ? [
        { header: 'Customer', cell: (r: Review) => r.customerName ?? '—' },
        { header: 'Trainer', cell: (r: Review) => r.instructorName ?? '—' },
      ]
    : [
        { header: 'Trainer', cell: (r: Review) => r.instructorName ?? '—' },
        { header: 'Customer', cell: (r: Review) => r.customerName ?? '—' },
      ]),
  {
    header: 'Rating',
    cell: (r) => (
      <StatusBadge
        tone={
          r.overallRating >= 4
            ? 'light-success'
            : r.overallRating >= 3
              ? 'light-warning'
              : 'light-danger'
        }>
        {`${r.overallRating} / 5`}
      </StatusBadge>
    ),
  },
  {
    header: 'Comment',
    cell: (r) => (
      <div>
        <div>{r.comment ? truncate(r.comment) : '—'}</div>
        {/* The complaint trail 6.10 asks about — reports open against it. */}
        {r.reports.length > 0 ? (
          <span className='f-light f-12'>
            {`${r.reports.length} report${r.reports.length === 1 ? '' : 's'}`}
          </span>
        ) : null}
      </div>
    ),
  },
  {
    header: 'State',
    cell: (r) => (
      <div>
        <StatusBadge tone={STATE_TONE[r.state]}>
          {labelOf(r.state)}
        </StatusBadge>
        {r.flagReason ? (
          <div className='f-light f-12'>{r.flagReason}</div>
        ) : null}
      </div>
    ),
  },
];

function truncate(value: string): string {
  return value.length > 70 ? `${value.slice(0, 70)}…` : value;
}

/** Shares of the table: nine columns, and the comment needs the most room. */
const WIDTH: Record<string, string> = {
  Date: '11%',
  Booking: '11%',
  Customer: '10%',
  Trainer: '10%',
  Service: '12%',
  Rating: '7%',
  Comment: '18%',
  State: '10%',
  'On home page': '8%',
};

/** Customer Reviews: the shared columns plus Date, Service and the checkbox. */
const customerColumns = (): ColumnDef<Review>[] => {
  const [booking, customer, trainer, ...rest] = sharedColumns(
    'CUSTOMER_TO_INSTRUCTOR',
  );
  return [
    { header: 'Date', cell: (r: Review) => <span className='text-nowrap'>{ddMmYyyy(r.createdAt)}</span> },
    booking,
    customer,
    trainer,
    { header: 'Service', cell: (r: Review) => r.serviceName ?? '—' },
    ...rest,
    {
      header: 'On home page',
      cell: (r: Review) => <HomePageCheckbox review={r} />,
    },
  ].map((c) => ({ ...c, width: WIDTH[c.header] }));
};

/** Trainer Reviews are internal, so they keep only the shared columns. */
export const columnsFor = (direction: ReviewDirection): ColumnDef<Review>[] =>
  direction === 'CUSTOMER_TO_INSTRUCTOR'
    ? customerColumns()
    : sharedColumns(direction);
