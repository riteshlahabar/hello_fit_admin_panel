// The admin's own bell: /admin/notifications/inbox, which needs
// `dashboard:view`. The API marks one row read at a time; it has no
// mark-all-read route.

import { api } from './api';

export interface AdminNotification {
  id: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

/** Rows in the dropdown. */
const SHOWN = 10;

const inbox = (query: string) =>
  api.get<AdminNotification[]>(`/admin/notifications/inbox?limit=${SHOWN}${query}`);

export const notificationsApi = {
  /**
   * Unread first, then the latest read ones up to ten: an unread row older
   * than the ten newest could otherwise never be opened, and the badge would
   * never clear. Null when the API refuses or cannot be reached.
   */
  bell: async (): Promise<{ rows: AdminNotification[]; unread: number } | null> => {
    const [unread, latest] = await Promise.all([inbox('&unreadOnly=true'), inbox('')]);
    if (!unread.ok || !latest.ok) return null;
    return {
      rows: [...unread.data, ...latest.data.filter((n) => n.readAt)].slice(0, SHOWN),
      unread: Number(unread.meta?.unread ?? 0),
    };
  },

  markRead: (id: string) => api.post(`/admin/notifications/inbox/${id}/read`),
};
