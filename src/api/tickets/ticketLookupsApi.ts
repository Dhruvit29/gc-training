import { AxiosError } from 'axios';
import axiosInstance from '../config/axiosInstance';
import {
  TicketTopic,
  TicketSubTopic,
  TicketTypeDef,
  TicketStatusDef,
  TicketStatusTransition,
  TicketPriorityDef,
  TicketTagDef,
  StudentRegistrationInfo,
} from '../../common/types/ticket';
import { GcUser } from '../../common/types/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Logs a lookup error and returns an empty array so callers (dropdowns,
 * filters) degrade gracefully rather than crashing the UI.
 */
const handleLookupError = (label: string, e: unknown): never[] => {
  if (e instanceof AxiosError) {
    console.error(
      `${label} error:`,
      e.response ? e.response.data : e.message
    );
  } else {
    console.error(`${label} error:`, String(e));
  }
  return [];
};

// ---------------------------------------------------------------------------
// Topic lookups
// ---------------------------------------------------------------------------

/**
 * Fetch all active ticket topics.
 *
 * GET /api/v1/gc/ticket-topics?active=true
 */
export const fetchTopics = async (): Promise<TicketTopic[]> => {
  try {
    const response = await axiosInstance.get<TicketTopic[]>('gc/ticket-topics', {
      params: { active: true },
    });
    return response.data;
  } catch (e) {
    return handleLookupError('fetchTopics', e);
  }
};

/**
 * Fetch active sub-topics for a given topic.
 *
 * GET /api/v1/gc/ticket-topics/{topicId}/sub-topics?active=true
 */
export const fetchSubTopics = async (
  topicId: number
): Promise<TicketSubTopic[]> => {
  try {
    const response = await axiosInstance.get<TicketSubTopic[]>(
      `gc/ticket-topics/${topicId}/sub-topics`,
      { params: { active: true } }
    );
    return response.data;
  } catch (e) {
    return handleLookupError(`fetchSubTopics(${topicId})`, e);
  }
};

// ---------------------------------------------------------------------------
// Type / status / priority lookups
// ---------------------------------------------------------------------------

/**
 * Fetch all active ticket types (SUPPORT, ISSUE, REQUEST, OTHER).
 *
 * GET /api/v1/gc/ticket-types?active=true
 */
export const fetchTypes = async (): Promise<TicketTypeDef[]> => {
  try {
    const response = await axiosInstance.get<TicketTypeDef[]>(
      'gc/ticket-types',
      { params: { active: true } }
    );
    return response.data;
  } catch (e) {
    return handleLookupError('fetchTypes', e);
  }
};

/**
 * Fetch all active ticket statuses.
 *
 * GET /api/v1/gc/ticket-statuses?active=true
 */
export const fetchStatuses = async (): Promise<TicketStatusDef[]> => {
  try {
    const response = await axiosInstance.get<TicketStatusDef[]>(
      'gc/ticket-statuses',
      { params: { active: true } }
    );
    return response.data;
  } catch (e) {
    return handleLookupError('fetchStatuses', e);
  }
};

/**
 * Fetch allowed status transitions from a given status.
 *
 * GET /api/v1/gc/ticket-statuses/{statusId}/transitions
 */
export const fetchStatusTransitions = async (
  statusId: number
): Promise<TicketStatusTransition[]> => {
  try {
    const response = await axiosInstance.get<TicketStatusTransition[]>(
      `gc/ticket-statuses/${statusId}/transitions`
    );
    return response.data;
  } catch (e) {
    return handleLookupError(`fetchStatusTransitions(${statusId})`, e);
  }
};

/**
 * Fetch all active ticket priorities (LOW, MEDIUM, HIGH, URGENT).
 *
 * GET /api/v1/gc/ticket-priorities?active=true
 */
export const fetchPriorities = async (): Promise<TicketPriorityDef[]> => {
  try {
    const response = await axiosInstance.get<TicketPriorityDef[]>(
      'gc/ticket-priorities',
      { params: { active: true } }
    );
    return response.data;
  } catch (e) {
    return handleLookupError('fetchPriorities', e);
  }
};

// ---------------------------------------------------------------------------
// Tag definitions
// ---------------------------------------------------------------------------

/**
 * Fetch all active tag definitions.
 *
 * GET /api/v1/gc/ticket-tags?active=true
 */
export const fetchTagDefinitions = async (): Promise<TicketTagDef[]> => {
  try {
    const response = await axiosInstance.get<TicketTagDef[]>(
      'gc/ticket-tags',
      { params: { active: true } }
    );
    return response.data;
  } catch (e) {
    return handleLookupError('fetchTagDefinitions', e);
  }
};

// ---------------------------------------------------------------------------
// Student registration lookup (BKID auto-populate)
// ---------------------------------------------------------------------------

/**
 * Fetch student registration info by BKID.
 * Used to auto-populate Name, Center, Level, and Class Name in the Create
 * Ticket form.
 *
 * GET /api/v1/class/member/{bkId}
 *
 * Returns null when no student is found (404) so the caller can clear the
 * auto-populated fields gracefully.
 */
export const fetchStudentByBkId = async (
  bkId: string
): Promise<StudentRegistrationInfo | null> => {
  try {
    const response = await axiosInstance.get<{
      bkId: string;
      userId: number;
      department: string;
      name: string;
      className: string;
      level: string;
      center: { centerId: number; code: string; centerName: string; regionId: number };
      region: { regionId: number; code: string; regionName: string };
    }>(`class/member/${encodeURIComponent(bkId)}`);

    const { bkId: id, name, className, level, center } = response.data;
    return {
      bkId: id,
      name,
      className,
      level,
      center: center.centerName,
    };
  } catch (e) {
    // 404 → student not found; surface nothing so the form stays editable.
    return null;
  }
};

// ---------------------------------------------------------------------------
// User search (assignable users)
// ---------------------------------------------------------------------------

/**
 * Search for users that can be assigned to a ticket.
 *
 * GET /api/v1/gc/users?search={query}
 */
export const fetchSearchUsers = async (query: string): Promise<GcUser[]> => {
  try {
    const response = await axiosInstance.get<GcUser[]>('gc/users', {
      params: { search: query },
    });
    return response.data;
  } catch (e) {
    return handleLookupError(`fetchSearchUsers("${query}")`, e);
  }
};
