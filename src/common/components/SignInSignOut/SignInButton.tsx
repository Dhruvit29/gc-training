import React from 'react';
import { useMsal } from '@azure/msal-react';
import { loginRequest } from '../../../api/config/auth';
import Button from '@mui/material/Button';

export const SignInButton: React.FC = () => {
  const { instance } = useMsal();

  const handleLogin = () => {
    instance
      .loginPopup(loginRequest) 
      .catch((e) => {
        console.log(e);
      });
  };

  return (
    <Button variant="contained" color="primary" onClick={handleLogin}>
      Sign In
    </Button>
  );
};
