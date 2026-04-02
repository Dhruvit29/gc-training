import { AxiosError } from 'axios';
import axiosInstance from '../config/axiosInstance';
import {
  TicketDetails,
  TicketFilters,
  TicketCreateRequest,
  TicketUpdateRequest,
} from '../../common/types/ticket';

const TICKETS_URL = 'gc/tickets';

// ---------------------------------------------------------------------------
// Paginated response shape returned by the list endpoint
// ---------------------------------------------------------------------------

interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// ---------------------------------------------------------------------------
// Core CRUD functions
// ---------------------------------------------------------------------------

/**
 * Fetch tickets using optional filter / search criteria.
 * Handles both plain-array and Spring Page responses.
 *
 * GET /api/v1/gc/tickets
 */
export const fetchTickets = async (
  filters?: TicketFilters
): Promise<TicketDetails[]> => {
  try {
    const response = await axiosInstance.get<
      TicketDetails[] | PagedResponse<TicketDetails>
    >(TICKETS_URL, { params: filters });

    const data = response.data;
    return Array.isArray(data) ? data : (data.content ?? []);
  } catch (e) {
    if (e instanceof AxiosError) {
      console.error(
        'fetchTickets error:',
        e.response ? e.response.data : e.message
      );
    } else {
      console.error('fetchTickets error:', String(e));
    }
    throw e;
  }
};

/**
 * Fetch a single ticket by its human-readable ticket number (e.g., TKT-00001).
 *
 * GET /api/v1/gc/tickets/by-number/{ticketNumber}
 */
export const fetchTicketByNumber = async (
  ticketNumber: string
): Promise<TicketDetails> => {
  try {
    const response = await axiosInstance.get<TicketDetails>(
      `${TICKETS_URL}/by-number/${encodeURIComponent(ticketNumber)}`
    );
    return response.data;
  } catch (e) {
    if (e instanceof AxiosError) {
      console.error(
        `fetchTicketByNumber(${ticketNumber}) error:`,
        e.response ? e.response.data : e.message
      );
    } else {
      console.error(`fetchTicketByNumber(${ticketNumber}) error:`, String(e));
    }
    throw e;
  }
};

/**
 * Fetch all tickets where the authenticated user is the requester or assignee.
 *
 * GET /api/v1/gc/tickets/my-tickets
 */
export const fetchMyTickets = async (): Promise<TicketDetails[]> => {
  try {
    const response = await axiosInstance.get<TicketDetails[]>(`${TICKETS_URL}/my-tickets`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (e) {
    if (e instanceof AxiosError) {
      console.error('fetchMyTickets error:', e.response ? e.response.data : e.message);
    } else {
      console.error('fetchMyTickets error:', String(e));
    }
    throw e;
  }
};

/**
 * Create a new support ticket.
 *
 * POST /api/v1/gc/tickets
 */
export const createTicket = async (
  req: TicketCreateRequest
): Promise<TicketDetails> => {
  try {
    const response = await axiosInstance.post<TicketDetails>(TICKETS_URL, req);
    return response.data;
  } catch (e) {
    if (e instanceof AxiosError) {
      console.error(
        'createTicket error:',
        e.response ? e.response.data : e.message
      );
    } else {
      console.error('createTicket error:', String(e));
    }
    throw e;
  }
};

/**
 * Update an existing ticket's editable fields.
 *
 * PATCH /api/v1/gc/tickets/{ticketId}
 */
export const updateTicket = async (
  ticketId: number,
  req: TicketUpdateRequest
): Promise<TicketDetails> => {
  try {
    const response = await axiosInstance.patch<TicketDetails>(
      `${TICKETS_URL}/${ticketId}`,
      req
    );
    return response.data;
  } catch (e) {
    if (e instanceof AxiosError) {
      console.error(
        `updateTicket(${ticketId}) error:`,
        e.response ? e.response.data : e.message
      );
    } else {
      console.error(`updateTicket(${ticketId}) error:`, String(e));
    }
    throw e;
  }
};

