// Typed calls for Support Messages, matching
// hello_fit_backend/src/modules/support/admin-support.controller.ts.
// What a visitor or customer sent from the website's Contact page.

import { api } from './api';
import { ddMmYyyy } from './date';
import { listed, qs } from './masters.api';
import type { ListQuery } from './masters.api';
import type { ExportFormat } from './transfer.api';

export type SupportStatus = 'NEW' | 'SOLVED';

export type SupportTopic =
  | 'BOOKING'
  | 'PAYMENT'
  | 'REFUND'
  | 'TRAINER'
  | 'ACCOUNT'
  | 'TECHNICAL'
  | 'OTHER';

export interface SupportMessage {
  id: string;
  /** `SUP-000123`, the number the sender was given. */
  number: string;
  /** `dd-mm-yyyy HH:mm:ss`, India. Printed, never parsed. */
  createdAt: string;
  name: string;
  mobile: string | null;
  email: string | null;
  topic: SupportTopic;
  booking: string | null;
  /** False when the sender only typed the ID: nobody checked it is theirs. */
  bookingVerified: boolean;
  message: string;
  status: SupportStatus;
}

export interface SupportFilters {
  status: SupportStatus | '';
  topic: SupportTopic | '';
  /** `YYYY-MM-DD` as a date input holds it, or empty. */
  from: string;
  to: string;
}

export const NO_FILTERS: SupportFilters = { status: '', topic: '', from: '', to: '' };

export const SUPPORT_TOPICS: { value: SupportTopic; label: string }[] = [
  { value: 'BOOKING', label: 'Booking & scheduling' },
  { value: 'PAYMENT', label: 'Payment & billing' },
  { value: 'REFUND', label: 'Refund or cancellation' },
  { value: 'TRAINER', label: 'Trainer experience' },
  { value: 'ACCOUNT', label: 'Account & login' },
  { value: 'TECHNICAL', label: 'Technical issue' },
  { value: 'OTHER', label: 'Other' },
];

export const topicLabel = (topic: SupportTopic): string =>
  SUPPORT_TOPICS.find((t) => t.value === topic)?.label ?? topic;

/**
 * A date input's value as the API takes it. A year still being typed reads as
 * `0002-12-24`, so a day before 2000 is not a filter yet.
 */
const day = (value: string) => (value >= '2000-01-01' ? ddMmYyyy(value) : undefined);

/** The filters on screen, as query values. Used by the list and the export. */
export const supportQuery = (filters: SupportFilters) => ({
  status: filters.status,
  topic: filters.topic,
  from: day(filters.from),
  to: day(filters.to),
});

type Query = ListQuery & Partial<ReturnType<typeof supportQuery>>;

const BASE = '/admin/support/messages';

export const supportApi = {
  /** `support:view`. */
  list: async (query: Query = {}) =>
    listed<SupportMessage>(await api.get<SupportMessage[]>(`${BASE}${qs(query)}`)),

  /** `support:edit`. */
  setStatus: (id: string, status: SupportStatus) =>
    api.patch<SupportMessage>(`${BASE}/${id}/status`, { status }),

  /** `support:export`. */
  exportUrl: (format: ExportFormat, query: Query) =>
    `${BASE}/export${qs({ ...query, format } as Query)}`,
};
