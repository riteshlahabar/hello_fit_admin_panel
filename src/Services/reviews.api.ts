// Typed calls for the admin review routes (PDF 6.10), matching
// hello_fit_backend/src/modules/review/review.controller.ts.
//
// **Both directions, as two separate screens** — client instruction,
// 10 Nov 2026. A customer's review of a provider is public once published; a
// provider's review of a customer is **internal**, carries a
// `confidentialNote`, and the customer never sees it. Two audiences and two
// moderation rules, so they are two menus rather than one table with a
// direction column — a note that applies to half the rows is a footgun.
//
// These admin routes are the only place the confidential note is served:
// `@AllowAudience('admin')` plus `reviews:view`. It must never be copied onto
// a customer-facing response.
//
// 6.10 also mentions "view support inquiries or complaints **if the
// corresponding module is enabled**". There is no such module, so the screen
// shows reviews and the reports raised against them, which is the complaint
// trail that does exist.

import { api } from './api';
import { listed, qs } from './masters.api';
import type { ListQuery } from './masters.api';
import type { ExportFormat } from './transfer.api';

export type ReviewState =
  | 'PENDING'
  | 'SUBMITTED'
  | 'PUBLISHED'
  | 'FLAGGED'
  | 'HIDDEN'
  | 'EXPIRED';

export interface ReviewReport {
  id: string;
  reason: string;
}

export type ReviewDirection = 'CUSTOMER_TO_INSTRUCTOR' | 'INSTRUCTOR_TO_CUSTOMER';

export interface Review {
  direction: ReviewDirection;
  /** Instructor-to-customer only. Admin eyes only. */
  confidentialNote: string | null;
  id: string;
  overallRating: number;
  comment: string | null;
  tags: string[];
  state: ReviewState;
  flagReason: string | null;
  hiddenReason: string | null;
  reply: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  serviceName: string | null;
  /** Shown in the website home page's reviews. Customer reviews only. */
  onHomePage: boolean;
  /** Why the checkbox cannot be used, or null when it can. */
  homeBlockedReason: string | null;
  booking: { id: string; code: string } | null;
  session: { id: string; sessionDate: string } | null;
  reports: ReviewReport[];
  /** Resolved server-side — author and subject are polymorphic ids. */
  customerName: string | null;
  instructorName: string | null;
}

export interface ReviewListQuery extends ListQuery {
  state?: ReviewState | '';
  rating?: number;
  direction?: ReviewDirection;
  /** Text, not a boolean: `qs` drops a false. */
  onHomePage?: 'true' | 'false';
  sortBy?: 'createdAt' | 'rating' | 'state' | 'service' | 'booking';
  sortDir?: 'asc' | 'desc';
}

export type HomePageState = Pick<
  Review,
  'onHomePage' | 'homeBlockedReason' | 'updatedAt'
>;

export const reviewsApi = {
  list: async (query: ReviewListQuery = {}) =>
    listed<Review>(await api.get<Review[]>(`/admin/reviews${qs(query)}`)),

  /** `reviews:approve`. Publishes if the blind rule allows. */
  approve: (id: string, reason: string) =>
    api.post<Review>(`/admin/reviews/${id}/approve`, { reason }),

  /** `reviews:edit`. Removes it from customer-facing platforms. */
  hide: (id: string, reason: string) =>
    api.post<Review>(`/admin/reviews/${id}/hide`, { reason }),

  /**
   * `reviews:approve`. `updatedAt` is the row as loaded: a review the customer
   * has edited since is refused.
   */
  setOnHomePage: (id: string, onHomePage: boolean, updatedAt: string) =>
    api.patch<HomePageState>(`/admin/reviews/${id}/home-page`, {
      onHomePage,
      updatedAt,
    }),

  /** `reviews:export`. Customer reviews only, whatever the query says. */
  exportUrl: (format: ExportFormat, query: ReviewListQuery) =>
    `/admin/reviews/export${qs({ ...query, format })}`,
};

/**
 * The state filter on **Trainer Reviews** offers Pending and Submitted only —
 * client instruction, 10 Nov 2026. Customer Reviews offers every state
 * (`REVIEW_STATES`) since 24-12-2026. The enum still has PUBLISHED, FLAGGED, HIDDEN and EXPIRED and
 * rows in those states still appear in the table; they are simply not
 * filterable, because what an operator is looking for here is the queue of
 * reviews not yet dealt with.
 */
export const REVIEW_STATE_FILTERS: { value: ReviewState; label: string }[] = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'SUBMITTED', label: 'Submitted' },
];

/** Every state: the badge on a row, and the Customer Reviews filter. */
export const REVIEW_STATES: { value: ReviewState; label: string }[] = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'FLAGGED', label: 'Flagged' },
  { value: 'HIDDEN', label: 'Hidden' },
  { value: 'EXPIRED', label: 'Expired' },
];
