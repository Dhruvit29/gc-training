/**
 * Application route path constants.
 *
 * All navigation paths are defined here as a single source of truth.
 * Import PATHS wherever a route path is needed — never hard-code strings inline.
 *
 * BrowserRouter uses basename="/ga-admin" (set in App.tsx), so all paths
 * here are relative to that base.  The browser URL for DASHBOARD is
 * /ga-admin/ which is also the MSAL redirectUri — this prevents React
 * Router from stripping the auth-response fragment during popup login.
 *
 * Usage:
 *   import { PATHS } from '../router/paths';
 *   navigate(PATHS.REGISTRATION);
 *   <Route path={PATHS.SETTINGS} element={<Settings />} />
 */

// ---------------------------------------------------------------------------
// Path definitions grouped by feature domain
// ---------------------------------------------------------------------------

export const PATHS = {
  // --- Dashboard (default page = /) ----------------------------------------
  /** Application entry point — the dashboard renders at the base URL. */
  DASHBOARD: '/',

  // --- Home -----------------------------------------------------------------
  HOME: `/home`,

  // --- Classes --------------------------------------------------------------
  CLASSES_ATTENDANCE: '/classes/attendance',
  CLASSES_GRADES: '/classes/grades',

  // --- Registration ---------------------------------------------------------
  REGISTRATION: '/registration',

  // --- Reports --------------------------------------------------------------
  REPORTS_ATTENDANCE: '/reports/attendance',
  REPORTS_REGISTRATION: '/reports/registration',
  REPORTS_RESULTS: '/reports/results',
  REPORTS_GRADING: '/reports/grading',

  // --- Book Distribution ----------------------------------------------------
  BOOK_DISTRIBUTION: '/book-distribution-summary',
  BOOK_SUMMARY: '/book-summary',
  TG_DISTRIBUTION: '/TGdistribution',

  // --- Support --------------------------------------------------------------
  SUPPORT: '/support',
  INQUIRIES: '/inquiries',
  TICKETS: '/tickets',

  // --- Settings -------------------------------------------------------------
  SETTINGS: '/settings',
  SETTINGS_SYNC: '/settings/sync',
  SETTINGS_KARYAKARS: '/settings/karyakars',
  SETTINGS_CLUSTERS: '/settings/clusters',
  SETTINGS_CLASSES: '/settings/classes',
  SETTINGS_GRADES: '/settings/grades',
  SETTINGS_SCHEDULES: '/settings/schedules',

  // --- Training -------------------------------------------------------------
  TRAINING: '/video',
  TRAINING2: '/training2',
} as const;

// ---------------------------------------------------------------------------
// Derived types
// ---------------------------------------------------------------------------

/** Union type of all valid application route paths. */
export type AppPath = (typeof PATHS)[keyof typeof PATHS];

/**
 * Type guard — returns true if the given string is a registered application path.
 *
 * Useful for validating values coming from external sources (e.g. localStorage,
 * deep-link resolution) before passing them to `navigate()`.
 *
 * @example
 *   const stored = localStorage.getItem('lastVisited');
 *   if (isAppPath(stored)) navigate(stored);
 */
export const isAppPath = (value: unknown): value is AppPath =>
  typeof value === 'string' &&
  (Object.values(PATHS) as string[]).includes(value);

// ---------------------------------------------------------------------------
// Path labels — maps each path to a human-readable display name and an
// optional parent path for breadcrumb generation.
// ---------------------------------------------------------------------------

interface PathLabel {
  /** Display name shown in breadcrumbs and page titles. */
  label: string;
  /** Parent path for breadcrumb ancestry. Omit for root-level pages. */
  parent?: AppPath;
}

export const PATH_LABELS: Record<AppPath, PathLabel> = {
  // Dashboard
  [PATHS.DASHBOARD]:           { label: 'Dashboard' },

  // Home
  [PATHS.HOME]:                { label: 'Home' },

  // Classes
  [PATHS.CLASSES_ATTENDANCE]:  { label: 'Attendance', parent: PATHS.DASHBOARD },
  [PATHS.CLASSES_GRADES]:      { label: 'Grades', parent: PATHS.DASHBOARD },

  // Registration
  [PATHS.REGISTRATION]:        { label: 'Registration', parent: PATHS.DASHBOARD },

  // Reports
  [PATHS.REPORTS_ATTENDANCE]:  { label: 'Attendance Report', parent: PATHS.DASHBOARD },
  [PATHS.REPORTS_REGISTRATION]:{ label: 'Registration Report', parent: PATHS.DASHBOARD },
  [PATHS.REPORTS_RESULTS]:     { label: 'Results Report', parent: PATHS.DASHBOARD },
  [PATHS.REPORTS_GRADING]:     { label: 'Grading Report', parent: PATHS.DASHBOARD },

  // Book Distribution
  [PATHS.BOOK_DISTRIBUTION]:   { label: 'Distribution List', parent: PATHS.DASHBOARD },
  [PATHS.BOOK_SUMMARY]:        { label: 'Shipping Summary', parent: PATHS.DASHBOARD },
  [PATHS.TG_DISTRIBUTION]:     { label: 'TG Distribution', parent: PATHS.DASHBOARD },

  // Support
  [PATHS.SUPPORT]:             { label: 'Support', parent: PATHS.DASHBOARD },
  [PATHS.INQUIRIES]:           { label: 'Inquiries', parent: PATHS.DASHBOARD },
  [PATHS.TICKETS]:             { label: 'Tickets', parent: PATHS.DASHBOARD },

  // Settings
  [PATHS.SETTINGS]:            { label: 'App Settings', parent: PATHS.DASHBOARD },
  [PATHS.SETTINGS_SYNC]:       { label: 'Data Sync', parent: PATHS.SETTINGS },
  [PATHS.SETTINGS_KARYAKARS]:  { label: 'Karyakar Management', parent: PATHS.SETTINGS },
  [PATHS.SETTINGS_CLUSTERS]:   { label: 'Clusters and Centers', parent: PATHS.SETTINGS },
  [PATHS.SETTINGS_CLASSES]:    { label: 'Class Management', parent: PATHS.SETTINGS },
  [PATHS.SETTINGS_GRADES]:     { label: 'Grades', parent: PATHS.SETTINGS },
  [PATHS.SETTINGS_SCHEDULES]:  { label: 'Schedules', parent: PATHS.SETTINGS },

  // Training
  [PATHS.TRAINING]:            { label: 'Training 1', parent: PATHS.DASHBOARD },
  [PATHS.TRAINING2]:           { label: 'Training 2', parent: PATHS.DASHBOARD },
};
