import React, { useEffect, ReactNode } from 'react';
import { useMsal } from '@azure/msal-react';
import { MSAL_KEY } from '../../api/config/constants';
import { purgePersistedState } from '../../redux/store';
// Define the events to listen for
const events = [
  'load',
  'mousemove',
  'mousedown',
  'click',
  'scroll',
  'keypress',
] as const;

interface AppLogoutProps {
  children: ReactNode;
  onLogout: () => void;
}

const AppLogout: React.FC<AppLogoutProps> = ({ children, onLogout }) => {
  const { instance } = useMsal();
  // Declare timer as a mutable reference
  let timer: ReturnType<typeof setTimeout> | undefined;

  // Effect hook to attach event listeners
  useEffect(() => {
    const handleActivity = () => {
      resetTimer();
      handleTimer();
    };

    // Attach event listeners
    events.forEach((event) => {
      window.addEventListener(event, handleActivity);
    });

    // Clean up event listeners on component unmount
    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, []);

  // Function to reset the inactivity timer
  const resetTimer = () => {
    if (timer) clearTimeout(timer);
  };

  const returnExpirationTime = () => {
    const msalTokenKeys = window.sessionStorage.getItem(MSAL_KEY);
    const accessTokenKey = msalTokenKeys ? JSON.parse(msalTokenKeys) : [];
    const accessToken = window.sessionStorage.getItem(
      accessTokenKey.accessToken[0]
    );
    const expiresOn = accessToken ? JSON.parse(accessToken).expiresOn : '';
    const expirationDate = new Date(expiresOn * 1000); // Convert to milliseconds and then to Date object
    return expirationDate;
  };

  // Function to set a new inactivity timeout
  const handleTimer = () => {
    const expirationtime = returnExpirationTime();
    const currentTime = new Date();

    if (currentTime.getTime() >= expirationtime.getTime()) {
      logoutAction();
    } else {
      console.log('Date equality not done');
    }
    resetTimer();
    const msalTokenKeys = window.sessionStorage.getItem(MSAL_KEY);
    timer = setTimeout(() => {
      if (msalTokenKeys) {
        logoutAction();
      }
    }, 900000); // 15 minutes of inactivity
  };

  // Function to clear all persisted state and logout the user
  const logoutAction = async () => {
    resetTimer(); // Ensure the timer is cleared before logging out
    await purgePersistedState();
    onLogout();
    instance.logoutPopup({
      postLogoutRedirectUri: '/ga-admin',
      mainWindowRedirectUri: '/ga-admin',
    });
  };

  return <>{children}</>;
};

export default AppLogout;
