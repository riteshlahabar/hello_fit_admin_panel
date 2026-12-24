// What the Customer Reviews toolbar holds, and the query it becomes.

import type { ReviewListQuery } from '../../Services/reviews.api';

export interface CustomerTools {
  onHomePage: '' | 'true' | 'false';
  /** `sortBy:sortDir`, one of `SORTS`. */
  sort: string;
}

export const NO_TOOLS: CustomerTools = { onHomePage: '', sort: 'createdAt:desc' };

export const SORTS: { value: string; label: string }[] = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'rating:desc', label: 'Highest rating' },
  { value: 'rating:asc', label: 'Lowest rating' },
  { value: 'service:asc', label: 'Service A to Z' },
  { value: 'booking:asc', label: 'Booking' },
  { value: 'state:asc', label: 'State' },
];

export function toolsQuery(tools: CustomerTools): ReviewListQuery {
  const [sortBy, sortDir] = tools.sort.split(':');
  return {
    ...(tools.onHomePage ? { onHomePage: tools.onHomePage } : {}),
    sortBy: sortBy as ReviewListQuery['sortBy'],
    sortDir: sortDir as ReviewListQuery['sortDir'],
  };
}
