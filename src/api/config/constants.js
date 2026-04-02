export const API_URL = 'https://bk-pro.baps.dev/api/v1/';
export const REDIRECT_URI = 'https://bk.na.baps.org/ga-admin/';

// DEV
// export const API_URL = 'http://localhost:8002/api/v1/';
// export const REDIRECT_URI = 'http://localhost:3000/ga-admin/';

export const CL_K = '0164efc9-32fd-4973-bbc7-fbc883b5090c';
export const TNT = 'd0c483bd-8d4c-4b17-874b-d288a266f07e';
export const MSAL_KEY = 'msal.token.keys.' + CL_K;

export const SYNC = '/sync';
export const REGIONS_URL = API_URL + 'regions';
export const CENTERS_URL = API_URL + 'centers';
export const USERS_URL = API_URL + 'users';
export const TEAMS_URL = API_URL + 'teams';
export const CLASS_URL = API_URL + 'class';
export const ATTENDANCE_URL = API_URL + 'attendance';
export const KARYAKARS_URL = API_URL + 'karyakars';
export const CLUSTERS_URL = API_URL + 'bk/clusters';
export const BK_ROLES_URL = API_URL + 'bk/roles';
export const BKMS_URL = API_URL + 'bkms';
export const BOOKS_URL = API_URL + 'books';

export const USER_TEAMS_URL = USERS_URL + '/teams';

// Karyakars
export const USERS_KARYAKARS_URL = USERS_URL + '/karyakars';
export const KARYAKAR_DELETE_URL = KARYAKARS_URL + '/delete';

// Clusters
export const CLUSTER_UPDATE_URL = CLUSTERS_URL + '/update';
export const CLUSTER_DELETE_URL = (clusterId) => `${CLUSTERS_URL}/${clusterId}`;
export const CLUSTER_CENTER_SAVE_URL = CLUSTERS_URL + '/center/save';
export const CLUSTER_CENTER_REMOVE_URL = (clusterId, centerId) => `${CLUSTERS_URL}/${clusterId}/centers/${centerId}`;

// Books
export const BOOKS_SUMMARY_URL = BOOKS_URL + '/shipping-summary';
export const UPDATE_BOOKS_SUMMARY_URL = BOOKS_SUMMARY_URL + '/update';

// Sync
export const BKMS_REGISTRATIONS_SYNC_URL = BKMS_URL + SYNC + '/registration';
export const BKMS_KARYAKARS_SYNC_URL = BKMS_URL + SYNC + '/karyakars';
export const GC_REGISTRATIONS_URL = API_URL + 'registrations';
export const GC_REGISTRATION_CUTOFF_URL = API_URL + 'registration/cutoff';

// Class Management
export const GENERATE_CLASSES = TEAMS_URL + '/generate';
export const CREATE_SINGLE_CLASS = API_URL + 'classes/create';
export const ADD_CLASS_MEMEBER = CLASS_URL + '/add-member';
export const REMOVE_CLASS_MEMEBER = CLASS_URL + '/remove-member';
export const TRANSFER_CLASS_MEMBER = CLASS_URL + '/transfer-member';

// Reports
export const REPORTS_URL = API_URL + 'report';
export const GRADES_REPORT_URL = REPORTS_URL + '/grades';
export const REGISTRATION_REPORT_URL = REPORTS_URL + '/registrations';
export const CLASS_GRADES_REPORT = GRADES_REPORT_URL + '/generate/class-report';
export const ATTENDANCE_REPORT_URL = REPORTS_URL + '/attendances';
export const GENERATE_GRADES_REPORT_PDFS =
  GRADES_REPORT_URL + '/generate/all-pdfs';
export const CLASS_GRADES_REPORTS_ZIP = GRADES_REPORT_URL + '/zip-archive';
export const RESULTS_REPORT_URL = GRADES_REPORT_URL + '/result';
export const CLASS_GRADES_RESULTS = API_URL + 'grades/results/save';

// Grades
export const GRADES_SAVE_URL = API_URL + 'gc/grades/save';

// Settings
export const FEATURE_ROLES_URL = API_URL + 'gc/feature/roles';
export const FEATURE_ROLES_SAVE = API_URL + 'gc/feature/enabled/save';
export const SETTINGS_URL = API_URL + 'gc/settings';
export const CALENDAR_YEARS_URL = API_URL + 'gc/calendar-years';

// Schedules
export const SCHEDULES_URL = API_URL + 'gc/schedules';
export const CENTER_SCHEDULE_URL = (centerId) => `${SCHEDULES_URL}/center/${centerId}`;
export const CENTER_SCHEDULE_CLASSES_URL = (centerId) => `${SCHEDULES_URL}/center/${centerId}/classes`;
export const CLASS_SCHEDULE_URL = (teamId) => `${SCHEDULES_URL}/class/${teamId}`;

// External links
export const SCHEDULE_LINK =
  'https://baps365.sharepoint.com/sites/NABALGujaratiClass/SitePages/Gujarati_Home.aspx';
