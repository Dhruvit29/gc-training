import { MSAL_KEY } from './constants';

export const getAccessToken = () => {
  const msalTokenKeys = window.sessionStorage.getItem(MSAL_KEY);
  const accessTokenKey = msalTokenKeys ? JSON.parse(msalTokenKeys) : [];
  const accessToken = window.sessionStorage.getItem(
    accessTokenKey.accessToken[0]
  );
  return accessToken ? JSON.parse(accessToken).secret : '';
};
