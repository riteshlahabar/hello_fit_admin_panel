// The Password row action on one's own row in Admin Users.

import { Fragment, useState } from 'react';
import { Btn } from '../../AbstractElements';
import ChangePasswordModal from './ChangePasswordModal';

const OwnPasswordButton = () => {
  const [open, setOpen] = useState(false);

  return (
    <Fragment>
      <Btn attrBtn={{ color: 'light', size: 'sm', onClick: () => setOpen(true) }}>
        Password
      </Btn>
      {open ? <ChangePasswordModal onClose={() => setOpen(false)} /> : null}
    </Fragment>
  );
};

export default OwnPasswordButton;
