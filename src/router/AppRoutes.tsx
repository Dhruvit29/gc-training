import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import ProtectedRoute from '../common/components/ProtectedRoute';
import AppShell from '../common/components/AppShell';
import { PATHS } from './paths';

// ---------------------------------------------------------------------------
// Page loader
//
// Exported so AppShell (S4) can import it to wrap its <Outlet /> in a
// <Suspense> boundary. That keeps the AppBar and Drawer mounted during
// lazy-page transitions — only the content area shows the fallback.
// ---------------------------------------------------------------------------

export const PageLoader: React.FC = () => (
  <Box
    role="status"
    aria-label="Loading page"
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      minHeight: 200,
      gap: 1.5,
    }}
  >
    <CircularProgress size={32} />
    <Typography variant="body2" color="text.secondary">
      Loading…
    </Typography>
  </Box>
);

// ---------------------------------------------------------------------------
// Lazy-loaded pages
//
// Each page is loaded on demand. React.lazy() requires a default export,
// which all feature pages provide.
//
// NOTE: <Suspense> currently wraps the entire <Routes> tree (see below).
// Once AppShell (S4) wraps its <Outlet /> with its own <Suspense>, this
// outer boundary becomes a safety net only for unauthenticated routes.
// ---------------------------------------------------------------------------

// --- Dashboard -------------------------------------------------------------
const DashboardPage = lazy(
  () => import('../features/Dashboard')
);

// --- Home ------------------------------------------------------------------
const HomePage = lazy(
  () => import('../common/components/HomePage/HomePage')
);

// --- Classes ---------------------------------------------------------------
const Attendance = lazy(
  () => import('../features/Classes/Attendance')
);
const TeamGrades = lazy(
  () => import('../features/Classes/Grades')
);

// --- Registration ----------------------------------------------------------
const RegistrationPage = lazy(
  () => import('../features/Registration')
);

// --- Reports ---------------------------------------------------------------
const AttendanceReport = lazy(
  () => import('../features/Report/AttendanceReport')
);
const RegistrationReport = lazy(
  () => import('../features/Report/RegistrationReport')
);
const ResultsReport = lazy(
  () => import('../features/Report/ResultsReport')
);
const GradingReport = lazy(
  () => import('../features/Report/GradingReport')
);

// --- Book Distribution -----------------------------------------------------
const BookDistributionPage = lazy(
  () => import('../features/BookDistribution')
);
const BookSummaryPage = lazy(
  () => import('../features/BookDistribution/BookSummary')
);
const TGDistributionPage = lazy(
  () => import('../features/BookDistribution/TGDistribution')
);

// --- Support ---------------------------------------------------------------
const SupportPage = lazy(
  () => import('../features/Support')
);
const Inquiries = lazy(
  () => import('../features/Support/Inquiries')
);
const Tickets = lazy(
  () => import('../features/Support/Tickets')
);

// --- Settings --------------------------------------------------------------
const Settings = lazy(
  () => import('../features/Settings/AppSettings')
);
const DataSync = lazy(
  () => import('../features/Settings/DataSync')
);
const KaryakarManagement = lazy(
  () => import('../features/Settings/KaryakarManagement')
);
const ClusterManagement = lazy(
  () => import('../features/Settings/ClusterManagement')
);
const ClassManagement = lazy(
  () => import('../features/Settings/ClassManagement')
);
const Grades = lazy(
  () => import('../features/Settings/Grades')
);
const Schedules = lazy(
  () => import('../features/Settings/Schedules')
);

// --- Training --------------------------------------------------------------
const TrainingPage = lazy(
  () => import('../features/Training')
);
const Training2Page = lazy(
  () => import('../features/Training/Training2')
);

// ---------------------------------------------------------------------------
// AppRoutes
// ---------------------------------------------------------------------------

/**
 * Declares all client-side routes for the application.
 *
 * BrowserRouter uses basename="/ga-admin", so all paths below are relative.
 * The browser URL /ga-admin/ renders the Dashboard — this is also the MSAL
 * redirectUri, ensuring the auth-response fragment is never stripped by a
 * redirect during popup login.
 *
 * Structure:
 *  /                          → DashboardPage  (also the MSAL redirectUri)
 *  <ProtectedRoute>           → MSAL auth guard (shows sign-in prompt if not authenticated)
 *    <AppShell>               → layout: AppBar + Drawer + <Outlet />
 *      /                      → DashboardPage
 *      /classes/*             → Classes
 *      /registration          → Registration
 *      /reports/*             → Reports
 *      /book-*                → Book Distribution
 *      /support               → Support
 *      /inquiries             → Inquiries
 *      /tickets               → Tickets
 *      /settings/*            → Settings
 *      /video                 → Training
 *      /training2             → Training 2
 *  * (catch-all)              → redirect to /
 *
 * External links (e.g. the SharePoint landing page) are not routes —
 * they are handled directly in NavBarListItem via window.open().
 */
const AppRoutes: React.FC = () => (
  <Suspense fallback={<PageLoader />}>
    <Routes>


      {/* ------------------------------------------------------------------ */}
      {/* Protected routes — require Azure AD authentication                  */}
      {/* ------------------------------------------------------------------ */}
      <Route element={<ProtectedRoute />}>

        {/* Layout shell: AppBar + Drawer + page content */}
        <Route element={<AppShell />}>

          {/* Dashboard — renders at / (the MSAL redirectUri) */}
          <Route path={PATHS.DASHBOARD} element={<DashboardPage />} />
          {/* Old /dashboard bookmarks still work */}
          <Route path="/dashboard" element={<Navigate to={PATHS.DASHBOARD} replace />} />


          {/* Classes */}
          <Route path={PATHS.CLASSES_ATTENDANCE} element={<Attendance />} />
          <Route path={PATHS.CLASSES_GRADES}     element={<TeamGrades />} />

          {/* Registration */}
          <Route path={PATHS.REGISTRATION} element={<RegistrationPage />} />

          {/* Reports */}
          <Route path={PATHS.REPORTS_ATTENDANCE}   element={<AttendanceReport />} />
          <Route path={PATHS.REPORTS_REGISTRATION} element={<RegistrationReport />} />
          <Route path={PATHS.REPORTS_RESULTS}      element={<ResultsReport />} />
          <Route path={PATHS.REPORTS_GRADING}      element={<GradingReport />} />

          {/* Book Distribution */}
          <Route path={PATHS.BOOK_DISTRIBUTION} element={<BookDistributionPage />} />
          <Route path={PATHS.BOOK_SUMMARY}      element={<BookSummaryPage />} />
          <Route path={PATHS.TG_DISTRIBUTION}   element={<TGDistributionPage />} />

          {/* Support */}
          <Route path={PATHS.SUPPORT}    element={<SupportPage />} />
          <Route path={PATHS.INQUIRIES}  element={<Inquiries />} />
          <Route path={PATHS.TICKETS}    element={<Tickets />} />

          {/* Settings */}
          <Route path={PATHS.SETTINGS}            element={<Settings />} />
          <Route path={PATHS.SETTINGS_SYNC}       element={<DataSync />} />
          <Route path={PATHS.SETTINGS_KARYAKARS}  element={<KaryakarManagement />} />
          <Route path={PATHS.SETTINGS_CLUSTERS}   element={<ClusterManagement />} />
          <Route path={PATHS.SETTINGS_CLASSES}    element={<ClassManagement />} />
          <Route path={PATHS.SETTINGS_GRADES}     element={<Grades />} />
          <Route path={PATHS.SETTINGS_SCHEDULES}  element={<Schedules />} />

          {/* Training */}
          <Route path={PATHS.TRAINING}  element={<TrainingPage />} />
          <Route path={PATHS.TRAINING2} element={<Training2Page />} />

        </Route>
      </Route>

      {/* ------------------------------------------------------------------ */}
      {/* Catch-all — redirect unknown paths to home                          */}
      {/* ------------------------------------------------------------------ */}
      <Route
        path="*"
        element={<Navigate to={PATHS.DASHBOARD} replace />}
      />

    </Routes>
  </Suspense>
);

export default AppRoutes;
