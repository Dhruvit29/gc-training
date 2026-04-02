import { AxiosError } from 'axios';
import axiosInstance from '../config/axiosInstance';
import { TicketStatistics } from '../../common/types/ticket';

const TICKETS_URL = 'gc/tickets';

const handleStatsError = (label: string, e: unknown): never => {
  if (e instanceof AxiosError) {
    console.error(`${label} error:`, e.response ? e.response.data : e.message);
  } else {
    console.error(`${label} error:`, String(e));
  }
  throw e;
};

/**
 * Fetch aggregated ticket statistics across all departments.
 *
 * GET /api/v1/gc/tickets/stats
 */
export const fetchTicketStats = async (): Promise<TicketStatistics> => {
  try {
    const response = await axiosInstance.get<TicketStatistics>(`${TICKETS_URL}/stats`);
    return response.data;
  } catch (e) {
    return handleStatsError('fetchTicketStats', e);
  }
};

/**
 * Fetch aggregated ticket statistics scoped to a single department.
 *
 * GET /api/v1/gc/tickets/stats/department/{department}
 */
export const fetchTicketStatsByDepartment = async (
  department: string
): Promise<TicketStatistics> => {
  try {
    const response = await axiosInstance.get<TicketStatistics>(
      `${TICKETS_URL}/stats/department/${encodeURIComponent(department)}`
    );
    return response.data;
  } catch (e) {
    return handleStatsError(`fetchTicketStatsByDepartment(${department})`, e);
  }
};
