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

import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, LogIn } from 'react-feather';
import defaultProfile from '../../../assets/images/dashboard/profile.png';
import { LI, UL, Image, P } from '../../../AbstractElements';
import AuthContext from '../../../_helper/Auth';
import { Admin, ChangeMyPassword, LogOut } from '../../../Constant';
import { PUBLIC_URL } from '../../../Config/base';
import ChangePasswordModal from '../../../Components/Administration/ChangePasswordModal';

const UserHeader = () => {
  const navigate = useNavigate();
  const { admin, logout } = useContext(AuthContext);
  const [changing, setChanging] = useState(false);

  const name = admin?.name || Admin;
  const role = admin?.roleName || Admin;

  const onLogout = async () => {
    await logout();
    navigate(`${PUBLIC_URL}/login`);
  };

  return (
    <li className='profile-nav onhover-dropdown pe-0 py-0'>
      <div className='media profile-media'>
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
      <UL attrUL={{ className: 'simple-list profile-dropdown onhover-show-div' }}>
        <LI attrLI={{ onClick: () => setChanging(true) }}>
          <Lock />
          <span>{ChangeMyPassword}</span>
        </LI>
        <LI attrLI={{ onClick: onLogout }}>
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
