import axiosInstance from '../config/axiosInstance';

const DASHBOARD_URL = 'gc/dashboard';
const TICKETS_URL = 'gc/tickets';

// ---------------------------------------------------------------------------
// Response types
// ---------------------------------------------------------------------------

export interface TeamSummary {
  classId: number;
  className: string;
  attendanceRate: number;
  gradeRate: number;
}

export interface DashboardCenterSummary {
  centerId: number;
  centerName: string;
  totalRegistrations: number;
  attendanceSubmissionRate: number;
  gradeCompletionRate: number;
  teams: TeamSummary[];
}

export interface DashboardCenterItem {
  centerId: number;
  centerName: string;
  totalTeams: number;
  registrations: number;
  attendanceRate: number;
  gradeRate: number;
}

export interface DashboardRegionSummary {
  regionId: number;
  regionName: string;
  totalRegistrations: number;
  totalCenters: number;
  attendanceSubmissionRate: number;
  gradeCompletionRate: number;
  centers: DashboardCenterItem[];
}

export interface MyTicketStats {
  /** Open tickets (NEW / OPEN / IN_PROGRESS) where the user is the assignee. */
  openTickets: number;
  /** Closed/done tickets assigned to the user resolved in the last 30 days. */
  resolvedLast30Days: number;
}

// ---------------------------------------------------------------------------
// API functions (stubs — endpoints not yet implemented on the backend)
// ---------------------------------------------------------------------------

/**
 * Returns aggregated dashboard summary for a single center.
 * Backend endpoint: GET /api/v1/gc/dashboard/centers/{centerId}/summary
 */
export const fetchCenterSummary = async (
  centerId: number
): Promise<DashboardCenterSummary> => {
  const response = await axiosInstance.get<DashboardCenterSummary>(
    `${DASHBOARD_URL}/centers/${centerId}/summary`
  );
  return response.data;
};

/**
 * Returns aggregated dashboard summaries for multiple centers.
 * Backend endpoint: GET /api/v1/gc/dashboard/centers/summary?centerIds=1,2,3
 */
export const fetchCentersSummary = async (
  centerIds: number[]
): Promise<DashboardCenterSummary[]> => {
  const response = await axiosInstance.get<DashboardCenterSummary[]>(
    `${DASHBOARD_URL}/centers/summary`,
    { params: { centerIds: centerIds.join(',') } }
  );
  return response.data;
};

/**
 * Returns aggregated dashboard summary for an entire region.
 * Backend endpoint: GET /api/v1/gc/dashboard/regions/{regionId}/summary
 */
export const fetchRegionSummary = async (
  regionId: number
): Promise<DashboardRegionSummary> => {
  const response = await axiosInstance.get<DashboardRegionSummary>(
    `${DASHBOARD_URL}/regions/${regionId}/summary`
  );
  return response.data;
};

/**
 * Returns ticket stats scoped to the authenticated user.
 * Backend endpoint: GET /api/v1/gc/tickets/stats/my
 */
export const fetchMyTicketStats = async (): Promise<MyTicketStats> => {
  const response = await axiosInstance.get<MyTicketStats>(
    `${TICKETS_URL}/stats/my`
  );
  return response.data;
};
