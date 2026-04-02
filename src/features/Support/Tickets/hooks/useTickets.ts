import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTicket, fetchMyTickets, fetchTicketByNumber, fetchTickets, updateTicket } from '../../../../api/tickets/ticketsApi';
import { fetchTicketStats, fetchTicketStatsByDepartment } from '../../../../api/tickets/ticketStatsApi';
import {
  fetchTags,
  addTag,
  removeTag,
  fetchWatchers,
  addWatcher,
  removeWatcher,
} from '../../../../api/tickets/ticketTagsWatchersApi';
import {
  changeStatus,
  changeAssignee,
  fetchComments,
  addComment,
  updateComment,
  fetchStatusHistory,
  fetchAssignmentHistory,
  fetchAuditLog,
  fetchTimeline,
} from '../../../../api/tickets/ticketActionsApi';
import {
  TicketAssignRequest,
  TicketCommentCreateRequest,
  TicketCreateRequest,
  TicketDetails,
  TicketFilters,
  TicketStatistics,
  TicketStatusChangeRequest,
  TicketUpdateRequest,
} from '../../../../common/types/ticket';
import { useMemo } from 'react';

// ---------------------------------------------------------------------------
// Query keys — centralised to avoid typos across cache operations
// ---------------------------------------------------------------------------

export const TICKETS_QUERY_KEY = 'tickets' as const;
export const TICKET_BY_NUMBER_QUERY_KEY = 'ticketByNumber' as const;

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

/** Fetches the full details of a single ticket by its ticket number (e.g. TKT-00001). */
export const useTicketByNumber = (ticketNumber: string) =>
  useQuery({
    queryKey: [TICKET_BY_NUMBER_QUERY_KEY, ticketNumber],
    queryFn: () => fetchTicketByNumber(ticketNumber),
    enabled: ticketNumber.length > 0,
  });

/**
 * Fetches tickets from the backend, optionally filtered.
 *
 * React Query automatically caches the result and will not re-fetch on tab
 * switches unless the data is stale (default staleTime = 0).
 */
export const useTickets = (filters?: TicketFilters, options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: [TICKETS_QUERY_KEY, filters],
    queryFn: () => fetchTickets(filters),
    enabled: options?.enabled ?? true,
  });

/**
 * Creates a new ticket and invalidates the tickets cache on success so all
 * ticket lists are automatically refreshed.
 */
export const useCreateTicket = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: TicketCreateRequest) => createTicket(req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TICKETS_QUERY_KEY] });
    },
  });
};

/**
 * Updates an existing ticket's editable fields and refreshes the tickets
 * cache on success.
 */
export const useUpdateTicket = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      ticketId,
      req,
    }: {
      ticketId: number;
      req: TicketUpdateRequest;
    }) => updateTicket(ticketId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TICKETS_QUERY_KEY] });
    },
  });
};

/**
 * Changes the status of a ticket and refreshes the tickets cache on success.
 */
export const useChangeStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      ticketId,
      req,
    }: {
      ticketId: number;
      req: TicketStatusChangeRequest;
    }) => changeStatus(ticketId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TICKETS_QUERY_KEY] });
    },
  });
};

/**
 * Reassigns a ticket to a different user and refreshes the tickets cache on
 * success.
 */
export const useChangeAssignment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      ticketId,
      req,
    }: {
      ticketId: number;
      req: TicketAssignRequest;
    }) => changeAssignee(ticketId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TICKETS_QUERY_KEY] });
    },
  });
};

/**
 * Fetches the current user's tickets by merging two queries:
 *   1. Tickets they created within their department.
 *   2. Tickets assigned to them (any department — cross-dept assignments must remain visible).
 * Results are deduplicated by ticketId so a ticket the user both created and is
 * assigned to appears only once.
 */
export const MY_TICKETS_QUERY_KEY = 'myTickets' as const;

/**
 * Fetches all tickets where the authenticated user is the requester or assignee.
 * Uses the dedicated /my-tickets endpoint — a single request, no client-side merge.
 */
export const useMyTickets = () =>
  useQuery({
    queryKey: [MY_TICKETS_QUERY_KEY],
    queryFn: fetchMyTickets,
  });

export const COMMENTS_QUERY_KEY = 'ticketComments' as const;

/**
 * Fetches all comments for a ticket in chronological order.
 * Disabled when ticketId is 0 (no ticket selected).
 */
export const useComments = (ticketId: number) =>
  useQuery({
    queryKey: [COMMENTS_QUERY_KEY, ticketId],
    queryFn: () => fetchComments(ticketId),
    enabled: ticketId > 0,
  });

/**
 * Posts a new comment on a ticket and refetches the comment list on success.
 */
export const useAddComment = (ticketId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: TicketCommentCreateRequest) => addComment(ticketId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [COMMENTS_QUERY_KEY, ticketId] });
    },
  });
};

/**
 * Edits the text of an existing comment and refetches the comment list.
 * isInternal is preserved — the API request carries the original flag.
 */
export const useEditComment = (ticketId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      commentId,
      req,
    }: {
      commentId: number;
      req: TicketCommentCreateRequest;
    }) => updateComment(ticketId, commentId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [COMMENTS_QUERY_KEY, ticketId] });
    },
  });
};

// ---------------------------------------------------------------------------
// Status & assignment history
// ---------------------------------------------------------------------------

export const STATUS_HISTORY_QUERY_KEY = 'ticketStatusHistory' as const;

/** Fetches the full status-transition history for a ticket, oldest first. */
export const useStatusHistory = (ticketId: number) =>
  useQuery({
    queryKey: [STATUS_HISTORY_QUERY_KEY, ticketId],
    queryFn: () => fetchStatusHistory(ticketId),
    enabled: ticketId > 0,
  });

export const ASSIGNMENT_HISTORY_QUERY_KEY = 'ticketAssignmentHistory' as const;

/** Fetches the full assignment-change history for a ticket, oldest first. */
export const useAssignmentHistory = (ticketId: number) =>
  useQuery({
    queryKey: [ASSIGNMENT_HISTORY_QUERY_KEY, ticketId],
    queryFn: () => fetchAssignmentHistory(ticketId),
    enabled: ticketId > 0,
  });

export const AUDIT_LOG_QUERY_KEY = 'ticketAuditLog' as const;

/** Fetches the full audit log for a ticket (newest first, as returned by the backend). */
export const useAuditLog = (ticketId: number) =>
  useQuery({
    queryKey: [AUDIT_LOG_QUERY_KEY, ticketId],
    queryFn: () => fetchAuditLog(ticketId),
    enabled: ticketId > 0,
  });

// ---------------------------------------------------------------------------
// Unified activity timeline
// ---------------------------------------------------------------------------

export const TIMELINE_QUERY_KEY = 'ticketTimeline' as const;

/**
 * Fetches the unified activity timeline for a ticket — status changes,
 * assignment changes, comments, tags, and audit events in chronological order.
 */
export const useTimeline = (ticketId: number) =>
  useQuery({
    queryKey: [TIMELINE_QUERY_KEY, ticketId],
    queryFn: () => fetchTimeline(ticketId),
    enabled: ticketId > 0,
  });

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------

export const TAGS_QUERY_KEY = 'ticketTags' as const;

/** Fetches all tags currently applied to a ticket. */
export const useTags = (ticketId: number) =>
  useQuery({
    queryKey: [TAGS_QUERY_KEY, ticketId],
    queryFn: () => fetchTags(ticketId),
    enabled: ticketId > 0,
  });

/** Applies a tag to a ticket by tag code and refreshes the tag list. */
export const useAddTag = (ticketId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tagCode: string) => addTag(ticketId, tagCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TAGS_QUERY_KEY, ticketId] });
    },
  });
};

/** Removes a tag from a ticket by tag code and refreshes the tag list. */
export const useRemoveTag = (ticketId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tagCode: string) => removeTag(ticketId, tagCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TAGS_QUERY_KEY, ticketId] });
    },
  });
};

// ---------------------------------------------------------------------------
// Related tickets (UX18) — same topic or same requester, admin + RGC only
// ---------------------------------------------------------------------------

export const RELATED_TICKETS_QUERY_KEY = 'relatedTickets' as const;

/**
 * Fetches tickets related to a given ticket by topic or by requester.
 * Deduplicates and excludes the source ticket. Returns up to 10 results.
 */
export const useRelatedTickets = (
  ticketId: number,
  topicId?: number | null,
  requesterUserId?: number | null
) => {
  const byTopic = useQuery({
    queryKey: [RELATED_TICKETS_QUERY_KEY, 'topic', topicId],
    queryFn: () => fetchTickets({ topicId: topicId as number, size: 10 }),
    enabled: !!topicId,
  });

  const byRequester = useQuery({
    queryKey: [RELATED_TICKETS_QUERY_KEY, 'requester', requesterUserId],
    queryFn: () => fetchTickets({ requesterUserId: requesterUserId as number, size: 10 }),
    enabled: !!requesterUserId,
  });

  const data = useMemo((): TicketDetails[] => {
    const seen = new Set<number>();
    return [...(byTopic.data ?? []), ...(byRequester.data ?? [])]
      .filter((t) => {
        if (t.ticketId === ticketId || seen.has(t.ticketId)) return false;
        seen.add(t.ticketId);
        return true;
      })
      .slice(0, 10);
  }, [byTopic.data, byRequester.data, ticketId]);

  return {
    data,
    isLoading: byTopic.isLoading || byRequester.isLoading,
    isError: byTopic.isError || byRequester.isError,
  };
};

// ---------------------------------------------------------------------------
// Watchers
// ---------------------------------------------------------------------------

export const WATCHERS_QUERY_KEY = 'ticketWatchers' as const;

/** Fetches all watchers for a ticket. */
export const useWatchers = (ticketId: number) =>
  useQuery({
    queryKey: [WATCHERS_QUERY_KEY, ticketId],
    queryFn: () => fetchWatchers(ticketId),
    enabled: ticketId > 0,
  });

/** Adds a watcher to a ticket. Omit userId to watch as the current user. */
export const useAddWatcher = (ticketId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId?: number) => addWatcher(ticketId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [WATCHERS_QUERY_KEY, ticketId] });
    },
  });
};

/** Removes a watcher from a ticket by userId. */
export const useRemoveWatcher = (ticketId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: number) => removeWatcher(ticketId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [WATCHERS_QUERY_KEY, ticketId] });
    },
  });
};

// ---------------------------------------------------------------------------
// Statistics
// ---------------------------------------------------------------------------

export const TICKET_STATS_QUERY_KEY = 'ticketStats' as const;

/** Fetches aggregated ticket statistics across all departments. Refreshes every 5 minutes. */
export const useTicketStats = () =>
  useQuery<TicketStatistics>({
    queryKey: [TICKET_STATS_QUERY_KEY],
    queryFn: fetchTicketStats,
    staleTime: 5 * 60 * 1000,
  });

/**
 * Fetches aggregated ticket statistics scoped to a single department.
 * Query is disabled when department is an empty string.
 */
export const useTicketStatsByDepartment = (department: string) =>
  useQuery<TicketStatistics>({
    queryKey: [TICKET_STATS_QUERY_KEY, department],
    queryFn: () => fetchTicketStatsByDepartment(department),
    enabled: department.length > 0,
    staleTime: 5 * 60 * 1000,
  });
