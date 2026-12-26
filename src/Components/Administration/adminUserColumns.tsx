// The Admin Users table's columns.

import { ddMmYyyyHhMmSs } from '../../Services/date';
import StatusBadge from '../Common/StatusBadge';
import type { BadgeTone } from '../Common/StatusBadge';
import type { ColumnDef } from '../Common/CrudPage';
import type { AdminUser, UserStatus } from '../../Services/admins.api';

const STATUS_TONE: Record<UserStatus, BadgeTone> = {
  ACTIVE: 'light-success',
  SUSPENDED: 'light-warning',
  DELETED: 'light-danger',
};

export const columns: ColumnDef<AdminUser>[] = [
  {
    header: 'Name',
    cell: (r) => (
      <div>
        <div>{r.name}</div>
        <span className='f-light f-12'>{r.email}</span>
      </div>
    ),
  },
  { header: 'Mobile', cell: (r) => r.mobile ?? '—' },
  {
    header: 'Role',
    cell: (r) =>
      r.role ? (
        <StatusBadge tone={r.role.isSystem ? 'light-primary' : 'light-info'}>
          {r.role.name}
        </StatusBadge>
      ) : (
        '—'
      ),
  },
  // Null means every branch — Super Admin and head-office staff.
  { header: 'Branch', cell: (r) => r.branch?.name ?? 'All branches' },
  {
    header: 'Status',
    cell: (r) => (
      <StatusBadge tone={STATUS_TONE[r.status]}>
        {r.status.charAt(0) + r.status.slice(1).toLowerCase()}
      </StatusBadge>
    ),
  },
  {
    header: 'Last login',
    cell: (r) =>
      r.lastLoginAt ? ddMmYyyyHhMmSs(r.lastLoginAt) : 'Never',
  },
];
