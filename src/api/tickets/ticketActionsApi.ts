import { AxiosError } from 'axios';
import axiosInstance from '../config/axiosInstance';
import {
  TicketDetails,
  TicketStatusChangeRequest,
  TicketAssignRequest,
  TicketComment,
  TicketCommentCreateRequest,
  TicketStatusHistory,
  TicketAssignmentHistory,
  TicketAudit,
  TicketTimelineEvent,
} from '../../common/types/ticket';

const TICKETS_URL = 'gc/tickets';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Logs a fetch error and returns an empty array so callers degrade gracefully.
 * Used for read-only history / timeline endpoints where a failure should not
 * block the rest of the Ticket Details view from rendering.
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
// Status transitions
// ---------------------------------------------------------------------------

/**
 * Transition a ticket to a new status.
 *
 * POST /api/v1/gc/tickets/{ticketId}/status
 */
export const changeStatus = async (
  ticketId: number,
  req: TicketStatusChangeRequest
): Promise<TicketDetails> => {
  try {
    const response = await axiosInstance.post<TicketDetails>(
      `${TICKETS_URL}/${ticketId}/status`,
      req
    );
    return response.data;
  } catch (e) {
    return handleMutationError(`changeStatus(${ticketId})`, e);
  }
};

// ---------------------------------------------------------------------------
// Assignment
// ---------------------------------------------------------------------------

/**
 * Reassign a ticket to a different user or role.
 *
 * POST /api/v1/gc/tickets/{ticketId}/assignment
 */
export const changeAssignee = async (
  ticketId: number,
  req: TicketAssignRequest
): Promise<TicketDetails> => {
  try {
    const response = await axiosInstance.post<TicketDetails>(
      `${TICKETS_URL}/${ticketId}/assignment`,
      req
    );
    return response.data;
  } catch (e) {
    return handleMutationError(`changeAssignee(${ticketId})`, e);
  }
};

// ---------------------------------------------------------------------------
// Comments
// ---------------------------------------------------------------------------

/**
 * Fetch all comments for a ticket.
 *
 * GET /api/v1/gc/tickets/{ticketId}/comments
 */
export const fetchComments = async (
  ticketId: number
): Promise<TicketComment[]> => {
  try {
    const response = await axiosInstance.get<TicketComment[]>(
      `${TICKETS_URL}/${ticketId}/comments`
    );
    return response.data;
  } catch (e) {
    return handleFetchError(`fetchComments(${ticketId})`, e);
  }
};

/**
 * Add a comment to a ticket.
 *
 * POST /api/v1/gc/tickets/{ticketId}/comments
 */
export const addComment = async (
  ticketId: number,
  req: TicketCommentCreateRequest
): Promise<TicketComment> => {
  try {
    const response = await axiosInstance.post<TicketComment>(
      `${TICKETS_URL}/${ticketId}/comments`,
      req
    );
    return response.data;
  } catch (e) {
    return handleMutationError(`addComment(${ticketId})`, e);
  }
};

/**
 * Edit an existing comment.
 *
 * PUT /api/v1/gc/tickets/{ticketId}/comments/{commentId}
 */
export const updateComment = async (
  ticketId: number,
  commentId: number,
  req: TicketCommentCreateRequest
): Promise<TicketComment> => {
  try {
    const response = await axiosInstance.put<TicketComment>(
      `${TICKETS_URL}/${ticketId}/comments/${commentId}`,
      req
    );
    return response.data;
  } catch (e) {
    return handleMutationError(`updateComment(${ticketId}, ${commentId})`, e);
  }
};

// ---------------------------------------------------------------------------
// History & audit
// ---------------------------------------------------------------------------

/**
 * Fetch the status-change history for a ticket.
 *
 * GET /api/v1/gc/tickets/{ticketId}/status-history
 */
export const fetchStatusHistory = async (
  ticketId: number
): Promise<TicketStatusHistory[]> => {
  try {
    const response = await axiosInstance.get<TicketStatusHistory[]>(
      `${TICKETS_URL}/${ticketId}/status-history`
    );
    return response.data;
  } catch (e) {
    return handleFetchError(`fetchStatusHistory(${ticketId})`, e);
  }
};

/**
 * Fetch the assignment-change history for a ticket.
 *
 * GET /api/v1/gc/tickets/{ticketId}/assignment-history
 */
export const fetchAssignmentHistory = async (
  ticketId: number
): Promise<TicketAssignmentHistory[]> => {
  try {
    const response = await axiosInstance.get<TicketAssignmentHistory[]>(
      `${TICKETS_URL}/${ticketId}/assignment-history`
    );
    return response.data;
  } catch (e) {
    return handleFetchError(`fetchAssignmentHistory(${ticketId})`, e);
  }
};

/**
 * Fetch the full audit log for a ticket.
 *
 * GET /api/v1/gc/tickets/{ticketId}/audit
 */
export const fetchAuditLog = async (
  ticketId: number
): Promise<TicketAudit[]> => {
  try {
    const response = await axiosInstance.get<TicketAudit[]>(
      `${TICKETS_URL}/${ticketId}/audit`
    );
    return response.data;
  } catch (e) {
    return handleFetchError(`fetchAuditLog(${ticketId})`, e);
  }
};

/**
 * Fetch the unified activity timeline for a ticket.
 *
 * GET /api/v1/gc/tickets/{ticketId}/timeline
 */
export const fetchTimeline = async (
  ticketId: number
): Promise<TicketTimelineEvent[]> => {
  try {
    const response = await axiosInstance.get<TicketTimelineEvent[]>(
      `${TICKETS_URL}/${ticketId}/timeline`
    );
    return response.data;
  } catch (e) {
    return handleFetchError(`fetchTimeline(${ticketId})`, e);
  }
};
