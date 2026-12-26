// Ported from Cuba 4.8.26 -- src/Layout/Header/RightHeader/Notificationbar.jsx.
//
// The markup and classes are Cuba's. Its static demo rows and hard-coded 4 are
// gone: the rows and the badge are this admin's own inbox on the API. A click
// on an unread row marks it read. There is no "Check all": no page lists them.

import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import SvgIcon from '../../../Components/Common/Component/SvgIcon';
import { Notification } from '../../../Constant';
import { ddMmYyyyHhMmSs } from '../../../Services/date';
import {
  notificationsApi,
  type AdminNotification,
} from '../../../Services/notifications.api';
import AuthContext from '../../../_helper/Auth';

const Notificationbar = () => {
  const { can } = useContext(AuthContext);
  const allowed = can('dashboard:view');
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLLIElement>(null);
  const [rows, setRows] = useState<AdminNotification[]>([]);
  const [unread, setUnread] = useState(0);

  const load = useCallback(() => {
    if (!allowed) return;
    void notificationsApi.bell().then((bell) => {
      if (!bell) return;
      setRows(bell.rows);
      setUnread(bell.unread);
    });
  }, [allowed]);

  useEffect(load, [load]);

  // On a phone a tap elsewhere hides the list. `open` has to follow, or the next
  // tap on the bell only closes what is already hidden.
  useEffect(() => {
    if (!open) return;
    const onLeave = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onLeave);
    return () => document.removeEventListener('pointerdown', onLeave);
  }, [open]);

  const read = async (row: AdminNotification) => {
    if (row.readAt) return;
    const result = await notificationsApi.markRead(row.id);
    if (result.ok) load();
  };

  return (
    // Cuba opens the list on hover, so that is when it is read again.
    <li className='onhover-dropdown' ref={rootRef} onMouseEnter={load}>
      <div className='notification-box' onClick={() => setOpen(!open)}>
        <SvgIcon iconId='notification' />
        {unread > 0 ? (
          <span className='badge rounded-pill badge-secondary'>
            {unread > 99 ? '99+' : unread}
          </span>
        ) : null}
      </div>
      <div
        className={`notification-dropdown onhover-show-div ${open ? 'active' : ''}`}>
        <h6 className='f-18 mb-0 dropdown-title'>{Notification}</h6>
        <ul className='hf-bell-list'>
          {rows.map((row) => (
            <li
              key={row.id}
              className={row.readAt ? 'border-4' : 'b-l-primary border-4'}>
              <button
                type='button'
                disabled={row.readAt !== null}
                title={row.readAt ? undefined : 'Mark as read'}
                onClick={() => void read(row)}>
                <strong>{row.title}</strong>
                <span>{row.body}</span>
                <time dateTime={row.createdAt}>{ddMmYyyyHhMmSs(row.createdAt)}</time>
              </button>
            </li>
          ))}
          {rows.length === 0 ? <li>No notifications</li> : null}
        </ul>
      </div>
    </li>
  );
};

export default Notificationbar;
