import React from 'react';
import { useMsal } from '@azure/msal-react';
import Button from '@mui/material/Button';
import { purgePersistedState } from '../../../redux/store';

export const SignOutButton: React.FC = () => {
  const { instance } = useMsal();

  const handleLogout = async () => {
    await purgePersistedState();
    instance.logoutPopup({
      postLogoutRedirectUri: '/ga-admin',
      mainWindowRedirectUri: '/ga-admin',
    });
  };

  return (
    <Button variant="contained" color="secondary" onClick={handleLogout}>
      Sign Out
    </Button>
  );
};
