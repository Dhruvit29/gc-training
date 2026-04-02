import { TicketPriority, TicketStatus, TicketType } from './enums';

// ---------------------------------------------------------------------------
// Core ticket entity
// ---------------------------------------------------------------------------

export interface InquiryNote {
  note: string;
  addedBy: string;
  addedDate: string;
}

export interface TicketDetails {
  ticketId: number;
  ticketNumber: string;
  title: string;
  description?: string;

  topicId?: number | null;
  subTopicId?: number | null;
  typeId?: number | null;
  statusId?: number | null;
  priorityId?: number | null;

  comment?: string;
  status: TicketStatus;
  requesterName?: string;
  assigneeName?: string | null;
  createdDate: string;
  revisionDate?: string | null;
  revisionBy?: string | null;
  department?: string;
  notes?: InquiryNote[];
  bkId?: string;
  name?: string;
  className?: string;
  level?: string;
  center?: string;
  photo?: string;

  requesterUserId?: number | null;
  assigneeUserId?: number | null;
  assigneeRole?: string | null;

  updatedDate?: string;
  updatedBy?: string;
  dueDate?: string | null;

  requirements?: string | null;

  requesterBapsMail?: string;
  assigneeBapsMail?: string;

  topicName?: string;
  subTopicName?: string;

  type?: TicketType;
  priority?: TicketPriority;

  priorityName?: string;
  statusName?: string;
  typeName?: string;

  metadata?: string | null;
}

// ---------------------------------------------------------------------------
// Query / filter parameters (mirrors GET /api/v1/gc/tickets query params)
// ---------------------------------------------------------------------------

export interface TicketFilters {
  search?: string;
  status?: string | string[];
  topicId?: number | number[];
  subTopicId?: number | number[];
  typeId?: number | number[];
  priorityId?: number | number[];
  assigneeUserId?: number;
  requesterUserId?: number;
  department?: string;
  regionId?: number;
  centerId?: number;
  createdFrom?: string;
  createdTo?: string;
  page?: number;
  size?: number;
}

// ---------------------------------------------------------------------------
// CRUD request bodies
// ---------------------------------------------------------------------------

export interface TicketCreateRequest {
  title?: string;
  description?: string;
  topicId: number;
  subTopicId?: number | null;
  typeId?: number | null;
  priorityId?: number | null;
  department?: string | null;
  dueDate?: string | null;
  bkId?: string | null;
  name?: string | null;
  className?: string | null;
  level?: string | null;
  center?: string | null;
  requirements?: string | null;
  metadata?: string | null;
}

export interface TicketUpdateRequest {
  title?: string;
  description?: string;
  topicId?: number;
  subTopicId?: number;
  priorityId?: number;
  department?: string;
  dueDate?: string;
  bkId?: string;
  name?: string;
  className?: string;
  level?: string;
  center?: string;
  requirements?: string;
  metadata?: string;
}

// ---------------------------------------------------------------------------
// Status & assignment request bodies
// ---------------------------------------------------------------------------

export interface TicketStatusChangeRequest {
  toStatusId: number;
  note?: string;
}

export interface TicketAssignRequest {
  assigneeUserId?: number;
  assigneeRole?: string;
  note?: string;
}

// ---------------------------------------------------------------------------
// Comment types
// ---------------------------------------------------------------------------

export interface TicketComment {
  commentId: number;
  ticketId: number;
  commentText: string;
  createdByUserId: number;
  createdByName?: string;
  createdDate: string;
  updatedByUserId?: number;
  updatedDate?: string;
  isInternal: boolean;
}

export interface TicketCommentCreateRequest {
  commentText: string;
  isInternal?: boolean;
}

// ---------------------------------------------------------------------------
// History types
// ---------------------------------------------------------------------------

export interface TicketStatusHistory {
  historyId: number;
  ticketId: number;
  fromStatusId?: number;
  toStatusId: number;
  changedByUserId: number;
  changedByName?: string;
  changedDate: string;
  note?: string;
  fromStatusName?: string;
  toStatusName?: string;
}

export interface TicketAssignmentHistory {
  historyId: number;
  ticketId: number;
  fromAssigneeUserId?: number;
  toAssigneeUserId?: number;
  fromAssigneeRole?: string;
  toAssigneeRole?: string;
  changedByUserId: number;
  changedDate: string;
  note?: string;
  fromAssigneeName?: string;
  toAssigneeName?: string;
  changedByName?: string;
}

export interface TicketAudit {
  auditId: number;
  ticketId: number;
  action: string;
  detail?: string;
  performedByUserId: number;
  performedByName?: string;
  performedDate: string;
}

export interface TicketTimelineEvent {
  type: 'STATUS' | 'ASSIGNMENT' | 'COMMENT' | 'TAG' | 'AUDIT';
  description: string;
  occurredAt: string;
  performedBy: string;
}

export interface TicketStatistics {
  totalTickets: number;
  openTickets: number;
  closedTickets: number;
  ticketsByStatus: Record<number, number>;
  ticketsByPriority: Record<number, number>;
  ticketsByType: Record<number, number>;
  ticketsByDepartment: Record<string, number>;
  ticketsByTopic: Record<number, number>;
  ticketsByAssignee: Record<number, number>;
  ticketsByAssigneeRole: Record<string, number>;
  unassignedTickets: number;
  overdueTickets: number;
  /** Average time to close in hours. Null when no closed tickets exist. */
  averageTimeToClose: number | null;
  ticketsCreatedLast24Hours: number;
  ticketsUpdatedLast24Hours: number;
  /** Tickets that reached a closed/done status in the last 30 days. */
  ticketsResolvedLast30Days: number;
  /** Same count for the prior 30-day window — used for delta/trend. */
  ticketsResolvedPrevious30Days: number;
}

// ---------------------------------------------------------------------------
// Lookup / definition types
// ---------------------------------------------------------------------------

export interface TicketTopic {
  topicId: number;
  name: string;
  description?: string;
  displayOrder?: number;
  active: boolean;
}

export interface TicketSubTopic {
  subTopicId: number;
  topicId: number;
  name: string;
  description?: string;
  displayOrder?: number;
  active: boolean;
}

export interface TicketTypeDef {
  typeId: number;
  code: string;
  name: string;
  description?: string;
  displayOrder?: number;
  active: boolean;
}

export interface TicketStatusDef {
  statusId: number;
  code: string;
  name: string;
  description?: string;
  displayOrder?: number;
  active: boolean;
}

export interface TicketStatusTransition {
  transitionId: number;
  fromStatusId: number;
  toStatusId: number;
  description?: string;
  active: boolean;
}

export interface TicketPriorityDef {
  priorityId: number;
  code: string;
  name: string;
  description?: string;
  displayOrder?: number;
  active: boolean;
}

export interface TicketTagDef {
  tagId: number;
  code: string;
  name: string;
  description?: string;
  color?: string;
  displayOrder?: number;
  active: boolean;
}

export interface TicketTag {
  ticketTagId: number;
  ticketId: number;
  tagId: number;
  addedByUserId?: number;
  addedDate: string;
  tagCode?: string;
  tagName?: string;
}

export interface TicketWatch {
  watchId: number;
  ticketId: number;
  userId: number;
  createdDate: string;
  userName?: string;
}

// ---------------------------------------------------------------------------
// Student registration context — used to auto-populate dynamic form fields
// ---------------------------------------------------------------------------

/**
 * Subset of student registration data returned by the BKID lookup endpoint.
 * Used to pre-fill Name, Center, Level, and Class Name in the Create Ticket
 * form when the user enters a valid BKID.
 */
export interface StudentRegistrationInfo {
  bkId: string;
  name?: string;
  className?: string;
  /** Level code, e.g. "L1" – "L6". */
  level?: string;
  center?: string;
}
