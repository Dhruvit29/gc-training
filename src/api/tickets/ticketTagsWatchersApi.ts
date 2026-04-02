import { AxiosError } from 'axios';
import axiosInstance from '../config/axiosInstance';
import { TicketTag, TicketWatch } from '../../common/types/ticket';

const TICKETS_URL = 'gc/tickets';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Logs a fetch error and returns an empty array so callers degrade gracefully.
 */
const handleFetchError = (label: string, e: unknown): never[] => {
  if (e instanceof AxiosError) {
    console.error(`${label} error:`, e.response ? e.response.data : e.message);
  } else {
    console.error(`${label} error:`, String(e));
  }
  return [];
};

/**
 * Logs a mutation error and re-throws so the calling hook/component can show
 * an appropriate failure notification.
 */
const handleMutationError = (label: string, e: unknown): never => {
  if (e instanceof AxiosError) {
    console.error(`${label} error:`, e.response ? e.response.data : e.message);
  } else {
    console.error(`${label} error:`, String(e));
  }
  throw e;
};

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------

/**
 * Fetch all tags applied to a ticket.
 *
 * GET /api/v1/gc/tickets/{ticketId}/tags
 */
export const fetchTags = async (ticketId: number): Promise<TicketTag[]> => {
  try {
    const response = await axiosInstance.get<TicketTag[]>(
      `${TICKETS_URL}/${ticketId}/tags`
    );
    return response.data;
  } catch (e) {
    return handleFetchError(`fetchTags(${ticketId})`, e);
  }
};

/**
 * Apply a tag to a ticket by its code.
 *
 * POST /api/v1/gc/tickets/{ticketId}/tags/{tagCode}
 *
 * Note: The backend identifies tags by their short code (e.g. "URGENT"),
 * not by tagId, so the code is passed as a path segment with no request body.
 */
export const addTag = async (
  ticketId: number,
  tagCode: string
): Promise<TicketTag> => {
  try {
    const response = await axiosInstance.post<TicketTag>(
      `${TICKETS_URL}/${ticketId}/tags/${tagCode}`
    );
    return response.data;
  } catch (e) {
    return handleMutationError(`addTag(${ticketId}, ${tagCode})`, e);
  }
};

/**
 * Remove a tag from a ticket by its code.
 *
 * DELETE /api/v1/gc/tickets/{ticketId}/tags/{tagCode}
 *
 * The operation is idempotent — the backend handles removal of non-existent
 * tags gracefully.
 */
export const removeTag = async (
  ticketId: number,
  tagCode: string
): Promise<void> => {
  try {
    await axiosInstance.delete(`${TICKETS_URL}/${ticketId}/tags/${tagCode}`);
  } catch (e) {
    return handleMutationError(`removeTag(${ticketId}, ${tagCode})`, e);
  }
};

// ---------------------------------------------------------------------------
// Watchers
// ---------------------------------------------------------------------------

/**
 * Fetch all watchers for a ticket.
 *
 * GET /api/v1/gc/tickets/{ticketId}/watchers
 *
 * Note: This endpoint is pending backend implementation (GAP-5 in ticket_apis.md).
 */
export const fetchWatchers = async (
  ticketId: number
): Promise<TicketWatch[]> => {
  try {
    const response = await axiosInstance.get<TicketWatch[]>(
      `${TICKETS_URL}/${ticketId}/watchers`
    );
    return response.data;
  } catch (e) {
    return handleFetchError(`fetchWatchers(${ticketId})`, e);
  }
};

/**
 * Add a watcher to a ticket.
 * If userId is omitted, the backend adds the currently authenticated user.
 *
 * POST /api/v1/gc/tickets/{ticketId}/watchers
 */
export const addWatcher = async (
  ticketId: number,
  userId?: number
): Promise<TicketWatch> => {
  try {
    const response = await axiosInstance.post<TicketWatch>(
      `${TICKETS_URL}/${ticketId}/watchers`,
      userId !== undefined ? { userId } : {}
    );
    return response.data;
  } catch (e) {
    return handleMutationError(`addWatcher(${ticketId})`, e);
  }
};

/**
 * Remove a watcher from a ticket.
 *
 * DELETE /api/v1/gc/tickets/{ticketId}/watchers/{userId}
 */
export const removeWatcher = async (
  ticketId: number,
  userId: number
): Promise<void> => {
  try {
    await axiosInstance.delete(
      `${TICKETS_URL}/${ticketId}/watchers/${userId}`
    );
  } catch (e) {
    return handleMutationError(`removeWatcher(${ticketId}, ${userId})`, e);
  }
};
