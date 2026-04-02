import { useQuery, useQueries } from '@tanstack/react-query';
import {
  fetchTopics,
  fetchSubTopics,
  fetchTypes,
  fetchPriorities,
  fetchStatuses,
  fetchStatusTransitions,
  fetchSearchUsers,
  fetchTagDefinitions,
  fetchStudentByBkId,
} from '../../../../api/tickets/ticketLookupsApi';

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------

export const TOPICS_QUERY_KEY = 'ticketTopics' as const;
export const SUB_TOPICS_QUERY_KEY = 'ticketSubTopics' as const;
export const TYPES_QUERY_KEY = 'ticketTypes' as const;
export const PRIORITIES_QUERY_KEY = 'ticketPriorities' as const;
export const STATUSES_QUERY_KEY = 'ticketStatuses' as const;
export const STATUS_TRANSITIONS_QUERY_KEY = 'ticketStatusTransitions' as const;
export const SEARCH_USERS_QUERY_KEY = 'searchUsers' as const;
export const TAG_DEFS_QUERY_KEY = 'ticketTagDefs' as const;
export const STUDENT_BKID_QUERY_KEY = 'studentByBkId' as const;

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

/**
 * Fetches all active ticket topics.
 * Errors are logged inside fetchTopics and fall back to an empty array so
 * callers (dropdowns) degrade gracefully.
 */
// Lookup data is static for the lifetime of a session — fetched once, served
// from cache on every subsequent mount. staleTime: Infinity prevents React
// Query from ever marking these queries stale and issuing background refetches.
const LOOKUP_CACHE = { staleTime: Infinity, gcTime: 60 * 60 * 1000 } as const;

export const useTopics = () =>
  useQuery({
    queryKey: [TOPICS_QUERY_KEY],
    queryFn: fetchTopics,
    ...LOOKUP_CACHE,
  });

/**
 * Fetches sub-topics for a single topic.
 * Query is disabled (skipped) when topicId is 0 (nothing selected).
 */
export const useSubTopics = (topicId: number) =>
  useQuery({
    queryKey: [SUB_TOPICS_QUERY_KEY, topicId],
    queryFn: () => fetchSubTopics(topicId),
    enabled: topicId > 0,
    ...LOOKUP_CACHE,
  });

/**
 * Fetches sub-topics for multiple topic IDs in parallel.
 * Used by multi-select topic filter bars where several topics may be active.
 */
export const useSubTopicsForTopics = (topicIds: number[]) =>
  useQueries({
    queries: topicIds.map((topicId) => ({
      queryKey: [SUB_TOPICS_QUERY_KEY, topicId],
      queryFn: () => fetchSubTopics(topicId),
      ...LOOKUP_CACHE,
    })),
  });

/**
 * Fetches all active ticket type definitions (SUPPORT, ISSUE, REQUEST, OTHER).
 * Errors are logged inside fetchTypes and fall back to an empty array so
 * callers degrade gracefully.
 */
export const useTypes = () =>
  useQuery({
    queryKey: [TYPES_QUERY_KEY],
    queryFn: fetchTypes,
    ...LOOKUP_CACHE,
  });

/**
 * Fetches all active ticket priority definitions (LOW, MEDIUM, HIGH, URGENT).
 * Errors are logged inside fetchPriorities and fall back to an empty array so
 * callers degrade gracefully.
 */
export const usePriorities = () =>
  useQuery({
    queryKey: [PRIORITIES_QUERY_KEY],
    queryFn: fetchPriorities,
    ...LOOKUP_CACHE,
  });

/**
 * Fetches all active ticket status definitions.
 * Used to resolve status names from IDs returned by transition queries.
 */
export const useStatuses = () =>
  useQuery({
    queryKey: [STATUSES_QUERY_KEY],
    queryFn: fetchStatuses,
    ...LOOKUP_CACHE,
  });

/**
 * Fetches allowed status transitions from a given status.
 * Query is disabled when statusId is 0 (no ticket selected or statusId unknown).
 */
export const useStatusTransitions = (statusId: number) =>
  useQuery({
    queryKey: [STATUS_TRANSITIONS_QUERY_KEY, statusId],
    queryFn: () => fetchStatusTransitions(statusId),
    enabled: statusId > 0,
    ...LOOKUP_CACHE,
  });

/**
 * Fetches allowed status transitions for multiple status IDs in parallel.
 * Used by the bulk status change modal to show per-ticket eligibility previews.
 */
export const useStatusTransitionsForStatuses = (statusIds: number[]) =>
  useQueries({
    queries: statusIds.map((id) => ({
      queryKey: [STATUS_TRANSITIONS_QUERY_KEY, id],
      queryFn: () => fetchStatusTransitions(id),
      enabled: id > 0,
      ...LOOKUP_CACHE,
    })),
  });

/**
 * Searches for assignable users by display name or email.
 * Query is disabled until at least 2 characters are typed to avoid
 * fetching the entire user directory on each keystroke.
 */
export const useSearchUsers = (query: string) =>
  useQuery({
    queryKey: [SEARCH_USERS_QUERY_KEY, query],
    queryFn: () => fetchSearchUsers(query),
    enabled: query.length >= 2,
  });

/**
 * Fetches all active tag definitions — used to populate the tag picker
 * when adding tags to a ticket.
 */
export const useTagDefinitions = () =>
  useQuery({
    queryKey: [TAG_DEFS_QUERY_KEY],
    queryFn: fetchTagDefinitions,
    ...LOOKUP_CACHE,
  });

/**
 * Fetches student registration info for a given BKID.
 * Query is disabled until the BKID is at least 4 characters.
 * Returns null when no student is found so the form stays editable.
 */
export const useStudentByBkId = (bkId: string) =>
  useQuery({
    queryKey: [STUDENT_BKID_QUERY_KEY, bkId],
    queryFn: () => fetchStudentByBkId(bkId),
    enabled: bkId.trim().length >= 4,
  });
