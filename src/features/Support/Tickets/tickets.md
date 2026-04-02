# Tickets Feature — Implementation Requirements & Task Plan

> **Last updated:** 2026-03-04
> **Related:** [tms.md](tms.md) (backend Ticket Management System plan)

This document specifies the **front-end (gc-ui)** requirements, gap analysis, task breakdown, refactoring recommendations, and UX improvement suggestions for implementing the Tickets feature aligned with the TMS backend plan. All Phase 0–5 tasks and all accessibility items are now complete except the deferred file-attachment work (T5.4 / UX21) and the legacy Support page deprecation (7.8).

---

## Table of Contents

1. [Current State & Gap Analysis](#1-current-state--gap-analysis)
2. [Functional Requirements](#2-functional-requirements)
3. [Role-Based Access Control (RBAC)](#3-role-based-access-control-rbac)
4. [API Integration Layer](#4-api-integration-layer)
5. [Type & Interface Changes](#5-type--interface-changes)
6. [Task Breakdown](#6-task-breakdown)
7. [Refactoring Recommendations](#7-refactoring-recommendations)
8. [UX & Feature Improvement Suggestions](#8-ux--feature-improvement-suggestions)
9. [Open Questions & Decisions](#9-open-questions--decisions)

---

## 1. Current State & Gap Analysis

### 1.1. Current file structure

```
src/features/Support/
├── index.tsx                                   # Legacy Support/Inquiry form (kept, deprecation pending 7.8)
├── styles.ts
├── temp.tsx
├── Inquiries/
│   ├── index.tsx                               # DataGrid-based inquiry list (legacy)
│   └── styles.ts
└── Tickets/
    ├── index.tsx                               # Slim layout: tabs, data coordination, RBAC
    ├── styles.ts
    ├── config/
    │   └── ticketFormSchema.ts                 # Dynamic field schema per topic/sub-topic; SubTopicDefaults + DEFAULTS map
    ├── AllTickets/
    │   └── index.tsx                           # Admin-scoped ticket list with bulk actions, assign, status, cancel
    ├── MyTickets/
    │   └── index.tsx                           # User-scoped ticket list (created + assigned)
    ├── TicketTracker/
    │   └── index.tsx                           # Charts/analytics + KPI dashboard
    ├── CreateTicket/
    │   └── CreateTicketDialog.tsx              # Create form with dynamic fields, type/priority auto-set
    ├── TicketDetails/
    │   ├── index.tsx                           # Details modal (editable); tags, watchers, related
    │   ├── TicketComments.tsx                  # Comment list + add/edit form
    │   ├── TicketStatusHistory.tsx             # Status change history
    │   ├── TicketAssignmentHistory.tsx         # Assignment history
    │   ├── TicketTimeline.tsx                  # Unified activity timeline
    │   ├── TicketWatchers.tsx                  # Watchers list + watch/unwatch
    │   └── TicketRelated.tsx                   # Related tickets (same BKID / topic / requester)
    ├── TicketFilters/
    │   ├── index.tsx                           # Filter bar (topics, sub-topics, type, priority, date, search)
    │   └── ticketFiltersConfig.ts              # Minimal / empty (API-driven; hardcoded arrays removed)
    ├── TicketAccordion/
    │   ├── index.tsx                           # Reusable ticket card with SLA timer, tags, copy-to-clipboard
    │   └── TicketAccordionSkeleton.tsx         # Loading skeleton matching accordion layout
    ├── TicketEmptyState/
    │   └── index.tsx                           # Empty state with illustration + Create Ticket CTA
    ├── StatusIndicators/
    │   └── CircleIndicators.tsx                # Status count circles
    ├── StatusChip/
    │   ├── StatusChip.tsx
    │   └── statusUtils.ts
    ├── PriorityChip/
    │   ├── PriorityChip.tsx
    │   └── priorityUtils.ts
    └── hooks/
        ├── useTickets.ts                       # React Query hooks: useTickets, useCreateTicket, useChangeStatus, useChangeAssignment
        ├── useTicketFilters.ts                 # Shared filter/sort logic (used by AllTickets + MyTickets)
        └── useTicketLookups.ts                 # Hooks for lookup data: useTopics, useSubTopics, useTypes, usePriorities, etc.
```

Common files added alongside the feature:

```
src/common/
├── hooks/
│   └── useUserRole.ts                          # Returns { role, userId, regionId, centerId, department, isAdmin, isRgc, isCgc, isGc }
├── components/
│   └── SnackbarProvider/
│       └── index.tsx                           # Shared toast/snackbar context provider
├── util/
│   └── exportUtils.ts                          # CSV/Excel export helper (used by AllTickets export)
└── types/
    └── ticket.ts                               # All ticket-related interfaces (TicketDetails, TicketCreateRequest, etc.)
```

API modules added:

```
src/api/
├── config/
│   └── axiosInstance.ts                        # Shared axios instance with auth Bearer interceptor
└── tickets/
    ├── ticketsApi.ts                           # Core CRUD: fetchTickets, createTicket, updateTicket, fetchTicketById
    ├── ticketLookupsApi.ts                     # Lookups: topics, sub-topics, types, statuses, priorities, transitions
    ├── ticketActionsApi.ts                     # Actions: changeStatus, changeAssignee, comments, history, timeline
    └── ticketTagsWatchersApi.ts                # Tags and watchers CRUD
```

### 1.2. Gaps identified

| # | Gap | Resolution |
|---|-----|------------|
| ~~G1~~ ✅ | **No real API calls** | All CRUD operations wired to REST API. React Query hooks (`useTickets`, `useCreateTicket`, `useChangeStatus`, `useChangeAssignment`) replace local state management. |
| ~~G2~~ ✅ | **Hardcoded topics/subtopics** | Hardcoded arrays removed. Topics/sub-topics fetched dynamically via `useTopics()` / `useSubTopics(topicId)` in `useTicketLookups.ts`. |
| ~~G3~~ ✅ | **Hardcoded assignees** | `assigneesList` removed. Assignable users fetched from API with search/autocomplete in Assign Ticket dialog. |
| ~~G4~~ ✅ | **Hardcoded status transitions** | `getAvailableStatusOptions()` removed. Allowed transitions fetched from `GET /api/v1/gc/ticket-statuses/{statusId}/transitions` when opening the Update Status dialog. |
| ~~G5~~ ✅ | **No role-based or department-based visibility** | Full RBAC implemented via `useUserRole()` hook. IT-admins see all; RGCs scope by region + department; CGCs/GCs scope by center + department; regular users see own created + assigned. |
| ~~G6~~ ✅ | **No comments** | Full comment system in `TicketDetails/TicketComments.tsx`: add, edit, internal-only flag (admin/rgc/cgc/gc only). |
| ~~G7~~ ✅ | **No tags** | Tag add/remove implemented in `TicketDetails/index.tsx` with tag definitions from API. Tags displayed as chips in accordion + details. |
| ~~G8~~ ✅ | **No watchers** | Watch/unwatch implemented in `TicketDetails/TicketWatchers.tsx`. Current user can self-watch; admins can add others. |
| ~~G9~~ ✅ | **No audit/history** | Status history (`TicketStatusHistory.tsx`), assignment history (`TicketAssignmentHistory.tsx`), and unified timeline (`TicketTimeline.tsx`) all implemented. |
| ~~G10~~ ✅ | **No ticket type support** | Type selection in create form (auto-set by sub-topic, editable by it-admin/rgc only). Type filter added to `TicketFilters`. Type displayed in accordion and details. |
| ~~G11~~ ✅ | **No priority selection in create form** | Priority selection added (auto-set by sub-topic, editable by it-admin/rgc only). Priority filter added. Priority chip displayed throughout. |
| ~~G12~~ ✅ | **No pagination/search** | Server-side pagination with page size selector. Debounced search by ticket number/title wired to API `search` query param. |
| ~~G13~~ ✅ | **`Tickets/index.tsx` is monolithic** | Split into `CreateTicketDialog`, `CircleIndicators`, `TicketDetails/*`, `hooks/*`, `config/ticketFormSchema.ts`. Main file is now slim layout + coordination. |
| ~~G14~~ ✅ | **Sorting bug** | Fixed: `'complete'` → `'done'` (lowercase of `DONE` enum) in sort comparator. |
| G15 _(deferred)_ | **No file attachment support** | Photo upload removed from create form. Tracked as UX21 — pending backend file upload endpoint definition. |
| G16 _(open)_ | **Legacy Support page coexistence** | Old `Support/index.tsx` still exists. Deprecation/migration not yet done (see 7.8). |

---

## 2. Functional Requirements

### 2.1. All authenticated users can

- **Create a ticket** with:
  - Title (auto-generated or manual)
  - Description / comment (required)
  - Topic (required, fetched from API)
  - Sub-topic (required, fetched dynamically based on selected topic)
  - Type (optional: SUPPORT, ISSUE, REQUEST, OTHER)
  - Priority (optional: LOW, MEDIUM, HIGH, URGENT)
  - Department (optional)
  - Due date (optional)
  - Registration/balak context: BKID, Name, Class Name, Level, Center, Requirements (conditionally required based on topic)

- **View "My Tickets"** — tickets where the logged-in user is either:
  - The **requester** (`requesterUserId` = current user)
  - The **assignee** (`assigneeUserId` = current user)

- **View ticket details** — read full ticket information, comments, status history, and activity timeline.

- **Add comments** to tickets they have access to.


- **Watch/unwatch tickets** — opt in to follow a ticket's updates.

### 2.2. Privileged users (IT-admins, RGCs, CGCs, GCs) can

- **View tickets in scope** — see the "All Tickets" tab filtered by their role scope (see §3).

- **Assign tickets** to specific users or roles.

- **Change ticket status** — only allowed transitions per server-validated transition rules.

- **Cancel tickets** — with a mandatory cancellation note.

- **Add internal comments** — comments visible only to support/admin users (`is_internal = true`).

- **Manage tags** — add/remove tags on tickets.

### 2.3. Filtering & search

The ticket list views must support filtering by:

| Filter | Type | Notes |
|--------|------|-------|
| Status | Multi-select | Default: `NEW` for All Tickets |
| Topic | Multi-select | Dynamically loaded |
| Sub-topic | Multi-select | Dependent on selected topic(s) |
| Type | Multi-select | SUPPORT, ISSUE, REQUEST, OTHER |
| Priority | Multi-select | LOW, MEDIUM, HIGH, URGENT |
| Assignee | Search/select | User search |
| Creator | Search/select | User search |
| Department | Select | Auto-applied to match user's department for non-admin roles; IT-admins can filter by any department |
| Date range | Date picker | Created from/to |
| Ticket number/title | Text search | Free-text search |

### 2.4. Dynamic Form Fields by Topic / Sub-topic

The Create Ticket form shows **additional context fields** depending on which topic and sub-topic the user selects. These extra fields **do not affect the ticket type** (`typeId`) — the ticket type remains as the user explicitly selects (SUPPORT / ISSUE / REQUEST / OTHER).

#### Storage strategy

Dynamic context fields fall into two buckets at submit time:

**Direct fields** — `bkId`, `name`, `className`, `level`, `center` — have dedicated columns on the backend `GcTicketCreateRequest` DTO. `handleCreateTicket` in `Tickets/index.tsx` extracts these from `dynamicFields` using a `DIRECT_FIELDS` set and sends them as top-level request fields. They are **never serialised into `metadata`**.

**Metadata-only fields** — all remaining dynamic fields that have no dedicated backend column — are serialised as `JSON.stringify(remainingDynamic)` into the `metadata` string field. `metadata` is forwarded by the backend to the `metadata` column on `gc_ticket`.

```json
// Example metadata payload for a "Gujarati Admin Web App → Book Distribution" ticket
// (bkId, name, level, center are sent as dedicated fields — not included here)
{
  "issueDescription": "Student never received their book for the current semester.",
  "aglReceived": "yes"
}
```

```json
// Example metadata payload for a "Password Reset → Karyakar Password" ticket
{
  "bapsId": "BAPS-98765"
}
```

When displaying a ticket (Ticket Details modal or edit form), the UI reads the stored topic/sub-topic names, looks up the field schema (see T2.11), and renders each key-value pair as a labelled row. Direct fields (`bkId`, `name`, etc.) are read from the top-level `TicketDetails` fields; metadata-only fields are parsed from `ticket.metadata`.

#### Field matrix

The columns below describe:
- **Extra Fields** — the additional inputs that appear in the Create Ticket form (and are shown in Ticket Details).
- **Required** — ✅ = required; ⬜ = optional.
- **Attachment** — whether a file upload should be offered.
- **Routing** — the team/group responsible for resolving the ticket.

| Topic | Sub-topic | Extra Fields | Required | Attachment | Routing / Notes |
|-------|-----------|--------------|----------|------------|------------------|
| **Password Reset** | Karyakar Password | `bapsId` (BAPS ID of the user) | ✅ | — | **NA IT team** — resolved via the NA IT password reset portal |
| **Password Reset** | Azure Profile Issue | `bapsId` (BAPS ID of the user) | ✅ | — | **NA IT team** — resolved via the NA IT password reset portal |
| **Resource Access Issues** | SharePoint Files Access Issue | `accessRole` (what role/access is needed) | ✅ | ⬜ (role justification doc) | **Nikunj Bhai team** — role-based SharePoint access |
| **Resource Access Issues** | Gujarati Admin Web Access Issue | `accessRole` (what role/access is needed) | ✅ | — | **Nikunj Bhai team** — role-based SharePoint / web access |
| **Student Transfer** | Level Transfer | `bkId`, `name`, `className`, `currentLevel`, `requestedLevel`, `center` | ✅ all | — | **GUJ IT TEAM** |
| **Student Transfer** | Center Transfer | `bkId`, `name`, `className`, `level`, `currentCenter`, `requestedCenter` | ✅ all | — | **GUJ IT TEAM** — profile-based; driven by BKMS transfer |
| **Student Transfer** | Region Transfer | `bkId`, `name`, `className`, `level`, `center`, `currentRegion`, `requestedRegion` | ✅ all | — | **GUJ IT TEAM** — profile-based; driven by BKMS transfer |
| **Gujarati Admin Web App** | Attendance | `bkId`, `name`, `className`, `level`, `center`, `issueDescription` | ✅ all | — | **GUJ IT TEAM** — role-based access issue |
| **Gujarati Admin Web App** | Grades | `bkId`, `name`, `className`, `level`, `center`, `issueDescription`, `actionType` (`Update` \| `Insert`) | ✅ all | — | **GUJ IT TEAM** |
| **Gujarati Admin Web App** | Registration | `bkId`, `name`, `className`, `level`, `center`, `issueDescription` | ✅ all | — | **GUJ IT TEAM** |
| **Gujarati Admin Web App** | Book Distribution | `bkId`, `name`, `level`, `center`, `issueDescription`, `aglReceived` (`yes` \| `no`) | ✅ all | ⬜ (AGl receipt photo) | **GUJ IT TEAM** |
| **Gujarati Admin Web App** | Reports | `bkId`, `name`, `issueDescription` | ✅ all | — | **GUJ IT TEAM** — person-level info |
| **Gujarati Admin Web App** | Support | `bkId`, `name`, `issueDescription` | ✅ all | — | **GUJ IT TEAM** |
| **Gujarati Admin Web App** | Training | `bkId`, `name`, `issueDescription` | ✅ all | — | **GUJ IT TEAM** |
| **Gujarati Admin Web App** | Role Based Access | `bkId`, `name`, `issueDescription`, `accessIssueType` (`Not able to Edit` \| `Not able to See`) | ✅ all | — | **GUJ IT TEAM** |
| **Others** | (any) | — standard fields only — | — | — | Anyone can open for others |

#### Field definitions (for schema config)

| Field Key | Label | Input Type | Notes |
|-----------|-------|------------|-------|
| `bkId` | BKID | Text | Student/person BAPS ID |
| `bapsId` | BAPS ID | Text | User's BAPS ID (for auth-related issues) |
| `name` | Name | Text | Full name of student/person |
| `className` | Class Name | Text | Gujarati class name |
| `level` | Level | Select (L1–L6) | Current enrolment level |
| `center` | Center | Text / Select | Center name |
| `currentLevel` | Current Level | Select (L1–L6) | Before transfer |
| `requestedLevel` | Requested Level | Select (L1–L6) | Target level |
| `currentCenter` | Current Center | Text / Select | Before transfer |
| `requestedCenter` | Requested Center | Text / Select | Target center |
| `currentRegion` | Current Region | Text / Select | Before transfer |
| `requestedRegion` | Requested Region | Text / Select | Target region |
| `issueDescription` | Issue Description | Textarea | Detailed description of the problem |
| `accessRole` | Access Role Needed | Text | Description of the role/permission required |
| `actionType` | Action Type | Select (`Update` \| `Insert`) | For Grades sub-topic |
| `aglReceived` | AGL Received? | Select (`Yes` \| `No`) | For Book Distribution sub-topic |
| `accessIssueType` | Access Issue Type | Select (`Not able to Edit` \| `Not able to See`) | For Role Based Access sub-topic |

#### Read-back / display

When rendering a ticket in the **Ticket Details modal** or **edit form**, the UI must:
1. Look up the field schema for the ticket's `topicName` + `subTopicName` using the shared `ticketFormSchema` config (see T2.11).
2. Parse `ticket.metadata` (JSON string) into an object.
3. Render each field defined in the schema as a labelled row (view mode) or input (edit mode), reading the value from the parsed metadata object.
4. On save, re-serialise all metadata fields back to a JSON string and include as `metadata` in the `TicketUpdateRequest`.

---

## 3. Role-Based Access Control (RBAC)

### 3.1. Role definitions

| Role | Code | Ticket Visibility Scope |
|------|------|-------------------------|
| IT Admin | `it-admin` | **All tickets** across all regions, centers, and departments |
| Regional GC (RGC) | `rgc` | Tickets where `center` belongs to the user's **region** **AND** `department` matches the user's department — plus any ticket directly assigned to them |
| Center GC (CGC) | `cgc` | Tickets where `center` matches the user's **center(s)** **AND** `department` matches the user's department — plus any ticket directly assigned to them |
| GC | `gc` | Tickets where `center` matches the user's **center(s)** **AND** `department` matches the user's department — plus any ticket directly assigned to them |
| Regular User | `*` | Only tickets created by them **or** assigned to them (department-scoped: created tickets only visible if `department` matches the user's department; assigned tickets are always visible regardless of department) |

> **Department rule:** Except for IT-admins, users must **not** see tickets whose `department` differs from their own — unless the ticket is directly assigned to them (`assigneeUserId` = current user). This ensures cross-department tickets assigned to a specific user remain visible to that assignee.

### 3.2. Implementation approach

1. **Tab visibility:**
   - "My Tickets" tab → visible to **all** authenticated users.
   - "All Tickets" tab → visible to `it-admin`, `rgc`, `cgc`, `gc` roles.
   - "Ticket Tracker" tab → visible to `it-admin`, `rgc`, `cgc`, `gc` roles (analytics).

2. **Data scoping (API query parameters):**
   - My Tickets: `GET /api/v1/gc/tickets?requesterUserId={userId}&department={userDepartment}` merged with `GET /api/v1/gc/tickets?assigneeUserId={userId}` (assigned tickets are **not** department-filtered — the assignee always sees their own assignments regardless of department).
   - All Tickets for IT-admin: `GET /api/v1/gc/tickets` (no scope filter, no department filter).
   - All Tickets for RGC: `GET /api/v1/gc/tickets?regionId={userRegionId}&department={userDepartment}`.
   - All Tickets for CGC/GC: `GET /api/v1/gc/tickets?centerId={userCenterId}&department={userDepartment}`.

   > **Note:** For non-admin roles the `department` parameter restricts results to only tickets matching the user's department. Tickets assigned directly to the user (`assigneeUserId`) bypass the department filter so cross-department assignments remain visible.

3. **Action permissions:**
   - Assign ticket: `it-admin`, `rgc`, `cgc`, `gc` only.
   - Change status: `it-admin`, `rgc`, `cgc`, `gc` and current assignee.
   - Cancel ticket: `it-admin`, `rgc`, `cgc`, `gc` and ticket requester.
   - Add internal comment: `it-admin`, `rgc`, `cgc`, `gc` only.
   - Manage tags: `it-admin`, `rgc`, `cgc`, `gc` only.

4. **Use existing utilities:**
   - `useUserRole()` hook from `src/common/hooks/useUserRole.ts` — returns `{ role, userId, regionId, centerId, department, isAdmin, isRgc, isCgc, isGc }`. All ticket components use this for role checks and data scoping.
   - `getUserProfile()` selector from `src/redux/userSlice.js` is used internally by `useUserRole` to read the Redux store; ticket components do not call it directly.

---

## 4. API Integration Layer

### 4.1. New API module

Create a new API service module: `src/api/tickets/ticketsApi.ts`

> **Base URL:** The existing API base is `API_URL = 'https://bk-pro.baps.dev/api/v1/'` (see `src/api/config/constants.js`). The TMS endpoints use the `gc/tickets` path segment under this base. This document uses: `TICKETS_API_URL = API_URL + 'gc/tickets'`, which resolves to `/api/v1/gc/tickets`.

### 4.2. Endpoint mapping

| UI Action | HTTP Method | Endpoint | Request DTO | Response DTO |
|-----------|-------------|----------|-------------|--------------|
| List/search tickets | `GET` | `/api/v1/gc/tickets?{filters}` | Query params | `Page<TicketSummary>` |
| Get ticket by ID | `GET` | `/api/v1/gc/tickets/{ticketId}` | — | `TicketDetails` |
| Get ticket by number | `GET` | `/api/v1/gc/tickets/by-number/{num}` | — | `TicketDetails` |
| Create ticket | `POST` | `/api/v1/gc/tickets` | `TicketCreateRequest` | `TicketDetails` |
| Update ticket | `PUT` | `/api/v1/gc/tickets/{ticketId}` | `TicketUpdateRequest` | `TicketDetails` |
| Change status | `POST` | `/api/v1/gc/tickets/{id}/status` | `{ toStatusId, note? }` | `TicketDetails` |
| Get status history | `GET` | `/api/v1/gc/tickets/{id}/status-history` | — | `StatusHistory[]` |
| Change assignee | `POST` | `/api/v1/gc/tickets/{id}/assignee` | `{ assigneeUserId?, assigneeRole?, note? }` | `TicketDetails` |
| Get assignment history | `GET` | `/api/v1/gc/tickets/{id}/assignment-history` | — | `AssignmentHistory[]` |
| List comments | `GET` | `/api/v1/gc/tickets/{id}/comments` | — | `TicketComment[]` |
| Add comment | `POST` | `/api/v1/gc/tickets/{id}/comments` | `{ commentText, isInternal? }` | `TicketComment` |
| Update comment | `PUT` | `/api/v1/gc/tickets/{id}/comments/{cId}` | `{ commentText, isInternal? }` | `TicketComment` |
| List tags on ticket | `GET` | `/api/v1/gc/tickets/{id}/tags` | — | `TicketTag[]` |
| Add tag | `POST` | `/api/v1/gc/tickets/{id}/tags` | `{ tagId }` | `TicketTag[]` |
| Remove tag | `DELETE` | `/api/v1/gc/tickets/{id}/tags/{tagId}` | — | `TicketTag[]` |
| List watchers | `GET` | `/api/v1/gc/tickets/{id}/watchers` | — | `TicketWatch[]` |
| Add watcher | `POST` | `/api/v1/gc/tickets/{id}/watchers` | `{ userId? }` | `TicketWatch[]` |
| Remove watcher | `DELETE` | `/api/v1/gc/tickets/{id}/watchers/{userId}` | — | `TicketWatch[]` |
| Get audit log | `GET` | `/api/v1/gc/tickets/{id}/audit` | — | `TicketAudit[]` |
| Get timeline | `GET` | `/api/v1/gc/tickets/{id}/timeline` | — | `TimelineEvent[]` |

### 4.3. Lookup endpoints

| Data | HTTP Method | Endpoint | Response |
|------|-------------|----------|----------|
| Topics | `GET` | `/api/v1/gc/ticket-topics?active=true` | `TicketTopic[]` |
| Sub-topics for topic | `GET` | `/api/v1/gc/ticket-topics/{topicId}/sub-topics?active=true` | `TicketSubTopic[]` |
| Types | `GET` | `/api/v1/gc/ticket-types?active=true` | `TicketTypeDef[]` |
| Statuses | `GET` | `/api/v1/gc/ticket-statuses?active=true` | `TicketStatusDef[]` |
| Status transitions | `GET` | `/api/v1/gc/ticket-statuses/{statusId}/transitions` | `TicketStatusTransition[]` |
| Priorities | `GET` | `/api/v1/gc/ticket-priorities?active=true` | `TicketPriorityDef[]` |
| Tag definitions | `GET` | `/api/v1/gc/ticket-tags?active=true` | `TicketTagDef[]` |
| Assignable users | `GET` | `/api/v1/gc/users?search={query}` | `GcUser[]` |

---

## 5. Type & Interface Changes

### 5.1. Update `src/common/types/enums.ts`

No changes needed — `TicketStatus`, `TicketPriority`, `TicketType` are already defined correctly.

### 5.2. `src/common/types/ticket.ts` ✅

All ticket-related interfaces live in a dedicated `src/common/types/ticket.ts` file (migrated from `types.ts`). The `rating` field has been removed from `TicketDetails`. The `TicketCreateRequest` includes dedicated direct fields for BKID/registration context alongside `metadata` for any remaining dynamic fields:

```typescript
export interface TicketCreateRequest {
  title?: string;
  description?: string;
  topicId: number;
  subTopicId?: number;
  typeId?: number;
  priorityId?: number;
  department?: string;
  dueDate?: string;
  // Direct fields — extracted from dynamicFields at submit time (never sent in metadata):
  bkId?: string;        // ⚠️ string on frontend; Integer on GcTicketCreateRequest (fix deferred)
  name?: string;
  className?: string;
  level?: string;
  center?: string;
  requirements?: string;
  // Remaining metadata-only dynamic fields serialised as JSON string:
  metadata?: string;
}

export interface TicketUpdateRequest {
  title?: string;
  description?: string;
  topicId?: number;
  subTopicId?: number;
  priorityId?: number;
  department?: string;
  dueDate?: string;
  /** See TicketCreateRequest.metadata for format. */
  metadata?: string;
}

export interface TicketStatusChangeRequest {
  toStatusId: number;
  note?: string;
}

export interface TicketAssignRequest {
  assigneeUserId?: number;
  assigneeRole?: string;
  note?: string;
}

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
```

---

## 6. Task Breakdown

Tasks are organized into 5 phases. Each task is small, independent, and testable. Dependencies are noted where they exist.

### Phase 0 — Refactoring & Cleanup (Prerequisite)

| Task | Description | Files | Test Criteria | Est. |
|------|-------------|-------|---------------|------|
| ~~**T0.1**~~ ✅ | **Extract `CreateTicketDialog` component** — Move the create ticket modal (~150 lines of JSX + form state + validation) from `Tickets/index.tsx` into a new `src/features/Support/Tickets/CreateTicket/CreateTicketDialog.tsx` component. Pass `open`, `onClose`, `onSubmit` as props. | `Tickets/index.tsx`, new `CreateTicket/CreateTicketDialog.tsx` | Dialog opens/closes correctly; form validation works; ticket is created when submitted. | S |
| ~~**T0.2**~~ ✅ | **Extract `CircleIndicators` component** — Move the status count circles into `src/features/Support/Tickets/StatusIndicators/CircleIndicators.tsx`. Accept `newCount`, `openCount`, `closedCount` as props. | `Tickets/index.tsx`, new `StatusIndicators/CircleIndicators.tsx` | Counts display correctly; responsive layout preserved. | XS |
| ~~**T0.3**~~ N/A | **Extract `QuickActions` sidebar component** — Move the button panel (Open new ticket, Password reset, MFA reset, etc.) into `src/features/Support/Tickets/QuickActions/QuickActions.tsx`. | `Tickets/index.tsx`, new `QuickActions/QuickActions.tsx` | All buttons render; click handlers fire correctly. | XS |
| ~~**T0.4**~~ ✅ | **Remove all ticket rating/unrated logic** — Remove the `rating` field from `TicketDetails` interface in `types.ts`. Remove the `UnratedTicketDialog` modal, `handleRatingChange`, `onRatingChange` props, `calculateSatisfactionScore()`, the `Speedometer` satisfaction widget from `TicketTracker`, `showRating` / `Rating` components from `TicketAccordion` and `MyTickets`, the unrated-ticket gate in `handleOpenNewTicket`, and the `rating` field from `ticketDatatemp` mock data. Remove the `unratedModalOpen` / `unratedTicketId` state variables from `Tickets/index.tsx`. | `Tickets/index.tsx`, `MyTickets/index.tsx`, `AllTickets/index.tsx`, `TicketAccordion/index.tsx`, `TicketTracker/index.tsx`, `src/common/types/types.ts` | No compile errors; no references to `rating` in any ticket component; new ticket creation no longer blocked by unrated tickets; `Speedometer` satisfaction widget removed from Ticket Tracker. | XS |
| ~~**T0.5**~~ ✅ | **Fix sorting status bug** — In `MyTickets/index.tsx` and `AllTickets/index.tsx`, `getPriority()` uses `'complete'` but the actual status is `'DONE'`. Fix to `'done'`. | `MyTickets/index.tsx`, `AllTickets/index.tsx` | Tickets with status DONE sort into the "completed" priority group. | XS |
| ~~**T0.6**~~ ✅ | **Remove duplicate `optionsForTopic`** — Delete the hardcoded array in `Support/index.tsx` and import from `ticketFiltersConfig.ts` (or prepare to replace both with API data in T1.2). | `Support/index.tsx`, `ticketFiltersConfig.ts` | No duplicate topic definitions; filters and forms use the same source. | XS |
| ~~**T0.7**~~ ✅ | **Remove `ticketDatatemp` mock data** — Delete the exported mock array from `Tickets/index.tsx`. Prepare for API-driven data loading. Replace `useState(ticketDatatemp)` with `useState([])`. | `Tickets/index.tsx` | Page loads with empty state or loading spinner; no compile errors. | XS |
| ~~**T0.8**~~ ✅ | **Extract shared filter/sort logic into a custom hook** — Create `useTicketFilters(tickets)` hook that encapsulates `selectedTopics`, `selectedSubTopics`, `selectedStatuses`, filter logic, and sort logic shared between `MyTickets` and `AllTickets`. | New `hooks/useTicketFilters.ts`, `MyTickets/index.tsx`, `AllTickets/index.tsx` | Both tabs use the same hook; filtering and sorting behavior is identical. | S |

### Phase 1 — API Foundation & Data Loading

| Task | Description | Files | Test Criteria | Deps |
|------|-------------|-------|---------------|------|
| ~~**T1.1**~~ ✅ | **Create `ticketsApi.ts` — core CRUD endpoints** — Implement `fetchTickets(filters)`, `fetchTicketById(id)`, `createTicket(req)`, `updateTicket(id, req)` functions. Follow the auth pattern from `supportAPI.ts` (axios + Bearer token). | New `src/api/tickets/ticketsApi.ts` | Functions compile; manual test with backend returns expected data; error handling works. | — |
| ~~**T1.2**~~ ✅ | **Create `ticketLookupsApi.ts` — lookup endpoints** — Implement `fetchTopics()`, `fetchSubTopics(topicId)`, `fetchTypes()`, `fetchStatuses()`, `fetchPriorities()`, `fetchStatusTransitions(statusId)`. | New `src/api/tickets/ticketLookupsApi.ts` | Lookups return arrays of expected shape; empty arrays on error. | — |
| ~~**T1.3**~~ ✅ | **Create `ticketActionsApi.ts` — status, assignment, comment endpoints** — Implement `changeStatus(ticketId, req)`, `changeAssignee(ticketId, req)`, `fetchComments(ticketId)`, `addComment(ticketId, req)`, `updateComment(ticketId, commentId, req)`, `fetchStatusHistory(ticketId)`, `fetchAssignmentHistory(ticketId)`, `fetchAuditLog(ticketId)`, `fetchTimeline(ticketId)`. | New `src/api/tickets/ticketActionsApi.ts` | Functions compile; manual test returns expected data. | — |
| ~~**T1.4**~~ ✅ | **Create `ticketTagsWatchersApi.ts` — tag and watcher endpoints** — Implement `fetchTags(ticketId)`, `addTag(ticketId, tagId)`, `removeTag(ticketId, tagId)`, `fetchTagDefinitions()`, `fetchWatchers(ticketId)`, `addWatcher(ticketId, userId?)`, `removeWatcher(ticketId, userId)`. | New `src/api/tickets/ticketTagsWatchersApi.ts` | Functions compile; manual test returns expected data. | — |
| ~~**T1.5**~~ ✅ | **Wire ticket list to `GET /api/v1/gc/tickets`** — Replace local state in `Tickets/index.tsx` with an `useEffect` call to `fetchTickets()`. Add loading/error states. | `Tickets/index.tsx` | Ticket list loads from API; loading spinner shows; error message shows on failure. | T0.7, T1.1 |
| ~~**T1.6**~~ ✅ | **Replace hardcoded topics/subtopics with API data** — Fetch topics in `CreateTicketDialog` and `TicketFilters` using `fetchTopics()`. Fetch subtopics on topic selection using `fetchSubTopics(topicId)`. Remove `optionsForTopic` from `ticketFiltersConfig.ts`. | `CreateTicketDialog.tsx`, `TicketFilters/index.tsx`, `ticketFiltersConfig.ts` | Topics load dynamically; subtopics update when topic changes; old hardcoded data removed. | T0.1, T0.6, T1.2 |
| ~~**T1.7**~~ ✅ | **Replace hardcoded assignees with user search** — In `AllTickets/index.tsx`, replace `assigneesList` with a call to fetch assignable users. Add a search/autocomplete input in the Assign Ticket dialog. | `AllTickets/index.tsx` | Assignee list loads from API; search filters results; selection works. | T1.2 |
| ~~**T1.8**~~ ✅ | **Replace hardcoded status transitions with API data** — Fetch allowed transitions from the API when opening the Update Status dialog. Replace `getAvailableStatusOptions()` switch statement. | `AllTickets/index.tsx` | Status options are dynamically loaded; only valid transitions shown. | T1.2 |

### Phase 2 — Core CRUD & Ticket Lifecycle

| Task | Description | Files | Test Criteria | Deps |
|------|-------------|-------|---------------|------|
| ~~**T2.11**~~ ✅ | **Create `ticketFormSchema.ts` — dynamic field config** — Create a single source-of-truth config file mapping `{ topicName, subTopicName }` → `FieldConfig[]`. Each `FieldConfig` describes: `{ key, label, inputType, required, options? }` (see §2.4 field matrix and field definitions). This module is imported by both `CreateTicketDialog` (to render form inputs) and `TicketDetails` (to render read-back display). **The ticket `typeId` is never set by this mapping** — ticket type remains the user's explicit selection. | New `src/features/Support/Tickets/config/ticketFormSchema.ts` | Schema covers all topic/sub-topic combinations from §2.4; FieldConfig shape is complete and typed; no coupling to ticket type. | — |
| ~~**T5.8**~~ ✅ | **Add toast/snackbar notifications** — Show success/error notifications for create, update, assign, status change, and comment actions. _(Promoted from Phase 5 — must exist before any mutation task below.)_ | Shared snackbar component or context | Toast appears on success; error toast on failure; auto-dismiss after timeout. | — |
| ~~**T2.1**~~ ✅ | **Wire Create Ticket to `POST /api/v1/gc/tickets`** — On form submit, call `createTicket()` API. Handle success (close dialog, refresh list, show toast) and error (show error message). | `CreateTicketDialog.tsx` | Ticket created in backend; appears in list after refresh; error shows on failure. | T0.1, T1.1, T1.5, T1.6 |
| ~~**T2.2**~~ ✅ | **Add title field to Create Ticket form** — Add a required title text field. | `CreateTicketDialog.tsx` | Title field appears; required validation blocks submission if empty; title saved. | T0.1, T2.1 |
| ~~**T2.3**~~ ✅ | **Add type selection to Create Ticket form** — Add a dropdown for ticket type (SUPPORT, ISSUE, REQUEST, OTHER). Fetch type options from API. | `CreateTicketDialog.tsx` | Type dropdown shows API values; selected type included in create request. | T0.1, T1.2, T2.1 |
| ~~**T2.4**~~ ✅ | **Add priority selection to Create Ticket form** — Add a dropdown for priority (LOW, MEDIUM, HIGH, URGENT). Fetch priority options from API. | `CreateTicketDialog.tsx` | Priority dropdown shows API values; selected priority included in create request. | T0.1, T1.2, T2.1 |
| ~~**T2.5**~~ ✅ | **Add due date picker to Create Ticket form** — Add a date picker for optional due date. | `CreateTicketDialog.tsx` | Date picker works; selected date included in create request. | T0.1, T2.1 |
| ~~**T2.12**~~ ✅ | **Implement dynamic/conditional fields in `CreateTicketDialog`** — When the user selects a topic and sub-topic, look up the `FieldConfig[]` from `ticketFormSchema` and dynamically render those input fields below the fixed fields. On submit, serialise all extra field values to a JSON string and include as `metadata` in `TicketCreateRequest`. Validate required fields before allowing submission. | `CreateTicket/CreateTicketDialog.tsx`, `config/ticketFormSchema.ts` | Correct fields appear/disappear on topic+sub-topic selection; required fields block submission if empty; submitted payload contains `metadata` JSON with the entered values; ticket type is unaffected. | T1.6, T2.1, T2.11 |
| ~~**T2.9**~~ ✅ | **Enhance Ticket Details modal to be editable** — Allow inline editing of title, description, priority, department, due date, and registration context fields. Wire to `PUT /api/v1/gc/tickets/{id}`. | `TicketDetails/index.tsx` | Fields toggle between view/edit; changes saved to backend; modal refreshes. | T1.1 |
| ~~**T2.13**~~ ✅ | **Display metadata fields in Ticket Details and edit form** — Parse `ticket.metadata` JSON string using the `ticketFormSchema` for the ticket's topic/sub-topic. Render each key-value pair as a labelled row in view mode. In edit mode (T2.9), render the corresponding input type from `FieldConfig`. On save, re-serialise to `metadata` string in `TicketUpdateRequest`. | `TicketDetails/index.tsx`, `config/ticketFormSchema.ts` | Ticket Details shows all metadata fields labelled correctly; unknown fields are rendered as plain text fallback; editing and saving round-trips the JSON correctly. | T2.9, T2.11 |
| ~~**T2.6**~~ ✅ | **Wire Assign Ticket to `POST /api/v1/gc/tickets/{id}/assignee`** — On assign confirm, call the API. Refresh ticket in list. | `AllTickets/index.tsx` | Assignment saved to backend; ticket updates in list; assignee name shows. | T1.3, T1.5, T1.7 |
| ~~**T2.7**~~ ✅ | **Wire Change Status to `POST /api/v1/gc/tickets/{id}/status`** — On status change confirm, call the API. Refresh ticket in list. | `AllTickets/index.tsx` | Status changed in backend; ticket updates in list; note saved if provided. | T1.3, T1.5, T1.8 |
| ~~**T2.8**~~ ✅ | **Wire Cancel Ticket to status change API** — Cancel ticket calls the same status change endpoint with `CANCELLED` status. | `AllTickets/index.tsx` | Ticket cancelled in backend; shows CANCELLED status; note saved. | T2.7 |
| ~~**T2.10**~~ ✅ | **Add ticket number search** — Add a text input at the top of the ticket list to search by ticket number or title. Wire to API `search` query param. | `Tickets/index.tsx` or `TicketFilters/index.tsx` | Search input filters tickets; debounced API call; results update in list. | T1.5 |

### Phase 3 — Role-Based Access Control

| Task | Description | Files | Test Criteria | Deps |
|------|-------------|-------|---------------|------|
| ~~**T3.1**~~ ✅ | **Create `useUserRole` hook** — Extract user role, region, center, and department from Redux store/localStorage into a reusable hook. Returns `{ role, userId, regionId, centerId, department, isAdmin, isRgc, isCgc, isGc }`. | New `src/common/hooks/useUserRole.ts` | Hook returns correct role data including department; works in any component. | — |
| ~~**T3.2**~~ ✅ | **Scope "My Tickets" tab to current user with department filter** — Fetch created tickets with `requesterUserId={userId}&department={userDepartment}` and merge with assigned tickets via `assigneeUserId={userId}` (no department filter on assigned tickets so cross-department assignments remain visible). Non-admin users must not see tickets outside their department unless directly assigned. | `Tickets/index.tsx`, `MyTickets/index.tsx` | My Tickets shows only tickets created by the user within their department, plus all tickets assigned to the user regardless of department; tickets from other departments that are neither created by nor assigned to the user are hidden. | T1.5, T3.1 |
| ~~**T3.3**~~ ✅ | **Conditionally show "All Tickets" tab** — Only render the All Tickets tab for `it-admin`, `rgc`, `cgc`, `gc` roles. | `Tickets/index.tsx` | Regular users see only My Tickets and Ticket Tracker; admins/coordinators see All Tickets. | T3.1 |
| ~~**T3.4**~~ ✅ | **Scope "All Tickets" data by role and department** — IT-admin: no scope or department filter. RGC: filter by `regionId` **and** `department`. CGC/GC: filter by `centerId` **and** `department`. Pass as query params to the list API. Non-admin users must never see tickets from a different department in the All Tickets view (assigned-ticket override does not apply here — those appear in My Tickets instead). | `Tickets/index.tsx`, `AllTickets/index.tsx` | IT-admin sees all tickets; RGC sees only tickets from their region and department; CGC/GC sees only tickets from their center(s) and department; no cross-department tickets leak into view. | T3.1, T1.5 |
| ~~**T3.5**~~ ✅ | **Conditionally show admin actions (assign, status, cancel)** — Hide the action menu items for users without appropriate permissions. Only admins/coordinators and current assignee can change status. | `AllTickets/index.tsx` | Regular users don't see action menu; coordinators see assign/status/cancel options. | T3.1 |
| ~~**T3.6**~~ ✅ | **Conditionally show "Ticket Tracker" tab** — Only render analytics tab for `it-admin`, `rgc`, `cgc`, `gc` roles. | `Tickets/index.tsx` | Regular users don't see Ticket Tracker tab. | T3.1 |

### Phase 4 — Comments, History & Timeline

| Task | Description | Files | Test Criteria | Deps |
|------|-------------|-------|---------------|------|
| ~~**T4.1**~~ ✅ | **Add Comments section to Ticket Details** — Display a list of comments ordered by date. Show commenter name, date, and text. Internal comments marked with a badge (visible only to admins). | New `TicketDetails/TicketComments.tsx`, `TicketDetails/index.tsx` | Comments load from API; display in chronological order; internal badge shows for admin users only. | T1.3 |
| ~~**T4.2**~~ ✅ | **Add "Add Comment" form to Ticket Details** — Text area + submit button. Optional "Internal" checkbox for admin users. | `TicketDetails/TicketComments.tsx` | Comment submitted to API; appears in list after submit; internal checkbox only visible to admins. | T4.1 |
| ~~**T4.3**~~ ✅ | **Add edit comment support** — Allow comment author to edit their own comments. Show edit icon; toggle to inline editing. | `TicketDetails/TicketComments.tsx` | Edit button visible for own comments; text updates in API; updated timestamp shown. | T4.2 |
| ~~**T4.4**~~ ✅ | **Add Status History section to Ticket Details** — Display status transition history in a timeline format. Show from/to status, changed by, date, and note. | New `TicketDetails/TicketStatusHistory.tsx`, `TicketDetails/index.tsx` | History loads from API; displays chronologically; status labels resolve correctly. | T1.3 |
| ~~**T4.5**~~ ✅ | **Add Assignment History section to Ticket Details** — Display assignment changes. Show from/to assignee, changed by, date, and note. | New `TicketDetails/TicketAssignmentHistory.tsx`, `TicketDetails/index.tsx` | History loads from API; displays chronologically. | T1.3 |
| ~~**T4.6**~~ ✅ | **Add unified Activity Timeline to Ticket Details** — Combine status changes, assignment changes, comments, and audit events in a single chronological timeline. Use tabs or toggle between "Comments" / "History" / "Timeline" views. | New `TicketDetails/TicketTimeline.tsx`, `TicketDetails/index.tsx` | Timeline loads from `/timeline` endpoint; events display in order; icons differentiate event types. | T4.1, T4.4, T4.5 |

### Phase 5 — Tags, Watchers & Advanced Features

| Task | Description | Files | Test Criteria | Deps |
|------|-------------|-------|---------------|------|
| ~~**T5.1**~~ ✅ | **Add Tags display to Ticket Accordion and Details** — Show tag chips on each ticket in the list and in the details modal. | `TicketAccordion/index.tsx`, `TicketDetails/index.tsx` | Tags from API display as colored chips. | T1.4 |
| ~~**T5.2**~~ ✅ | **Add/remove Tags in Ticket Details** — For admin users, show an "Add Tag" button with an autocomplete of available tag definitions. Show a remove (X) button on each tag chip. | `TicketDetails/index.tsx` | Tags added/removed via API; UI updates immediately. | T1.2, T5.1 |
| ~~**T5.3**~~ ✅ | **Add Watchers section to Ticket Details** — Show a list of users watching the ticket. Add "Watch" / "Unwatch" button for the current user. Admin users can add other watchers. | New `TicketDetails/TicketWatchers.tsx`, `TicketDetails/index.tsx` | Watchers load from API; watch/unwatch toggles work; admin can add others. | T1.4 |
| ~~**T5.4**~~ _(deferred)_ | **Add file attachment upload** — Add a file/photo upload field to Create Ticket, wire to a file upload endpoint, and display attachments in Ticket Details. Deferred pending backend endpoint definition (see Q4). | `CreateTicketDialog.tsx`, `TicketDetails/index.tsx`, new API function | File uploads to server; attachment shown in details with download link. | T2.1 |
| ~~**T5.5**~~ ✅ | **Add pagination to ticket lists** — Implement server-side pagination with page size selector and page navigation. | `AllTickets/index.tsx`, `MyTickets/index.tsx`, `ticketsApi.ts` | Pagination controls render; page changes trigger API calls; correct data shown per page. | T1.5 |
| ~~**T5.6**~~ ✅ | **Add type and priority filters to TicketFilters** — Extend the filter bar with Type and Priority multi-select dropdowns, fetched from API. | `TicketFilters/index.tsx` | Type and priority filters load from API; filtering works with other filters. | T1.2, T1.6 |
| ~~**T5.7**~~ ✅ | **Add date range filter to TicketFilters** — Add "Created From" and "Created To" date pickers. Pass as query params to the list API. | `TicketFilters/index.tsx` | Date pickers render; date range filtering works with API. | T1.5 |
| ~~**T5.8**~~ | _(Moved to Phase 2 — toast infrastructure has no technical dependencies and is consumed by Phase 2 mutation tasks. See Phase 2 table above.)_ | — | — | — |

---

## 7. Refactoring Recommendations

### ~~7.1.~~ ✅ Split `Tickets/index.tsx` (Critical — T0.1–T0.3) & Remove ratings (T0.4)

The main `Tickets/index.tsx` file is **1,123 lines** and contains:
- Tab layout and routing
- Status count calculation
- Quick action buttons sidebar
- Create ticket dialog (form, state, validation)
- Unrated ticket warning dialog (to be removed — T0.4)
- Rating logic (to be removed — T0.4)
- Ticket details dialog open/close logic
- Hardcoded mock data (`ticketDatatemp`)

**Recommendation:** Split into these focused components and remove all rating-related code:

```
Tickets/
├── index.tsx                    # ~100 lines — tab layout, data loading, state coordination
├── CreateTicket/
│   └── CreateTicketDialog.tsx   # Create form, validation, submit
├── StatusIndicators/
│   └── CircleIndicators.tsx     # Status count circles
├── QuickActions/
│   └── QuickActions.tsx         # Sidebar with action buttons
└── ... (existing subfolders)
```

> **Rating removal (T0.4):** Delete the `UnratedTicketDialog`, all `rating` state/props/handlers, the `Speedometer` satisfaction score widget from `TicketTracker`, and the `rating` field from `TicketDetails` interface. Ticket creation should no longer be gated by unrated completed tickets.

### ~~7.2.~~ ✅ Deduplicate topic/subtopic definitions (T0.6)

Topics/subtopics are hardcoded in two places:
- `src/features/Support/index.tsx` (lines 78–104)
- `src/features/Support/Tickets/TicketFilters/ticketFiltersConfig.ts` (lines 1–35)

**Recommendation:** Remove both hardcoded arrays and fetch from API (T1.6). In the interim, consolidate into a single import.

### ~~7.3.~~ ✅ Replace local state management with React Query

Currently, ticket data lives in `useState` inside `Tickets/index.tsx` and is passed down via props. All mutations update local state only.

**Recommendation:** Adopt **React Query (TanStack Query)** for:
- **Automatic caching** — avoid refetching tickets on tab switches.
- **Optimistic updates** — immediately reflect status/assignment changes.
- **Background refetching** — keep data fresh.
- **Loading/error states** — built-in instead of manual `useState`.

Example hooks to create:
```typescript
// src/features/Support/Tickets/hooks/useTickets.ts
export const useTickets = (filters: TicketFilters) =>
  useQuery(['tickets', filters], () => fetchTickets(filters));

export const useCreateTicket = () =>
  useMutation(createTicket, {
    onSuccess: () => queryClient.invalidateQueries(['tickets']),
  });

export const useChangeStatus = () =>
  useMutation(({ ticketId, req }) => changeStatus(ticketId, req), {
    onSuccess: () => queryClient.invalidateQueries(['tickets']),
  });
```

> **Implemented:** Installed `@tanstack/react-query`. Created `src/api/tickets/ticketsApi.ts` with `fetchTickets`, `createTicket`, `changeTicketStatus`, and `changeTicketAssignment` functions using `axiosInstance`. Created `src/features/Support/Tickets/hooks/useTickets.ts` exporting `useTickets`, `useCreateTicket`, `useChangeStatus`, `useChangeAssignment` hooks. Added `QueryClientProvider` to `src/index.tsx`. Updated `Tickets/index.tsx` to replace `useState`/`useEffect` ticket management with `useTickets()` and `useCreateTicket()` — `handleTicketUpdate` now calls `queryClient.invalidateQueries` instead of local setState.

### ~~7.4.~~ ✅ Fix sorting status comparison (T0.5)

In both `MyTickets/index.tsx` (line 68) and `AllTickets/index.tsx` (line 252), the sorting uses:
```typescript
if (status === 'complete') return 2;
```

But the actual status value is `'DONE'` (from `TicketStatus` enum). This means completed tickets never sort correctly.

**Fix:** Change `'complete'` to `'done'` (lowercase of the `DONE` enum value).

### ~~7.5.~~ ✅ Extract shared filter/sort logic (T0.8)

`MyTickets` and `AllTickets` contain nearly identical filtering logic (filter by topic, subtopic, status) and identical sorting logic. This should be extracted into a shared custom hook.

### ~~7.6.~~ ✅ Consolidate API auth pattern

The current `supportAPI.ts` sets `axios.defaults.headers.common['Authorization']` on every call, which is a global mutation. 

**Recommendation:** Create a shared `axiosInstance` with an interceptor that automatically attaches the Bearer token:

```typescript
// src/api/config/axiosInstance.ts
import axios from 'axios';
import { getAccessToken } from './util';
import { API_URL } from './constants';

const axiosInstance = axios.create({ baseURL: API_URL });

axiosInstance.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${getAccessToken()}`;
  return config;
});

export default axiosInstance;
```

All API modules should use this instance instead of the global `axios`.

> **Implemented:** `src/api/config/axiosInstance.ts` created with a request interceptor. All 17 API modules updated — `import axios` replaced with `import axiosInstance`, `getAccessToken()` + `axios.defaults` boilerplate removed from every function body, and all `axios.get/post/put/delete` calls switched to `axiosInstance.*`. `auth.ts` `Roles()` function migrated; `graph.ts` and MSAL config left untouched (MS Graph uses its own auth headers via `fetch`).

### ~~7.7.~~ ✅ Improve TypeScript strictness

- The `User` type has `role: string` which should be a union type: `'it-admin' | 'rgc' | 'cgc' | 'gc' | string`.
- Several components use `any` types (e.g., `rows: any[]` in `Inquiries/index.tsx`).
- `TicketAccordion` casts `ticket.priority as any` — should use proper type guard.

> **Implemented:** Added `UserRole = 'it-admin' | 'rgc' | 'cgc' | 'gc' | string` type alias to `types.ts` and updated `User.role` to use it. Added `InquiryRow` interface to `Inquiries/index.tsx` replacing `rows: any[]` and `filteredRows: any[]`; updated `processRowUpdate` to accept `InquiryRow` params with a typed return; fixed `getRowId` and `handlePaginationModelChange` parameter types. Replaced `ticket.priority as any` in `TicketAccordion` with `ticket.priority as TicketPriority` (importing `TicketPriority` from enums).

### 7.8. Deprecate legacy Support inquiry form

The old `Support/index.tsx` inquiry form and `Inquiries/index.tsx` DataGrid should be either:
1. **Deprecated** with a redirect to the new Tickets system, or
2. **Migrated** so existing inquiries can be viewed as tickets.

**Recommendation:** Add a banner on the old Support page directing users to the new Tickets page, then remove the old page after migration period.

---

## 8. UX & Feature Improvement Suggestions

### 8.1. Must-have improvements

| # | Feature | Description | Value |
|---|---------|-------------|-------|
| ~~UX1~~ ✅ | **Loading skeletons** | Replace `CircularProgress` spinner with skeleton cards matching the `TicketAccordion` layout. | Better perceived performance. |
| ~~UX2~~ ✅ | **Toast notifications** | Show success/error snackbar on create, update, assign, and status change. | User confidence in actions. |
| ~~UX3~~ ✅ | **Empty state messaging** | Show helpful empty state with illustration when no tickets match filters or no tickets exist. Include a "Create Ticket" CTA. | Guides users to take action. |
| ~~UX4~~ ✅ | **Auto-populate registration context** | When BKID is entered in the Create Ticket form, auto-populate Name, Center, Level, Class Name from the registration API. | Reduces manual entry; fewer errors. |
| ~~UX5~~ ✅ | **Debounced search** | Add a search input that searches by ticket number or title with debounced API calls (300ms). | Fast ticket lookup. |
| ~~UX6~~ ✅ | **Responsive create form** | Ensure the Create Ticket dialog works well on mobile. Consider a full-page form on small screens instead of a dialog. | Mobile usability. |
| ~~UX7~~ ✅ | **Confirmation dialogs** | Add confirmation before destructive actions (cancel, reassign) with clear messaging. | Prevent accidental actions. |

### 8.2. Nice-to-have improvements

| # | Feature | Description | Value |
|---|---------|-------------|-------|
| ~~UX8~~ ✅ | **Ticket number copy-to-clipboard** | Click to copy ticket number to clipboard with visual feedback. | Easy sharing/reference. |
| ~~UX9~~ ✅ | **Real-time status badges in tabs** | Show count badges on tabs: "My Tickets (3)", "All Tickets (15)". Update dynamically. | Quick status visibility. |
| ~~UX10~~ ✅ | **Keyboard shortcuts** | `N` to create new ticket, `Esc` to close dialogs, `/` to focus search. | Power user efficiency. |
| ~~UX11~~ ✅ | **Bulk actions** | Select multiple tickets and perform bulk assign or bulk status change. Admin + RGC only. | Admin productivity for high-volume. |
| UX12 | **Ticket duplication** | "Duplicate ticket" action that pre-fills the Create form with data from an existing ticket. | Faster ticket creation for repeated issues. |
| ~~UX13~~ ✅ | **SLA timer / due date indicator** | Show time remaining until due date. Color-code: green (>3 days), yellow (1–3 days), red (overdue). Admin + RGC only. | Prioritization awareness. |
| UX14 | **Email notifications** | When a ticket is assigned to a user or a comment is added, send an email notification. (Backend feature but mention here for UX continuity.) | Users stay informed. |
| ~~UX15~~ ✅ | **Dark mode support** | Ensure `StatusChip`, `PriorityChip`, `TicketAccordion` colors work in dark mode themes. | Accessibility and preference. |
| ~~UX16~~ ✅ | **Export tickets** | Allow admins to export ticket list as CSV/Excel with current filters applied. Admin + RGC only. | Reporting and analysis. |
| UX17 | **Saved filters** | Allow users to save and name filter combinations (e.g., "My Open Tickets") for quick access. | Workflow efficiency. |
| ~~UX18~~ ✅ | **Related tickets** | Show related tickets (same BKID, same topic, or same requester) in the Ticket Details view. Admin + RGC only. | Context for support agents. |
| UX19 | **Canned responses** | Pre-defined reply templates for common issues (e.g., "Password has been reset"). Selectable from a dropdown when adding comments. | Faster resolution. |
| ~~UX20~~ ✅ | **Dashboard/KPI view for admins** | Extend Ticket Tracker with: average resolution time, tickets per day/week, SLA compliance rate, top requesters/topics. | Data-driven decision making. |
| UX21 | **File/photo attachments** | Add file upload to Create Ticket form and display attachments in Ticket Details with download links. Pending backend file upload endpoint (see Q4). Maps to T5.4. | Evidence capture; richer context for support agents. |

### 8.3. Accessibility improvements

| # | Improvement | Description |
|---|-------------|-------------|
| ~~A1~~ ✅ | Add proper `aria-label` attributes to all interactive elements in ticket accordions. |
| ~~A2~~ ✅ | Ensure keyboard navigation works through the accordion list (Enter to expand, Tab to navigate). |
| ~~A3~~ ✅ | Add proper focus management when dialogs open/close. |
| ~~A4~~ ✅ | Ensure color contrast ratios meet WCAG 2.1 AA for all status/priority chip colors. |
| ~~A5~~ ✅ | Add screen reader announcements for status changes and ticket creation success. |

---

## 9. Open Questions & Decisions

| # | Question | Decision / Status |
|---|----------|-------------------|
| ~~Q1~~ ✅ | **State management** | **React Query** — installed `@tanstack/react-query`. Hooks in `hooks/useTickets.ts` replace all local state management for ticket data. |
| Q2 _(open)_ | **Legacy Support page** — Deprecate immediately or keep alongside new Tickets for a transition period? | Deferred — old `Support/index.tsx` kept as-is. Migration/deprecation tracked in §7.8. |
| ~~Q3~~ ✅ | **Ticket number generation** | **Server-generated** — UI does not submit a ticket number; backend assigns `TKT-XXXXX` format. |
| Q4 _(open)_ | **File upload** — Backend endpoint not yet defined. | Deferred — photo upload removed from UI. Tracked as UX21. Backend endpoint + max file size/type TBD. |
| Q5 _(open)_ | **Notification system** — Email/push notifications in scope? | Backend-only for now. Email notifications (UX14) are out of scope for current phase. |
| ~~Q6~~ ✅ | **Registration context fields required?** | **Conditional** — required only for specific topic/sub-topic combinations as defined in `ticketFormSchema.ts`. The `required` flag per field drives validation in `CreateTicketDialog`. |
| ~~Q7~~ ✅ | **My Tickets definition** | **Created + Assigned only** — "My Tickets" shows tickets where `requesterUserId` = current user (department-scoped) **or** `assigneeUserId` = current user (no department filter). Watched tickets not included in v1. |
| ~~Q8~~ ✅ | **Assignee: user vs. role** | **Both supported** — Assign dialog sends `assigneeUserId` and/or `assigneeRole`. The backend `TicketAssignRequest` accepts both. |
| ~~Q9~~ ✅ | **Comment editing** | **Tracked** — `updated_by_user_id` and `updated_date` set on edit. `TicketComments.tsx` shows "edited" indicator when `updatedDate` is present. |

---

## Appendix A — File Impact Summary

### New files created

| File | Phase | Purpose |
|------|-------|---------|
| `src/common/types/ticket.ts` | 0 | All ticket-related interfaces (`TicketDetails`, `TicketCreateRequest`, `TicketUpdateRequest`, `TicketComment`, `TicketStatusHistory`, `TicketAssignmentHistory`, `TicketAudit`, `TicketTimelineEvent`, `TicketTopic`, `TicketSubTopic`, `TicketTypeDef`, `TicketStatusDef`, `TicketPriorityDef`, `TicketTagDef`, `TicketTag`, `TicketWatch`, `TicketFilters`, …) |
| `src/api/config/axiosInstance.ts` | 0 | Shared axios instance with Bearer auth interceptor; replaces per-function token boilerplate across all 17 API modules |
| `src/api/tickets/ticketsApi.ts` | 1 | Core CRUD: `fetchTickets`, `fetchTicketById`, `createTicket`, `updateTicket` |
| `src/api/tickets/ticketLookupsApi.ts` | 1 | Lookups: `fetchTopics`, `fetchSubTopics`, `fetchTypes`, `fetchStatuses`, `fetchPriorities`, `fetchStatusTransitions` |
| `src/api/tickets/ticketActionsApi.ts` | 1 | Actions: `changeStatus`, `changeAssignee`, `fetchComments`, `addComment`, `updateComment`, `fetchStatusHistory`, `fetchAssignmentHistory`, `fetchAuditLog`, `fetchTimeline` |
| `src/api/tickets/ticketTagsWatchersApi.ts` | 1 | Tags: `fetchTags`, `addTag`, `removeTag`, `fetchTagDefinitions`; Watchers: `fetchWatchers`, `addWatcher`, `removeWatcher` |
| `src/common/hooks/useUserRole.ts` | 3 | `useUserRole()` hook — returns `{ role, userId, regionId, centerId, department, isAdmin, isRgc, isCgc, isGc }` |
| `src/common/components/SnackbarProvider/index.tsx` | 2 | Shared toast/snackbar context provider (T5.8 / UX2) |
| `src/common/util/exportUtils.ts` | 5 | CSV/Excel export helper (UX16) |
| `src/features/Support/Tickets/config/ticketFormSchema.ts` | 2 | Dynamic field schema per topic/sub-topic; `SubTopicDefaults` interface; `DEFAULTS` map; `getFieldSchema()` and `getSubTopicDefaults()` exports |
| `src/features/Support/Tickets/CreateTicket/CreateTicketDialog.tsx` | 0, 2 | Create form with dynamic fields, BKID auto-fill, type/priority auto-set, role-gated overrides |
| `src/features/Support/Tickets/StatusIndicators/CircleIndicators.tsx` | 0 | Status count circles |
| `src/features/Support/Tickets/TicketEmptyState/index.tsx` | 8 (UX3) | Empty state with illustration + Create Ticket CTA |
| `src/features/Support/Tickets/TicketAccordion/TicketAccordionSkeleton.tsx` | 8 (UX1) | Loading skeleton matching accordion card layout |
| `src/features/Support/Tickets/TicketDetails/TicketComments.tsx` | 4 | Comment list + add/edit form; internal-only flag for privileged users |
| `src/features/Support/Tickets/TicketDetails/TicketStatusHistory.tsx` | 4 | Status change history |
| `src/features/Support/Tickets/TicketDetails/TicketAssignmentHistory.tsx` | 4 | Assignment history |
| `src/features/Support/Tickets/TicketDetails/TicketTimeline.tsx` | 4 | Unified activity timeline |
| `src/features/Support/Tickets/TicketDetails/TicketWatchers.tsx` | 5 | Watchers list + watch/unwatch |
| `src/features/Support/Tickets/TicketDetails/TicketRelated.tsx` | 8 (UX18) | Related tickets (same BKID / topic / requester); admin + rgc only |
| `src/features/Support/Tickets/hooks/useTickets.ts` | 1 | React Query hooks: `useTickets`, `useCreateTicket`, `useChangeStatus`, `useChangeAssignment` |
| `src/features/Support/Tickets/hooks/useTicketFilters.ts` | 0 | Shared filter/sort hook used by `AllTickets` and `MyTickets` |
| `src/features/Support/Tickets/hooks/useTicketLookups.ts` | 1 | Hooks for lookup data: `useTopics`, `useSubTopics`, `useTypes`, `useStatuses`, `usePriorities`, `useStatusTransitions`, `useTagDefinitions`, `useAssignableUsers` |

### Modified files

| File | Changes |
|------|---------|
| `src/common/types/types.ts` | `rating` field removed from `TicketDetails`; ticket interfaces moved to dedicated `ticket.ts` |
| `src/common/types/enums.ts` | No changes needed |
| `src/features/Support/Tickets/index.tsx` | Slim layout + data coordination; RBAC tab gating; `handleCreateTicket` extracts direct fields + `metadata` from `dynamicFields` |
| `src/features/Support/Tickets/AllTickets/index.tsx` | Hardcoded assignees/transitions removed; bulk actions; pagination; aria-labels; `useUserRole` for RBAC |
| `src/features/Support/Tickets/MyTickets/index.tsx` | Sort bug fixed; rating props removed; scoped to current user |
| `src/features/Support/Tickets/TicketTracker/index.tsx` | Speedometer/satisfaction widget removed; KPI dashboard added (UX20) |
| `src/features/Support/Tickets/TicketAccordion/index.tsx` | Rating props removed; tags, SLA timer, copy-to-clipboard added |
| `src/features/Support/Tickets/TicketFilters/index.tsx` | Hardcoded arrays replaced with API data; type/priority/date-range filters added |
| `src/features/Support/Tickets/TicketFilters/ticketFiltersConfig.ts` | Hardcoded topics removed; file now minimal/empty |
| `src/features/Support/Tickets/TicketDetails/index.tsx` | Editable fields; comments, history, tags, watchers, related tickets; aria-labelledby |
| `src/features/Support/index.tsx` | Duplicate `optionsForTopic` array removed |
| `src/api/supportAPI.ts` | No changes (legacy; keep as-is until deprecated) |

---

## Appendix B — Suggested New Folder Structure

```
src/features/Support/Tickets/
├── index.tsx                         # Slim layout: tabs + data coordination
├── styles.ts
│
├── CreateTicket/
│   └── CreateTicketDialog.tsx        # Create form dialog
│
├── StatusIndicators/
│   └── CircleIndicators.tsx          # Status count circles
│
├── QuickActions/
│   └── QuickActions.tsx              # Sidebar action buttons
│
├── AllTickets/
│   └── index.tsx                     # Admin-scoped ticket list
│
├── MyTickets/
│   └── index.tsx                     # User-scoped ticket list
│
├── TicketTracker/
│   └── index.tsx                     # Charts/analytics
│
├── TicketDetails/
│   ├── index.tsx                     # Details modal (editable)
│   ├── TicketComments.tsx            # Comments section
│   ├── TicketStatusHistory.tsx       # Status change history
│   ├── TicketAssignmentHistory.tsx   # Assignment change history
│   ├── TicketTimeline.tsx            # Unified activity timeline
│   └── TicketWatchers.tsx            # Watchers section
│
├── TicketAccordion/
│   └── index.tsx                     # Reusable ticket card
│
├── TicketFilters/
│   ├── index.tsx                     # Filter bar (dynamic data)
│   └── ticketFiltersConfig.ts        # Removed or minimal (API-driven)
│
├── StatusChip/
│   ├── StatusChip.tsx
│   └── statusUtils.ts
│
├── PriorityChip/
│   ├── PriorityChip.tsx
│   └── priorityUtils.ts
│
└── hooks/
    ├── useTickets.ts                 # React Query hooks for tickets
    ├── useTicketFilters.ts           # Shared filter/sort logic
    └── useTicketLookups.ts           # Hooks for lookup data (topics, etc.)
```

---

## Appendix C — Task Dependency Graph

```
Phase 0 (Refactoring)
  T0.1 ──┬── T1.6, T2.1, T2.2, T2.3, T2.4, T2.5
  T0.2   │
  T0.3   │
  T0.4 (remove ratings — independent, no downstream deps)
  T0.5   │
  T0.6 ──┤── T1.6
  T0.7 ──┤── T1.5
  T0.8   │

Phase 1 (API Foundation)
  T1.1 ──┬── T1.5, T1.7, T2.1, T2.6, T2.9, T2.10
  T1.2 ──┤── T1.6, T1.8, T5.6
  T1.3 ──┤── T2.6, T2.7, T4.1, T4.4, T4.5
  T1.4 ──┤── T5.1, T5.3
  T1.5 ──┤── T3.2, T3.4, T5.5, T5.7
  T1.6   │
  T1.7 ──┤── T2.6
  T1.8 ──┤── T2.7

Phase 2 (CRUD & Lifecycle)     Phase 3 (RBAC)
  T2.1                           T3.1 ──── T3.2, T3.3, T3.4, T3.5, T3.6
  T2.2                           T3.2
  T2.3                           T3.3
  T2.4                           T3.4
  T2.5                           T3.5
  T2.6                           T3.6
  T2.7 ──── T2.8
  T2.9
  T2.10

Phase 4 (Comments & History)   Phase 5 (Advanced)
  T4.1 ──── T4.2 ──── T4.3      T5.1 ──── T5.2
  T4.4                           T5.3
  T4.5                           T5.4
  T4.1 + T4.4 + T4.5 ── T4.6   T5.5
                                  T5.6
                                  T5.7
                                  T5.8
```

> **Key insight:** Phase 0 and Phase 1 are the critical path. All subsequent phases depend on having the API layer in place and the monolithic component split. Phase 3 (RBAC) can be done in parallel with Phase 2 (CRUD) once T1.5 and T3.1 are complete.

---

## Appendix D — Create Ticket Form Field Mappings

### D.1 — Form Field → API Request Field Mapping

Compared against the backend `GcTicketCreateRequest` DTO (`gc-api/.../dto/GcTicketCreateRequest.java`).

#### Mapped fields

| Form field | `NewTicketFormValues` key | Frontend `TicketCreateRequest` field | Backend `GcTicketCreateRequest` field | Notes |
|---|---|---|---|---|
| Title | `title` | `title` | `title` | Required both sides; max 200 chars |
| Topic | `topicId` | `topicId` | `topicId` | Required both sides |
| Sub Topic | `subTopicId` | `subTopicId` | `subTopicId` | Optional on API; required in form |
| Type | `typeId` | `typeId` | `typeId` | Optional; omitted when `0`; auto-set from sub-topic defaults |
| Priority | `priorityId` | `priorityId` | `priorityId` | Optional; omitted when `0`; auto-set from sub-topic defaults |
| Due Date | `dueDate` | `dueDate` (`string`) | `dueDate` (`OffsetDateTime`) | ⚠️ Type mismatch — frontend sends ISO date string `YYYY-MM-DD`, backend expects `OffsetDateTime`; Spring parses it but no time/timezone is sent |
| Comment | `comment` | `description` | `description` | Required in form; optional on API; max 2000 chars |
| BKID | `dynamicFields.bkId` | `bkId` | `bkId` (`Integer`) | Extracted from `dynamicFields` at submit; ⚠️ type mismatch — frontend sends `string`, backend expects `Integer` (tracked, fix deferred) |
| Name | `dynamicFields.name` | `name` | `name` | Extracted from `dynamicFields` at submit; may be auto-filled via BKID lookup |
| Class Name | `dynamicFields.className` | `className` | `className` | Extracted from `dynamicFields` at submit; may be auto-filled via BKID lookup |
| Level | `dynamicFields.level` | `level` | `level` | Extracted from `dynamicFields` at submit; may be auto-filled via BKID lookup |
| Center | `dynamicFields.center` | `center` | `center` | Extracted from `dynamicFields` at submit; may be auto-filled via BKID lookup |

> **Extraction note:** `bkId`, `name`, `className`, `level`, and `center` are captured in `dynamicFields` during form editing (rendered by `ticketFormSchema.ts`). `handleCreateTicket` in `Tickets/index.tsx` extracts them into dedicated request fields at submission time using a `DIRECT_FIELDS` set, so they are **never serialised into `metadata`**.

#### Dynamic fields sent in `metadata`

Fields that have no dedicated column on `GcTicketCreateRequest` are serialised as `JSON.stringify(remainingDynamic)` into the `metadata` field. `metadata` itself is not a field on the backend DTO and is currently ignored by the API — tracked for a future backend change.

| Dynamic field key | Label | Appears for sub-topics |
|---|---|---|
| `bapsId` | BAPS ID | Password Reset / Karyakar Password, Password Reset / Azure Profile Issue |
| `accessRole` | Access Role Needed | Resource Access Issues / SharePoint, Resource Access Issues / Gujarati Admin Web |
| `currentLevel` | Current Level | Student Transfer / Level Transfer |
| `requestedLevel` | Requested Level | Student Transfer / Level Transfer |
| `currentCenter` | Current Center | Student Transfer / Center Transfer |
| `requestedCenter` | Requested Center | Student Transfer / Center Transfer |
| `currentRegion` | Current Region | Student Transfer / Region Transfer |
| `requestedRegion` | Requested Region | Student Transfer / Region Transfer |
| `issueDescription` | Issue Description | All Gujarati Admin Web App sub-topics |
| `actionType` | Action Type | Gujarati Admin Web App / Grades |
| `aglReceived` | AGL Received? | Gujarati Admin Web App / Book Distribution |
| `accessIssueType` | Access Issue Type | Gujarati Admin Web App / Role Based Access |

#### Still unmapped — backend fields with no form input

| Backend `GcTicketCreateRequest` field | Type | Notes |
|---|---|---|
| `department` | `String` (max 100) | No form field; exists in `TicketCreateRequest` but never populated |
| `requirements` | `String` (max 500) | No form field; exists in `TicketCreateRequest` but never populated |

### D.2 — Dynamic Context Fields, Default Type, and Default Priority by Topic / Sub-Topic

Driven by `ticketFormSchema.ts` (`getFieldSchema(topicName, subTopicName)`). Fields whose values come from the BKID student lookup (`useStudentByBkId`) are marked in the **Auto-fill** column.

Type and Priority are **auto-set** when a sub-topic is selected (`handleSubTopicChange` in `CreateTicketDialog`); editable only by `it-admin` and `rgc` roles. Fields marked **Direct** are extracted from `dynamicFields` and sent as dedicated API fields; fields marked **Metadata** are serialised into the `metadata` JSON blob.

| Topic | Sub-Topic | Dynamic Fields (in order) | Routing | Auto-fill from BKID | Default Type | Default Priority | Rationale |
|---|---|---|---|---|---|---|---|
| Password Reset | Karyakar Password | BAPS ID | Metadata | — | `SUPPORT` | `HIGH` | Password lockout blocks system access entirely |
| Password Reset | Azure Profile Issue | BAPS ID | Metadata | — | `ISSUE` | `HIGH` | Broken profile blocks Azure/M365 access entirely |
| Resource Access Issues | SharePoint Files Access Issue | Access Role Needed | Metadata | — | `ISSUE` | `MEDIUM` | Access denied; partial workarounds may exist |
| Resource Access Issues | Gujarati Admin Web Access Issue | Access Role Needed | Metadata | — | `ISSUE` | `HIGH` | Completely blocked from the admin web |
| Student Transfer | Level Transfer | **BKID** · **Name** · **Class Name** · Current Level · Requested Level · **Center** | BKID/Name/Class/Center → Direct; levels → Metadata | Name, Class Name, Center | `REQUEST` | `MEDIUM` | Administrative change request; not time-critical |
| Student Transfer | Center Transfer | **BKID** · **Name** · **Class Name** · **Level** · Current Center · Requested Center | BKID/Name/Class/Level → Direct; centers → Metadata | Name, Class Name, Level | `REQUEST` | `MEDIUM` | Administrative change request; not time-critical |
| Student Transfer | Region Transfer | **BKID** · **Name** · **Class Name** · **Level** · **Center** · Current Region · Requested Region | BKID/Name/Class/Level/Center → Direct; regions → Metadata | Name, Class Name, Level, Center | `REQUEST` | `MEDIUM` | Administrative change request; not time-critical |
| Gujarati Admin Web App | Attendance | **BKID** · **Name** · **Class Name** · **Level** · **Center** · Issue Description | BKID/Name/Class/Level/Center → Direct; issue → Metadata | Name, Class Name, Level, Center | `ISSUE` | `MEDIUM` | Data integrity concern; impacts record accuracy |
| Gujarati Admin Web App | Grades | **BKID** · **Name** · **Class Name** · **Level** · **Center** · Issue Description · Action Type | BKID/Name/Class/Level/Center → Direct; issue/action → Metadata | Name, Class Name, Level, Center | `ISSUE` | `HIGH` | Grade errors directly impact student records |
| Gujarati Admin Web App | Registration | **BKID** · **Name** · **Class Name** · **Level** · **Center** · Issue Description | BKID/Name/Class/Level/Center → Direct; issue → Metadata | Name, Class Name, Level, Center | `ISSUE` | `HIGH` | Registration issues block student enrolment |
| Gujarati Admin Web App | Book Distribution | **BKID** · **Name** · **Level** · **Center** · Issue Description · AGL Received? | BKID/Name/Level/Center → Direct; issue/AGL → Metadata | Name, Level, Center | `ISSUE` | `MEDIUM` | Fulfilment issue; does not block class operations |
| Gujarati Admin Web App | Reports | **BKID** · **Name** · Issue Description | BKID/Name → Direct; issue → Metadata | Name | `ISSUE` | `LOW` | Informational only; no operational blocker |
| Gujarati Admin Web App | Support | **BKID** · **Name** · Issue Description | BKID/Name → Direct; issue → Metadata | `SUPPORT` | `LOW` | — | General help request; no known breakage |
| Gujarati Admin Web App | Training | **BKID** · **Name** · Issue Description | BKID/Name → Direct; issue → Metadata | `SUPPORT` | `LOW` | — | Knowledge/training request; no breakage |
| Gujarati Admin Web App | Role Based Access | **BKID** · **Name** · Issue Description · Access Issue Type | BKID/Name → Direct; issue/accessType → Metadata | Name | `ISSUE` | `HIGH` | Cannot edit or view records; blocks daily work |
| Others | *(any)* | *(none — comment field only)* | — | — | `OTHER` | `MEDIUM` | Catch-all; user should override both as needed |

> **Bold** fields in the Dynamic Fields column are sent as dedicated API fields (`bkId`, `name`, `className`, `level`, `center`). All other dynamic fields go into `metadata`.

### D.3 — `typeId` / `priorityId` Lookup Mapping and Implementation Notes

Both values are resolved at runtime from backend lookup endpoints. The table below documents the source hooks, seeded codes, and how the proposed D.2 defaults should be wired up.

#### Runtime lookup sources

| Field | Source hook | Seeded codes (DB) | Required in form? |
|---|---|---|---|
| `typeId` | `useTypes()` → `GET /api/ticket-types` | `SUPPORT` · `ISSUE` · `REQUEST` · `OTHER` | Yes |
| `priorityId` | `usePriorities()` → `GET /api/ticket-priorities` | `LOW` · `MEDIUM` · `HIGH` · `URGENT` | No (optional) |

#### D.2 defaults — implementation ✅

| Step | Location | Detail |
|---|---|---|
| 1. Defaults map | `ticketFormSchema.ts` — `DEFAULTS` + `getSubTopicDefaults()` | `SubTopicDefaults { defaultTypeCode, defaultPriorityCode }` keyed by `topic::subTopic`; uses string codes, not numeric IDs |
| 2. Code → ID resolution | `CreateTicketDialog.tsx` — `handleSubTopicChange` | Looks up `types` / `priorities` runtime arrays by `code`; sets `form.typeId` / `form.priorityId`; resets both on topic change |
| 3. Role-gated override | `CreateTicketDialog.tsx` — `canEditTypePriority` | Dropdowns disabled for all roles except `it-admin` and `rgc`; auto-set value is always visible |

