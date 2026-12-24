// Reviews and complaints (PDF 6.10) — /admin/reviews on the API.
//
// On Cuba's HoverableRows table and ModalTag dialog (../Common/CrudPage).
//
// **One component, two screens** — client instruction, 10 Nov 2026. Customer
// Reviews and Instructor Reviews are the same table over a different
// `direction`, so they share this file rather than being copied: a second copy
// is where the moderation rules would start to drift apart.
//
// The two are genuinely different things, which is why they are two menus and
// not one table with a direction column:
//
//   - **Customer → Instructor** is public once published. Moderating it
//     changes what customers see.
//   - **Instructor → Customer** is **internal**. It carries a confidential
//     note that the customer must never read; it is shown here because this
//     route is admin-only, and must never be copied onto a customer-facing
//     response.
//
// 6.10 asks for: view reviews, view the associated provider and booking,
// moderate according to configured rules, and view complaints if that module
// exists. There is no complaints module, so what stands in is the **reports
// raised against a review**, shown as a count on the row and listed in the
// dialog.
//
// No Add, no Edit, no Delete — 6.10 gives the administrator moderation only.
//
// The state filter offers every state on Customer Reviews (client, 24-12-2026:
// a review must be found once published, to put it on the website home page).
// Trainer Reviews keeps **Pending and Submitted only** (client, 10 Nov 2026).
//
// The home page checkbox, the extra columns and filters and the export are
// Customer Reviews only; a trainer's review is never public.

import { Fragment, useCallback, useMemo, useRef, useState } from 'react';
import { Input } from 'reactstrap';
import CrudPage from '../Common/CrudPage';
import {
  REVIEW_STATES,
  REVIEW_STATE_FILTERS,
  reviewsApi,
  type Review,
  type ReviewDirection,
  type ReviewState,
} from '../../Services/reviews.api';
import CustomerReviewTools from './CustomerReviewTools';
import { NO_TOOLS, toolsQuery, type CustomerTools } from './customerReviewTools.query';
import ModerateReviewModal from './ModerateReviewModal';
import { columnsFor } from './reviewColumns';

const ReviewsPage = ({
  title,
  direction,
}: {
  title: string;
  direction: ReviewDirection;
}) => {
  const [state, setState] = useState('');
  const [rating, setRating] = useState('');
  const [tools, setTools] = useState<CustomerTools>(NO_TOOLS);
  const forCustomers = direction === 'CUSTOMER_TO_INSTRUCTOR';

  const filters = useMemo(
    () => ({
      ...(state ? { state: state as ReviewState } : {}),
      ...(rating ? { rating: Number(rating) } : {}),
      ...(forCustomers ? toolsQuery(tools) : {}),
    }),
    [state, rating, forCustomers, tools],
  );
  // What the last load searched for, so the export carries the same search.
  const searched = useRef<string | undefined>(undefined);

  const load = useCallback(
    (query: { q?: string; page?: number }) => {
      searched.current = query.q;
      return reviewsApi.list({
        q: query.q,
        page: query.page,
        direction,
        ...filters,
      });
    },
    [direction, filters],
  );

  return (
    <CrudPage<Review>
      title={title}
      singular='Review'
      parent='Reviews'
      columns={columnsFor(direction)}
      fields={[]}
      load={load}
      canCreate={false}
      hasActiveFlag={false}
      filterKey={forCustomers ? JSON.stringify(filters) : undefined}
      rowActions={(row, refresh) => (
        <ModerateReviewModal review={row} onDone={refresh} />
      )}
      toolbar={
        <Fragment>
          <Input
            type='select'
            bsSize='sm'
            value={state}
            onChange={(e) => setState(e.target.value)}
            className='hf-filter-control'
            aria-label='Filter by state'>
            <option value=''>Any state</option>
            {(forCustomers ? REVIEW_STATES : REVIEW_STATE_FILTERS).map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Input>
          <Input
            type='select'
            bsSize='sm'
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className='hf-filter-control'
            aria-label='Filter by rating'>
            <option value=''>Any rating</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {`${n} star${n === 1 ? '' : 's'}`}
              </option>
            ))}
          </Input>
          {forCustomers ? (
            <CustomerReviewTools
              value={tools}
              onChange={setTools}
              exportUrl={(format) =>
                reviewsApi.exportUrl(format, { q: searched.current, ...filters })
              }
            />
          ) : null}
        </Fragment>
      }
    />
  );
};

export default ReviewsPage;
