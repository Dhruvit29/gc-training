import { Suspense, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { useIsAuthenticated, useMsal } from '@azure/msal-react';
import {
  Alert,
  AppBar,
  Box,
  Drawer,
  IconButton,
  Snackbar,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import MenuIcon from '@mui/icons-material/Menu';
import { useDispatch, useSelector } from 'react-redux';
import { selectCalendarYears, selectSettingByName } from '../../../redux/appSettingsSlice';
import { Roles } from '../../../api/config/auth';
import { fetchRegions } from '../../../api/location/locationsApi';
import { recordLoginActivity } from '../../../api/settings/usersSettingsApi';
import { setFeatureAccess, setRegions, setUserProfile } from '../../../redux/userSlice';
import { PageLoader } from '../../../router/AppRoutes';
import theme from '../../../app/theme';
import AccountMenu from '../AccountMenu';
import Footer from '../Footer/footer';
import GcBreadcrumbs from '../GcBreadcrumbs';
import NavBarListItem, { FeatureAccess } from '../NavBar/NavBarListItem';
import { SignInButton } from '../SignInSignOut/SignInButton';

// ---------------------------------------------------------------------------
// Layout constants
// ---------------------------------------------------------------------------

/** Expanded drawer width. */
const DRAWER_WIDTH = 240;

/** Collapsed drawer width — icons only. */
const COLLAPSED_WIDTH = 64;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

const EMPTY_FEATURE_ACCESS: FeatureAccess = { actions: [], resources: [] };

// ---------------------------------------------------------------------------
// DrawerHeader — spacer that aligns the close chevron with the AppBar height
// ---------------------------------------------------------------------------

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
  justifyContent: 'space-between',
}));

// ---------------------------------------------------------------------------
// AppShell
// ---------------------------------------------------------------------------

/**
 * Top-level layout shell for authenticated pages.
 *
 * Responsibilities:
 *  - Fetches the user profile (roles, feature access, regions) on mount and
 *    dispatches results to Redux.
 *  - Renders the fixed AppBar and the responsive Drawer (permanent on desktop,
 *    temporary on mobile).
 *  - Renders the active page via <Outlet /> inside a <Suspense> boundary so
 *    that only the content area shows a loader during lazy-page transitions —
 *    the AppBar and Drawer stay mounted.
 */
const AppShell: React.FC = () => {
  const { accounts } = useMsal();
  const dispatch = useDispatch();
  const isAuthenticated = useIsAuthenticated();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const currentYearSetting = useSelector(selectSettingByName('current-year'));
  const calendarYears = useSelector(selectCalendarYears);
  const currentYearLabel = calendarYears.find(
    (y) => y.yearId === Number(currentYearSetting?.settingsValue)
  )?.calendarYear;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [roles, setRoles] = useState<string[]>([]);
  const [userFeatureAccess, setUserFeatureAccess] =
    useState<FeatureAccess>(EMPTY_FEATURE_ACCESS);
  const [openSnackbar, setOpenSnackbar] = useState(false);

  // Fetch user profile once per session (guard: roles.length === 0).
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (roles.length > 0) return;

      try {
        const data = await Roles();
        if (data === null) return;

        dispatch(setUserProfile(data));

        if (data?.roles?.length > 0) {
          const regions = await fetchRegions();
          dispatch(setRegions(regions));
          setRoles(data.roles);
          dispatch(setFeatureAccess(data.featureAccess));
          setUserFeatureAccess(data.featureAccess ?? EMPTY_FEATURE_ACCESS);
          recordLoginActivity(); // fire-and-forget, once per session
        } else {
          // Authenticated but no roles assigned — warn the user.
          setOpenSnackbar(true);
        }
      } catch (error) {
        console.error('AppShell: failed to load user profile:', error);
        setOpenSnackbar(true);
      }
    };

    fetchUserProfile();
  }, [accounts]); // re-run when the MSAL account changes (e.g. after login)

  const handleToggleDrawer = () => setDrawerOpen((prev) => !prev);
  const handleDrawerClose = () => setDrawerOpen(false);
  const handleToggleNav = () => setNavCollapsed((prev) => !prev);

  // Collapse only applies on desktop; mobile drawer is always full-width.
  const drawerWidth = !isMobile && navCollapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

  const location = useLocation();

  // Auto-close temporary mobile drawer when the route changes.
  useEffect(() => {
    if (isMobile && drawerOpen) setDrawerOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>

      {/* ------------------------------------------------------------------ */}
      {/* No-role warning                                                      */}
      {/* ------------------------------------------------------------------ */}
      <Snackbar
        open={openSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        autoHideDuration={8000}
        onClose={() => setOpenSnackbar(false)}
      >
        <Alert
          onClose={() => setOpenSnackbar(false)}
          severity="warning"
          sx={{ width: '100%', whiteSpace: 'pre-line' }}
        >
          User role not defined. Please contact IT team.
        </Alert>
      </Snackbar>

      {/* ------------------------------------------------------------------ */}
      {/* AppBar                                                               */}
      {/* ------------------------------------------------------------------ */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (t) => t.zIndex.drawer + 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
          transition: (t) =>
            t.transitions.create(['width', 'margin'], {
              easing: t.transitions.easing.sharp,
              duration: t.transitions.duration.leavingScreen,
            }),
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 56, sm: 64 } }}>
          {isMobile && isAuthenticated && (
            <IconButton
              size="small"
              edge="start"
              color="inherit"
              aria-label="open navigation menu"
              sx={{ mr: 1 }}
              onClick={handleToggleDrawer}
            >
              <MenuIcon />
            </IconButton>
          )}

          <img
            src={require('../../../content/AGL.png')}
            alt="GC Logo"
            style={{ height: isMobile ? 36 : 56, marginRight: isMobile ? 6 : 12 }}
          />

          <Typography
            variant="h4"
            noWrap
            sx={{
              letterSpacing: '1px',
              fontStretch: 'extra-condensed',
              color: 'nav.background',
              fontWeight: 700,
              fontSize: { xs: '1rem', sm: '1.5rem' },
              lineHeight: 1.2,
            }}
          >
            My ગુજરાતી Class
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', ml: 'auto' }}>
            {currentYearLabel && (
              <Box
                component="span"
                sx={{
                  mr: { xs: 0.5, sm: 1.5 },
                  px: { xs: 0.75, sm: 1.5 },
                  py: 0.25,
                  borderRadius: 1,
                  backgroundColor: 'rgba(5, 57, 118, 0.08)',
                  color: 'nav.background',
                  fontSize: { xs: '0.65rem', sm: '0.8rem' },
                  fontWeight: 600,
                  letterSpacing: '0.03em',
                  whiteSpace: 'nowrap',
                }}
              >
                {currentYearLabel}
              </Box>
            )}
            {isAuthenticated ? (
              <AccountMenu
                userName={accounts[0]?.name}
                mail={accounts[0]?.username}
              />
            ) : (
              <SignInButton />
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* ------------------------------------------------------------------ */}
      {/* Navigation Drawer                                                    */}
      {/* ------------------------------------------------------------------ */}
      <Drawer
        hidden={!isAuthenticated}
        variant={isMobile ? 'temporary' : 'permanent'}
        anchor="left"
        open={drawerOpen}
        onClose={handleDrawerClose}
        sx={{
          width: `${drawerWidth}px`,
          transition: 'width 0.2s ease',
          '& .MuiPaper-root': {
            backgroundColor: theme.palette.nav.background,
            boxShadow: '2px 5px 8px grey',
            color: theme.palette.nav.text,
            width: `${drawerWidth}px`,
            display: 'flex',
            flexDirection: 'column',
            overflowX: 'hidden',
            transition: 'width 0.2s ease',
          },
        }}
      >
        <Toolbar />

        <Box sx={{ flexGrow: 1 }}>
          {/* Close button — mobile only */}
          <DrawerHeader sx={{ display: { xs: 'flex', sm: 'none' } }}>
            <IconButton
              onClick={handleDrawerClose}
              aria-label="close navigation menu"
              sx={{ color: theme.palette.nav.text }}
            >
              {theme.direction === 'ltr' ? <ChevronLeftIcon /> : <ChevronRightIcon />}
            </IconButton>
          </DrawerHeader>

          {/* Collapse/expand toggle — desktop only */}
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, justifyContent: navCollapsed ? 'center' : 'flex-end', px: 0.5, pb: 0.5 }}>
            <IconButton
              size="small"
              onClick={handleToggleNav}
              aria-label={navCollapsed ? 'expand navigation' : 'collapse navigation'}
              sx={{ color: theme.palette.nav.text }}
            >
              {navCollapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            </IconButton>
          </Box>

          <NavBarListItem
            roles={roles}
            featureAccess={userFeatureAccess}
            onClose={isMobile ? handleDrawerClose : undefined}
            collapsed={!isMobile && navCollapsed}
          />
        </Box>

        {/* Branding logo at the bottom — hide when collapsed */}
        {!navCollapsed && (
          <Box sx={{ p: 1, display: 'flex', justifyContent: 'center' }}>
            <img
              src={require('../../../content/logo.png')}
              alt="BAPS Logo"
              style={{ maxWidth: 100, width: 80 }}
            />
          </Box>
        )}
      </Drawer>

      {/* ------------------------------------------------------------------ */}
      {/* Main content area                                                    */}
      {/* ------------------------------------------------------------------ */}
      <Box
        component="main"
        sx={{
          height: '100%',
          overflow: 'auto',
          pt: '10px',
          pb: '56px',
          width: { xs: '100%', sm: `calc(99% - ${drawerWidth}px)` },
          transition: 'width 0.2s ease',
        }}
      >
        {/* Spacer so content clears the fixed AppBar */}
        <Toolbar />

        <GcBreadcrumbs />

        {/*
         * Suspense boundary wraps only the page content — AppBar and Drawer
         * stay mounted while a lazy page chunk is being fetched.
         */}
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>

        <Footer />
      </Box>

    </Box>
  );
};

export default AppShell;
