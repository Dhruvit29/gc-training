import { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useIsAuthenticated } from '@azure/msal-react';
import { useDispatch, useSelector } from 'react-redux';
import AppRoutes from '../router/AppRoutes';
import AppLogout from '../features/AppLogout/AppLogout';
import DialogBox from '../common/components/DialogBox/DialogBox';
import { setSettings, setCalendarYears } from '../redux/appSettingsSlice';
import { getAppSettings, getCalendarYears } from '../api/settings/appSettingsApi';
import GcThemeProvider from './GcThemeProvider';
import './App.css';

// ---------------------------------------------------------------------------
// SettingsLoader
//
// Fetches app settings and calendar years from the backend once after the
// user authenticates. Always fetches fresh data to avoid stale persisted state.
// ---------------------------------------------------------------------------

const SettingsLoader: React.FC = () => {
  const dispatch = useDispatch();
  const isAuthenticated = useIsAuthenticated();

  useEffect(() => {
    if (!isAuthenticated) return;

    getAppSettings()
      .then((data) => dispatch(setSettings(data)))
      .catch((err: Error) =>
        console.error('App: failed to load app settings:', err.message)
      );

    getCalendarYears()
      .then((data) => dispatch(setCalendarYears(data)))
      .catch((err: Error) =>
        console.error('App: failed to load calendar years:', err.message)
      );
  }, [isAuthenticated, dispatch]);

  return null;
};

// ---------------------------------------------------------------------------
// App
//
// Root component. Responsibilities:
//  - Injects the MUI theme.
//  - Monitors session validity via AppLogout (inactivity / token expiry).
//  - Owns the single BrowserRouter instance for the whole application.
//  - Delegates all routing to AppRoutes.
// ---------------------------------------------------------------------------

const App: React.FC = () => {
  const [isTokenValid, setIsTokenValid] = useState(true);

  const handleLogout = () => setIsTokenValid(false);
  const handleDialogClose = () => window.location.reload();

  return (
    <>
      {/* Settings are fetched independently of router/layout state */}
      <SettingsLoader />

      {isTokenValid ? (
        <GcThemeProvider>
          <AppLogout onLogout={handleLogout}>
            <BrowserRouter basename="/ga-admin">
              <AppRoutes />
            </BrowserRouter>
          </AppLogout>
        </GcThemeProvider>
      ) : (
        <DialogBox
          title="Session Expired"
          message="Your session has ended due to inactivity. Please log in again to continue."
          onClose={handleDialogClose}
        />
      )}
    </>
  );
};

export default App;
