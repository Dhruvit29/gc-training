import { useQuery } from '@tanstack/react-query';
import {
  DashboardCenterSummary,
  TeamSummary,
  fetchCentersSummary,
} from '../../../api/dashboard/dashboardApi';

// ---------------------------------------------------------------------------
// Extended team row — includes centerName for the combined TeamPerformanceTable
// ---------------------------------------------------------------------------

export interface TeamRow extends TeamSummary {
  centerName: string;
}

// ---------------------------------------------------------------------------
// Return shape
// ---------------------------------------------------------------------------

export interface CenterSummaryStats {
  /** Per-center raw data */
  centers: DashboardCenterSummary[];
  /** Sum of totalRegistrations across all centers */
  totalRegistrations: number;
  /** Average attendanceSubmissionRate across centers (0–100) */
  avgAttendancePct: number;
  /** Average gradeCompletionRate across centers (0–100) */
  avgGradePct: number;
  /** All teams from all centers flattened, each tagged with centerName */
  allTeams: TeamRow[];
  isLoading: boolean;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Fetches and aggregates dashboard summaries for one or more centers.
 *
 * @param centerIds - Array of center IDs to load. Pass an empty array to skip fetching.
 */
const useCenterSummary = (centerIds: number[]): CenterSummaryStats => {
  const { data: centers = [], isLoading } = useQuery<DashboardCenterSummary[]>({
    queryKey: ['center-summary', centerIds],
    queryFn: () => fetchCentersSummary(centerIds),
    enabled: centerIds.length > 0,
  });

  const totalRegistrations = centers.reduce((s, c) => s + c.totalRegistrations, 0);

  const avgAttendancePct =
    centers.length === 0
      ? 0
      : Math.round(
          (centers.reduce((s, c) => s + c.attendanceSubmissionRate, 0) / centers.length) * 100
        );

  const avgGradePct =
    centers.length === 0
      ? 0
      : Math.round(
          (centers.reduce((s, c) => s + c.gradeCompletionRate, 0) / centers.length) * 100
        );

  const allTeams: TeamRow[] = centers.flatMap((c) =>
    c.teams.map((t) => ({ ...t, centerName: c.centerName }))
  );

  return { centers, totalRegistrations, avgAttendancePct, avgGradePct, allTeams, isLoading };
};

export default useCenterSummary;
