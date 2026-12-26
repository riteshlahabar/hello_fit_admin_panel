// Admin accounts (spec 5.8) — /admin/admin-users on the API.
//
// On Cuba's HoverableRows table and ModalTag dialog, the same shapes the
// masters screens use (../Common/CrudPage).
//
// Two things are deliberately not form fields. A **status change** and a
// **password reset** are their own API routes gated on `admins:approve`
// rather than `admins:edit`, because locking a colleague out or taking over
// their account is a different class of action from correcting their mobile
// number — so they are row actions with their own dialogs. `email` and
// `password` are create-only for the same reason: UpdateAdminUserDto omits
// both, so a PATCH of the profile form cannot silently change credentials.
//
// The API refuses the dangerous cases itself — deleting, suspending or
// demoting the last active super admin, and acting on your own account — and
// the refusal message says which rule it was. That message is surfaced as-is;
// this screen does not try to predict it.

import { Fragment, useCallback, useContext, useState } from 'react';
import { Input } from 'reactstrap';
import CrudPage from '../Common/CrudPage';
import type { FieldDef } from '../Common/CrudPage';
import {
  adminUsersApi,
  PASSWORD_HELP,
  type AdminUser,
} from '../../Services/admins.api';
import AuthContext from '../../_helper/Auth';
import { columns } from './adminUserColumns';
import OwnPasswordButton from './OwnPasswordButton';
import ResetPasswordModal from './ResetPasswordModal';
import StatusModal from './StatusModal';
import { useRoleOptions } from './useRoleOptions';
import { useBranchOptions } from '../Masters/useCityOptions';

const AdminUsers = () => {
  const { admin: me } = useContext(AuthContext);
  const isMe = (id: string) => id.toLowerCase() === me?.id.toLowerCase();
  const roles = useRoleOptions();
  const branches = useBranchOptions();
  const [roleId, setRoleId] = useState('');
  const [status, setStatus] = useState('');

  // `includeInactive` is CrudPage's name for the switch; the admin-user list
  // calls the flag `includeDeleted`, so the mapping happens here.
  const load = useCallback(
    (query: { q?: string; page?: number; includeInactive?: boolean }) =>
      adminUsersApi.list({
        q: query.q,
        page: query.page,
        includeDeleted: query.includeInactive,
        ...(roleId ? { roleId } : {}),
        ...(status ? { status } : {}),
      }),
    [roleId, status],
  );

  const fields: FieldDef<AdminUser>[] = [
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      required: true,
      createOnly: true,
    },
    { name: 'name', label: 'Full name', required: true },
    {
      name: 'mobile',
      label: 'Mobile',
      placeholder: '+91 98765 43210',
      clearable: true,
    },
    {
      name: 'password',
      label: 'Password',
      type: 'password',
      required: true,
      createOnly: true,
      help: PASSWORD_HELP,
    },
    {
      name: 'roleId',
      label: 'Role',
      type: 'select',
      // An account keeps showing the role it has, even one that cannot be given.
      options: (_form, row) =>
        roles.filter((r) => r.canGive || r.value === row?.roleId),
      required: true,
      help: roles.every((r) => r.canGive)
        ? undefined
        : 'Only roles whose permissions you have yourself are listed.',
      readValue: (r) => r.roleId,
    },
    {
      name: 'branchId',
      label: 'Branch',
      type: 'select',
      options: branches,
      clearable: true,
      readValue: (r) => r.branchId ?? '',
    },
  ];

  return (
    <CrudPage<AdminUser>
      title='Admin Users'
      singular='Admin'
      parent='Administration'
      columns={columns}
      fields={fields}
      load={load}
      create={adminUsersApi.create}
      update={adminUsersApi.update}
      remove={adminUsersApi.remove}
      deleteVerb='Remove'
      inactiveLabel='Show removed'
      rowActions={(row, refresh) => (
        <Fragment>
          <StatusModal admin={row} onDone={refresh} />
          {isMe(row.id) ? (
            <OwnPasswordButton />
          ) : (
            <ResetPasswordModal admin={row} />
          )}
        </Fragment>
      )}
      toolbar={
        <Fragment>
          <Input
            type='select'
            bsSize='sm'
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
            className='hf-filter-control'
            aria-label='Filter by role'>
            <option value=''>All roles</option>
            {roles.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </Input>
          <Input
            type='select'
            bsSize='sm'
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className='hf-filter-control'
            aria-label='Filter by status'>
            <option value=''>Any status</option>
            <option value='ACTIVE'>Active</option>
            <option value='SUSPENDED'>Suspended</option>
          </Input>
        </Fragment>
      }
    />
  );
};

export default AdminUsers;
