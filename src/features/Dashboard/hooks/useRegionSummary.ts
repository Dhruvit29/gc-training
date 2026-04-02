import { useQuery } from '@tanstack/react-query';
import {
  DashboardRegionSummary,
  fetchRegionSummary,
} from '../../../api/dashboard/dashboardApi';

// ---------------------------------------------------------------------------
// Return shape
// ---------------------------------------------------------------------------

export interface RegionSummaryStats {
  /** Raw region summary from the backend */
  summary: DashboardRegionSummary | null;
  /** Sum of registrations across all centers in the region */
  totalRegistrations: number;
  /** Number of centers in the region */
  totalCenters: number;
  /** Average attendance submission rate across centers (0–100) */
  avgAttendancePct: number;
  /** Average grade completion rate across centers (0–100) */
  avgGradePct: number;
  isLoading: boolean;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Fetches and normalises the region-level dashboard summary.
 *
 * @param regionId - The region to load. Pass `null` or `undefined` to skip fetching.
 */
const useRegionSummary = (regionId: number | null | undefined): RegionSummaryStats => {
  const { data: summary = null, isLoading } = useQuery<DashboardRegionSummary>({
    queryKey: ['region-summary', regionId],
    queryFn: () => fetchRegionSummary(regionId!),
    enabled: regionId != null,
  });

  if (!summary) {
    return {
      summary: null,
      totalRegistrations: 0,
      totalCenters: 0,
      avgAttendancePct: 0,
      avgGradePct: 0,
      isLoading,
    };
  }

  const avgAttendancePct = Math.round(summary.attendanceSubmissionRate * 100);
  const avgGradePct = Math.round(summary.gradeCompletionRate * 100);

  return {
    summary,
    totalRegistrations: summary.totalRegistrations,
    totalCenters: summary.totalCenters,
    avgAttendancePct,
    avgGradePct,
    isLoading,
  };
};

export default useRegionSummary;
