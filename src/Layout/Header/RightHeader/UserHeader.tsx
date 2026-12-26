// Ported from Cuba 4.8.26 -- src/Layout/Header/RightHeader/UserHeader.jsx.
//
// The markup is Cuba's. What is deliberately NOT ported is Cuba's auth: the
// original reads `localStorage.authenticated` and `localStorage.auth0_profile`,
// both written by Cuba's fake backend (src/Services/fack.backend.js) and its
// Auth0 demo. This panel talks to the real NestJS API, so the identity shown
// here and the logout behaviour come from AuthContext instead.
//
// Cuba's three demo menu entries (Account -> /app/users/userProfile,
// Inbox -> /app/email-app, Taskboard -> /app/todo-app) point at template pages
// that do not exist in this panel, so the dropdown holds only
// Change my password (client, 26-12-2026) and Log out.
// Account went on 24-12-2026: with no profile page it opened the Dashboard.
//
// On a phone the picture is a button that opens the menu (26-12-2026); wider
// screens keep Cuba's hover. See useProfileMenu.ts.

import { useContext, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, LogIn } from 'react-feather';
import defaultProfile from '../../../assets/images/dashboard/profile.png';
import { LI, UL, Image, P } from '../../../AbstractElements';
import AuthContext from '../../../_helper/Auth';
import { Admin, ChangeMyPassword, LogOut } from '../../../Constant';
import { PUBLIC_URL } from '../../../Config/base';
import ChangePasswordModal from '../../../Components/Administration/ChangePasswordModal';
import { useProfileMenu } from './useProfileMenu';

// Enter and Space on an element that is not a native button.
const onPress = (action: () => void) => (event: KeyboardEvent) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  if (!event.repeat) action();
};

const UserHeader = () => {
  const navigate = useNavigate();
  const { admin, logout } = useContext(AuthContext);
  const [changing, setChanging] = useState(false);
  const { isPhone, isOpen, rootRef, triggerRef, toggle, close } =
    useProfileMenu();

  const name = admin?.name || Admin;
  const role = admin?.roleName || Admin;

  const onLogout = async () => {
    await logout();
    navigate(`${PUBLIC_URL}/login`);
  };

  const phoneButton = (action: () => void) =>
    isPhone
      ? { role: 'button', tabIndex: 0, onKeyDown: onPress(action) }
      : undefined;

  const entry = (action: () => void) => {
    const choose = () => {
      close();
      action();
    };
    return { onClick: choose, ...phoneButton(choose) };
  };

  return (
    <li className='profile-nav onhover-dropdown pe-0 py-0' ref={rootRef}>
      <div
        className='media profile-media'
        ref={triggerRef}
        onClick={isPhone ? toggle : undefined}
        aria-label={isPhone ? 'Profile menu' : undefined}
        aria-expanded={isPhone ? isOpen : undefined}
        {...phoneButton(toggle)}>
        <Image
          attrImage={{
            className: 'b-r-10 m-0',
            src: defaultProfile,
            alt: '',
          }}
        />
        <div className='media-body'>
          <span>{name}</span>
          <P attrPara={{ className: 'mb-0 font-roboto' }}>
            {role} <i className='middle fa fa-angle-down'></i>
          </P>
        </div>
      </div>
      <UL
        attrUL={{
          className: `simple-list profile-dropdown onhover-show-div ${isOpen ? 'active' : ''}`,
        }}>
        <LI attrLI={entry(() => setChanging(true))}>
          <Lock />
          <span>{ChangeMyPassword}</span>
        </LI>
        <LI attrLI={entry(() => void onLogout())}>
          <LogIn />
          <span>{LogOut}</span>
        </LI>
      </UL>
      {changing ? (
        <ChangePasswordModal onClose={() => setChanging(false)} />
      ) : null}
    </li>
  );
};

export default UserHeader;
