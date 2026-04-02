import { InteractionStatus } from '@azure/msal-browser';
import { useIsAuthenticated, useMsal } from '@azure/msal-react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { Outlet, useLocation } from 'react-router-dom';
import { SignInButton } from '../SignInSignOut/SignInButton';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Props are intentionally empty — all routing context is consumed via hooks.
 * Children are rendered through React Router's <Outlet />.
 */
type ProtectedRouteProps = Record<string, never>;

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

const AuthLoading: React.FC = () => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      gap: 2,
    }}
  >
    <CircularProgress />
    <Typography variant="body2" color="text.secondary">
      Signing in…
    </Typography>
  </Box>
);

const UnauthenticatedView: React.FC<{ redirectPath: string }> = ({
  redirectPath,
}) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      gap: 3,
    }}
  >
    <Typography variant="h6">Sign in to continue</Typography>
    <Typography variant="body2" color="text.secondary">
      You must be signed in to access{' '}
      <Box component="span" sx={{ fontFamily: 'monospace' }}>
        {redirectPath}
      </Box>
      .
    </Typography>
    <SignInButton />
  </Box>
);

// ---------------------------------------------------------------------------
// ProtectedRoute
// ---------------------------------------------------------------------------

/**
 * Wraps a group of routes that require Azure AD authentication.
 *
 * Rendering logic:
 *  1. MSAL interaction in progress (login popup open / redirect pending) →
 *     show a loading spinner so the user isn't bounced to a sign-in prompt
 *     mid-flow.
 *  2. Not authenticated → show an inline sign-in prompt that triggers
 *     `loginPopup`.  We do not redirect to a URL because the app has no
 *     dedicated `/login` page and uses popup-based auth.
 *  3. Authenticated → render the matched child route via `<Outlet />`.
 *
 * The intended destination path is passed to `UnauthenticatedView` for
 * display only (the popup flow returns the user to the same location).
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = () => {
  const { inProgress } = useMsal();
  const isAuthenticated = useIsAuthenticated();
  const location = useLocation();

  // MSAL is mid-flow (popup open or redirect in progress) — wait silently.
  if (inProgress !== InteractionStatus.None) {
    return <AuthLoading />;
  }

  if (!isAuthenticated) {
    return <UnauthenticatedView redirectPath={location.pathname} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
