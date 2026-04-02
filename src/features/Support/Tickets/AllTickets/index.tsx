import { useState } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  Menu,
  MenuItem,
  Paper,
  Select,
  TablePagination,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import DownloadIcon from '@mui/icons-material/Download';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { useQueryClient } from '@tanstack/react-query';
import { TicketListSkeleton } from '../TicketAccordion/TicketAccordionSkeleton';
import TicketEmptyState from '../TicketEmptyState';
import {
  TicketAssignRequest,
  TicketDetails,
  TicketStatusChangeRequest,
  TicketStatusDef,
} from '../../../../common/types/ticket';
import { GcUser } from '../../../../common/types/types';
import TicketFilters from '../TicketFilters';
import TicketAccordion from '../TicketAccordion';
import useTicketFilters from '../hooks/useTicketFilters';
import {
  useStatuses,
  useStatusTransitions,
  useStatusTransitionsForStatuses,
  useSearchUsers,
} from '../hooks/useTicketLookups';
import { useChangeAssignment, useChangeStatus, TICKETS_QUERY_KEY } from '../hooks/useTickets';
import { changeAssignee, changeStatus } from '../../../../api/tickets/ticketActionsApi';
import { exportTicketsToCSV } from '../../../../common/util/exportUtils';
import { useSnackbar } from '../../../../common/components/SnackbarProvider';
import useUserRole from '../../../../common/hooks/useUserRole';

interface AllTicketsProps {
  tickets: TicketDetails[];
  loading: boolean;
  onTicketUpdate: (ticket: TicketDetails) => void;
  onOpenDetails?: (ticket: TicketDetails) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  createdFrom?: string;
  onCreatedFromChange?: (date: string) => void;
  createdTo?: string;
  onCreatedToChange?: (date: string) => void;
}

const AllTickets = ({
  tickets,
  loading,
  onTicketUpdate,
  onOpenDetails,
  searchQuery,
  onSearchChange,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  createdFrom,
  onCreatedFromChange,
  createdTo,
  onCreatedToChange,
}: AllTicketsProps) => {
  const { showSnackbar } = useSnackbar();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { userId, isAdmin, isRgc, isCgc, isGc } = useUserRole();
  const hasAdminAccess = isAdmin || isRgc || isCgc || isGc;
  // Type and Priority filters are only available to IT-admins and RGCs.
  const showTypeAndPriorityFilters = isAdmin || isRgc;
  // Bulk actions, due-date chips and CSV export are IT-admin + RGC only.
  const showAdminPowerFeatures = isAdmin || isRgc;

  const queryClient = useQueryClient();

  const {
    filteredTickets,
    selectedTopics,
    selectedSubTopics,
    selectedStatuses,
    selectedTypes,
    selectedPriorities,
    onTopicsChange,
    onSubTopicsChange,
    onStatusesChange,
    onTypesChange,
    onPrioritiesChange,
  } = useTicketFilters(tickets, { initialStatuses: ['NEW'] });

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedTicket, setSelectedTicket] = useState<TicketDetails | null>(null);

  // Assign dialog state
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedAssignee, setSelectedAssignee] = useState<GcUser | null>(null);
  const [assigneeSearchQuery, setAssigneeSearchQuery] = useState('');

  // Status dialog state
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedNewStatus, setSelectedNewStatus] = useState<TicketStatusDef | null>(null);
  const [statusNote, setStatusNote] = useState('');

  // Cancel dialog state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelNote, setCancelNote] = useState('');

  // Reassign flag — true when opening the assign dialog for an already-assigned ticket
  const [isReassign, setIsReassign] = useState(false);

  // ---------------------------------------------------------------------------
  // UX11 — Bulk selection state (admin + RGC only)
  // ---------------------------------------------------------------------------

  const [selectedTicketIds, setSelectedTicketIds] = useState<Set<number>>(new Set());

  const [bulkAssignModalOpen, setBulkAssignModalOpen] = useState(false);
  const [bulkAssignee, setBulkAssignee] = useState<GcUser | null>(null);
  const [bulkAssigneeQuery, setBulkAssigneeQuery] = useState('');
  const [bulkAssignPending, setBulkAssignPending] = useState(false);

  const [bulkStatusModalOpen, setBulkStatusModalOpen] = useState(false);
  const [bulkNewStatus, setBulkNewStatus] = useState<TicketStatusDef | null>(null);
  const [bulkStatusNote, setBulkStatusNote] = useState('');
  const [bulkStatusPending, setBulkStatusPending] = useState(false);

  const changeAssignmentMutation = useChangeAssignment();
  const changeStatusMutation = useChangeStatus();

  // UX10 — Per-ticket transition validation for bulk status change
  const selectedTickets = filteredTickets.filter((t) => selectedTicketIds.has(t.ticketId));
  const uniqueStatusIds = [...new Set(selectedTickets.map((t) => t.statusId ?? 0).filter((id) => id > 0))];
  const transitionResults = useStatusTransitionsForStatuses(uniqueStatusIds);
  const transitionMap = new Map<number, Set<number>>(
    uniqueStatusIds.map((id, i) => [id, new Set((transitionResults[i]?.data ?? []).map((tr) => tr.toStatusId))])
  );
  const transitionsLoaded = transitionResults.every((r) => !r.isLoading);
  const bulkEligibleCount = bulkNewStatus
    ? selectedTickets.filter((t) => transitionMap.get(t.statusId ?? 0)?.has(bulkNewStatus.statusId)).length
    : 0;
  const bulkIneligibleCount = selectedTickets.length - bulkEligibleCount;

  // T1.7 — User search for the Assign dialog
  const { data: searchResults = [], isLoading: usersLoading } = useSearchUsers(assigneeSearchQuery);
  const { data: bulkSearchResults = [], isLoading: bulkUsersLoading } = useSearchUsers(bulkAssigneeQuery);

  // T1.8 — Status definitions and allowed transitions
  const { data: allStatusDefs = [] } = useStatuses();
  const { data: transitions = [], isLoading: transitionsLoading } = useStatusTransitions(
    selectedTicket?.statusId ?? 0
  );
  const allowedStatusIds = new Set(transitions.map((t) => t.toStatusId));
  const availableStatuses = allStatusDefs.filter((s) => allowedStatusIds.has(s.statusId));
  // T2.8 — CANCELLED status definition, looked up once from the same status list.
  const cancelledStatus = allStatusDefs.find((s) => s.code.toUpperCase() === 'CANCELLED');

  // ---------------------------------------------------------------------------
  // Menu handlers
  // ---------------------------------------------------------------------------

  const handleMenuClick = (
    event: React.MouseEvent<HTMLElement>,
    ticket: TicketDetails
  ) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedTicket(ticket);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedTicket(null);
  };

  // ---------------------------------------------------------------------------
  // Assign handlers
  // ---------------------------------------------------------------------------

  const handleAssignTicket = () => {
    setSelectedAssignee(null);
    setAssigneeSearchQuery('');
    setIsReassign(false);
    setAssignModalOpen(true);
    setAnchorEl(null);
  };

  const handleReassignTicket = () => {
    setSelectedAssignee(null);
    setAssigneeSearchQuery('');
    setIsReassign(true);
    setAssignModalOpen(true);
    setAnchorEl(null);
  };

  const confirmAssignTicket = () => {
    if (!selectedTicket || !selectedAssignee) return;
    changeAssignmentMutation.mutate(
      { ticketId: selectedTicket.ticketId, req: { assigneeUserId: selectedAssignee.userId } },
      {
        onSuccess: (updatedTicket) => {
          onTicketUpdate(updatedTicket);
          setAssignModalOpen(false);
          setSelectedAssignee(null);
          setAssigneeSearchQuery('');
          setIsReassign(false);
          showSnackbar(
            isReassign
              ? `Ticket reassigned to ${selectedAssignee.displayName}`
              : `Ticket assigned to ${selectedAssignee.displayName}`,
            'success'
          );
        },
        onError: () => {
          showSnackbar('Failed to assign ticket. Please try again.', 'error');
        },
      }
    );
  };

  // ---------------------------------------------------------------------------
  // Status handlers
  // ---------------------------------------------------------------------------

  const handleUpdateStatus = () => {
    setSelectedNewStatus(null);
    setStatusNote('');
    setStatusModalOpen(true);
    setAnchorEl(null);
  };

  const handleStatusChipClick = (ticket: TicketDetails) => {
    setSelectedTicket(ticket);
    setSelectedNewStatus(null);
    setStatusNote('');
    setStatusModalOpen(true);
  };

  const confirmStatusUpdate = () => {
    if (!selectedTicket || !selectedNewStatus) return;
    changeStatusMutation.mutate(
      {
        ticketId: selectedTicket.ticketId,
        req: { toStatusId: selectedNewStatus.statusId, note: statusNote || undefined },
      },
      {
        onSuccess: (updatedTicket) => {
          onTicketUpdate(updatedTicket);
          setStatusModalOpen(false);
          setSelectedNewStatus(null);
          setStatusNote('');
          showSnackbar(`Status updated to ${selectedNewStatus.name}`, 'success');
        },
        onError: () => {
          showSnackbar('Failed to update status. Please try again.', 'error');
        },
      }
    );
  };

  // ---------------------------------------------------------------------------
  // Cancel handlers
  // ---------------------------------------------------------------------------

  const handleCancelTicket = () => {
    setCancelNote('');
    setCancelModalOpen(true);
    setAnchorEl(null);
  };

  const confirmCancelTicket = () => {
    if (!selectedTicket || !cancelledStatus) return;
    changeStatusMutation.mutate(
      {
        ticketId: selectedTicket.ticketId,
        req: { toStatusId: cancelledStatus.statusId, note: cancelNote },
      },
      {
        onSuccess: (updatedTicket) => {
          onTicketUpdate(updatedTicket);
          setCancelModalOpen(false);
          setCancelNote('');
          setSelectedTicket(null);
          showSnackbar('Ticket cancelled', 'info');
        },
        onError: () => {
          showSnackbar('Failed to cancel ticket. Please try again.', 'error');
        },
      }
    );
  };

  // ---------------------------------------------------------------------------
  // UX11 — Bulk action handlers (admin + RGC only)
  // ---------------------------------------------------------------------------

  const toggleTicketSelection = (ticketId: number, checked: boolean) => {
    const next = new Set(selectedTicketIds);
    if (checked) next.add(ticketId);
    else next.delete(ticketId);
    setSelectedTicketIds(next);
  };

  const selectAll = () =>
    setSelectedTicketIds(new Set(filteredTickets.map((t) => t.ticketId)));

  const clearSelection = () => setSelectedTicketIds(new Set());

  const handleBulkAssign = async () => {
    if (!bulkAssignee) return;
    setBulkAssignPending(true);
    const req: TicketAssignRequest = { assigneeUserId: bulkAssignee.userId };
    const results = await Promise.allSettled(
      Array.from(selectedTicketIds).map((id) => changeAssignee(id, req))
    );
    setBulkAssignPending(false);

    const succeeded = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected').length;

    queryClient.invalidateQueries({ queryKey: [TICKETS_QUERY_KEY] });
    clearSelection();
    setBulkAssignModalOpen(false);
    setBulkAssignee(null);
    setBulkAssigneeQuery('');

    if (failed === 0) {
      showSnackbar(`${succeeded} ticket(s) assigned to ${bulkAssignee.displayName}`, 'success');
    } else {
      showSnackbar(
        `${succeeded} assigned, ${failed} failed — please retry the failed tickets`,
        'warning'
      );
    }
  };

  const handleBulkStatusChange = async () => {
    if (!bulkNewStatus) return;
    setBulkStatusPending(true);
    const req: TicketStatusChangeRequest = {
      toStatusId: bulkNewStatus.statusId,
      note: bulkStatusNote || undefined,
    };
    const results = await Promise.allSettled(
      Array.from(selectedTicketIds).map((id) => changeStatus(id, req))
    );
    setBulkStatusPending(false);

    const succeeded = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected').length;

    queryClient.invalidateQueries({ queryKey: [TICKETS_QUERY_KEY] });
    clearSelection();
    setBulkStatusModalOpen(false);
    setBulkNewStatus(null);
    setBulkStatusNote('');

    if (failed === 0) {
      showSnackbar(`${succeeded} ticket(s) updated to ${bulkNewStatus.name}`, 'success');
    } else {
      showSnackbar(
        `${succeeded} updated, ${failed} failed (invalid transitions skipped)`,
        'warning'
      );
    }
  };

  // ---------------------------------------------------------------------------
  // Menu option helpers
  // ---------------------------------------------------------------------------

  const shouldShowUpdateStatus = (ticket: TicketDetails) => {
    const status = ticket.status?.toUpperCase();
    return (
      ticket.assigneeName &&
      status !== 'NEW' &&
      status !== 'DONE' &&
      status !== 'CLOSED' &&
      status !== 'CANCELLED'
    );
  };

  const getMenuOptions = (ticket: TicketDetails) => {
    const options: { label: string; action: () => void }[] = [];
    const isCurrentAssignee = ticket.assigneeUserId === userId;
    const statusUpper = ticket.status?.toUpperCase();

    // Admins/coordinators can assign unassigned tickets or reassign already-assigned tickets.
    if (hasAdminAccess && !ticket.assigneeName) {
      options.push({ label: 'Assign Ticket', action: handleAssignTicket });
    } else if (hasAdminAccess && ticket.assigneeName) {
      options.push({ label: 'Reassign Ticket', action: handleReassignTicket });
    }

    // Admins/coordinators AND the current assignee can update status.
    if ((hasAdminAccess || isCurrentAssignee) && shouldShowUpdateStatus(ticket)) {
      options.push({ label: 'Update Status', action: handleUpdateStatus });
    }

    // Only admins/coordinators can cancel tickets.
    if (
      hasAdminAccess &&
      statusUpper !== 'DONE' &&
      statusUpper !== 'CLOSED' &&
      statusUpper !== 'CANCELLED'
    ) {
      options.push({ label: 'Cancel Ticket', action: handleCancelTicket });
    }

    return options;
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  if (loading) {
    return <TicketListSkeleton />;
  }

  const allSelected =
    filteredTickets.length > 0 &&
    filteredTickets.every((t) => selectedTicketIds.has(t.ticketId));

  return (
    <Box>
      {/* UX16 — CSV Export (admin + RGC only) */}
      {showAdminPowerFeatures && filteredTickets.length > 0 && (
        <Box display="flex" justifyContent="flex-end" mb={1}>
          <Tooltip title="Export currently filtered tickets to CSV">
            {isMobile ? (
              <IconButton
                size="small"
                onClick={() => exportTicketsToCSV(filteredTickets)}
                aria-label="Export CSV"
                sx={{ p: 1 }}
              >
                <DownloadIcon fontSize="small" />
              </IconButton>
            ) : (
              <Button
                size="small"
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={() => exportTicketsToCSV(filteredTickets)}
              >
                Export CSV
              </Button>
            )}
          </Tooltip>
        </Box>
      )}

      <TicketFilters
        selectedTopics={selectedTopics}
        selectedSubTopics={selectedSubTopics}
        selectedStatuses={selectedStatuses}
        selectedTypes={selectedTypes}
        selectedPriorities={selectedPriorities}
        onTopicsChange={onTopicsChange}
        onSubTopicsChange={onSubTopicsChange}
        onStatusesChange={onStatusesChange}
        onTypesChange={onTypesChange}
        onPrioritiesChange={onPrioritiesChange}
        showTypeAndPriorityFilters={showTypeAndPriorityFilters}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        createdFrom={createdFrom}
        onCreatedFromChange={onCreatedFromChange}
        createdTo={createdTo}
        onCreatedToChange={onCreatedToChange}
      />

      {/* UX11 — Bulk selection toolbar (admin + RGC only) */}
      {showAdminPowerFeatures && selectedTicketIds.size > 0 && (
        <Paper
          elevation={3}
          sx={{
            p: 1.5,
            mb: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
            bgcolor: 'primary.50',
            border: '1px solid',
            borderColor: 'primary.200',
          }}
        >
          <Typography variant="body2" fontWeight={600}>
            {selectedTicketIds.size} selected
          </Typography>
          {isMobile ? (
            <>
              <Tooltip title="Bulk Assign">
                <IconButton size="small" onClick={() => setBulkAssignModalOpen(true)} aria-label="Bulk Assign" sx={{ p: 1 }}>
                  <PersonAddIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Change Status">
                <IconButton size="small" onClick={() => setBulkStatusModalOpen(true)} aria-label="Change Status" sx={{ p: 1 }}>
                  <SwapHorizIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          ) : (
            <>
              <Button size="small" variant="outlined" onClick={() => setBulkAssignModalOpen(true)}>
                Bulk Assign
              </Button>
              <Button size="small" variant="outlined" onClick={() => setBulkStatusModalOpen(true)}>
                Change Status
              </Button>
            </>
          )}
          <Box sx={{ ml: 'auto' }}>
            <Button size="small" color="inherit" onClick={clearSelection}>
              Clear
            </Button>
          </Box>
        </Paper>
      )}

      {/* UX11 — Select All row (admin + RGC only, when tickets exist) */}
      {showAdminPowerFeatures && filteredTickets.length > 0 && (
        <Box display="flex" alignItems="center" mb={0.5} pl={0.5}>
          <Checkbox
            size="small"
            checked={allSelected}
            indeterminate={selectedTicketIds.size > 0 && !allSelected}
            onChange={(e) => (e.target.checked ? selectAll() : clearSelection())}
            slotProps={{ input: { 'aria-label': allSelected ? 'Deselect all tickets' : 'Select all tickets' } }}
            sx={{ p: 0.5 }}
          />
          <Typography variant="caption" color="text.secondary">
            {allSelected ? 'Deselect all' : 'Select all'}
          </Typography>
        </Box>
      )}

      {filteredTickets.length === 0 && (
        <TicketEmptyState
          title="No tickets found"
          subtitle="No tickets match the selected filters. Try adjusting the filters or date range."
        />
      )}

      {filteredTickets.map((ticket) => {
        const menuOptions = getMenuOptions(ticket);

        const rightActions = (
          <>
            {/* UX11 — Per-ticket checkbox (admin + RGC only) */}
            {showAdminPowerFeatures && (
              <Checkbox
                size="small"
                checked={selectedTicketIds.has(ticket.ticketId)}
                onChange={(e) => toggleTicketSelection(ticket.ticketId, e.target.checked)}
                onClick={(e) => e.stopPropagation()}
                slotProps={{ input: { 'aria-label': `Select ticket ${ticket.ticketNumber || ticket.ticketId}` } }}
                sx={{ p: 0.5 }}
              />
            )}
            {menuOptions.length > 0 && (
              <IconButton
                size="small"
                onClick={(e) => handleMenuClick(e, ticket)}
                aria-label={`Actions for ticket ${ticket.ticketNumber || ticket.ticketId}`}
                aria-haspopup="true"
                sx={{ mt: -0.5, p: { xs: 1, sm: 0.5 } }}
              >
                <MoreVertIcon />
              </IconButton>
            )}
          </>
        );

        const canUpdateStatus =
          (hasAdminAccess || ticket.assigneeUserId === userId) && shouldShowUpdateStatus(ticket);

        return (
          <TicketAccordion
            key={ticket.ticketId}
            ticket={ticket}
            rightActions={rightActions}
            onOpenDetails={onOpenDetails}
            showDueDate={showAdminPowerFeatures}
            onStatusClick={canUpdateStatus ? handleStatusChipClick : undefined}
          />
        );
      })}

      <TablePagination
        component="div"
        count={page * pageSize + tickets.length + (tickets.length >= pageSize ? 1 : 0)}
        page={page}
        rowsPerPage={pageSize}
        rowsPerPageOptions={isMobile ? [] : [10, 20, 50]}
        onPageChange={(_, newPage) => onPageChange(newPage)}
        onRowsPerPageChange={(e) => onPageSizeChange(Number(e.target.value))}
      />

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{ paper: { sx: { maxWidth: '90vw' } } }}
      >
        {selectedTicket &&
          getMenuOptions(selectedTicket).map((option, index) => (
            <MenuItem key={index} onClick={option.action}>
              {option.label}
            </MenuItem>
          ))}
      </Menu>

      {/* Assign / Reassign Ticket Modal */}
      <Dialog
        open={assignModalOpen}
        onClose={() => {
          setAssignModalOpen(false);
          setSelectedAssignee(null);
          setAssigneeSearchQuery('');
          setIsReassign(false);
        }}
        maxWidth="sm"
        fullWidth
        aria-labelledby="assign-dialog-title"
      >
        <DialogTitle id="assign-dialog-title">{isReassign ? 'Reassign Ticket' : 'Assign Ticket'}</DialogTitle>
        <DialogContent dividers>
          {isReassign && selectedTicket?.assigneeName && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              This ticket is currently assigned to <strong>{selectedTicket.assigneeName}</strong>.
              Selecting a new assignee will replace the current assignment.
            </Alert>
          )}
          <Autocomplete
            sx={{ mt: 1 }}
            options={searchResults}
            value={selectedAssignee}
            loading={usersLoading}
            getOptionLabel={(option) => option.displayName}
            isOptionEqualToValue={(option, value) => option.userId === value.userId}
            onChange={(_event, newValue) => setSelectedAssignee(newValue)}
            onInputChange={(_event, newInputValue) => setAssigneeSearchQuery(newInputValue)}
            noOptionsText={
              assigneeSearchQuery.length < 2
                ? 'Type at least 2 characters to search'
                : 'No users found'
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Search Assignee"
                slotProps={{
                  input: {
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {usersLoading && <CircularProgress size={16} />}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  },
                }}
              />
            )}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setAssignModalOpen(false);
              setSelectedAssignee(null);
              setAssigneeSearchQuery('');
              setIsReassign(false);
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmAssignTicket}
            variant="contained"
            disabled={!selectedAssignee || changeAssignmentMutation.isPending}
          >
            {changeAssignmentMutation.isPending
              ? (isReassign ? 'Reassigning…' : 'Assigning…')
              : (isReassign ? 'Reassign' : 'Assign')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Update Status Modal */}
      <Dialog
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="status-dialog-title"
      >
        <DialogTitle id="status-dialog-title">Update Ticket Status</DialogTitle>
        <DialogContent dividers>
          <FormControl fullWidth sx={{ mt: 2, mb: 2 }} disabled={transitionsLoading}>
            <InputLabel>New Status</InputLabel>
            <Select
              value={selectedNewStatus?.statusId ?? ''}
              onChange={(e) => {
                const id = Number(e.target.value);
                setSelectedNewStatus(availableStatuses.find((s) => s.statusId === id) ?? null);
              }}
              label="New Status"
              startAdornment={
                transitionsLoading ? (
                  <CircularProgress size={16} sx={{ mr: 1 }} />
                ) : null
              }
            >
              {availableStatuses.map((status) => (
                <MenuItem key={status.statusId} value={status.statusId}>
                  {status.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Add Note (Optional)"
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder="Add any notes about this status update..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusModalOpen(false)}>Cancel</Button>
          <Button
            onClick={confirmStatusUpdate}
            variant="contained"
            disabled={!selectedNewStatus || changeStatusMutation.isPending}
          >
            {changeStatusMutation.isPending ? 'Updating…' : 'Update Status'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Ticket Modal */}
      <Dialog
        open={cancelModalOpen}
        onClose={() => {
          setCancelModalOpen(false);
          setSelectedTicket(null);
        }}
        maxWidth="sm"
        fullWidth
        aria-labelledby="cancel-dialog-title"
      >
        <DialogTitle id="cancel-dialog-title">Cancel Ticket</DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Reason for Cancellation"
            value={cancelNote}
            onChange={(e) => setCancelNote(e.target.value)}
            placeholder="Please provide a reason for cancelling this ticket..."
            sx={{ mt: 2 }}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setCancelModalOpen(false);
              setSelectedTicket(null);
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmCancelTicket}
            variant="contained"
            color="error"
            disabled={!cancelNote.trim() || !cancelledStatus || changeStatusMutation.isPending}
          >
            {changeStatusMutation.isPending ? 'Cancelling…' : 'Cancel Ticket'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* UX11 — Bulk Assign Modal (admin + RGC only) */}
      <Dialog
        open={bulkAssignModalOpen}
        onClose={() => {
          setBulkAssignModalOpen(false);
          setBulkAssignee(null);
          setBulkAssigneeQuery('');
        }}
        maxWidth="sm"
        fullWidth
        aria-labelledby="bulk-assign-dialog-title"
      >
        <DialogTitle id="bulk-assign-dialog-title">Bulk Assign Tickets</DialogTitle>
        <DialogContent dividers>
          <Alert severity="info" sx={{ mb: 2 }}>
            Assigning <strong>{selectedTicketIds.size}</strong> ticket(s) to a new assignee.
          </Alert>
          <Autocomplete
            sx={{ mt: 1 }}
            options={bulkSearchResults}
            value={bulkAssignee}
            loading={bulkUsersLoading}
            getOptionLabel={(option) => option.displayName}
            isOptionEqualToValue={(option, value) => option.userId === value.userId}
            onChange={(_event, newValue) => setBulkAssignee(newValue)}
            onInputChange={(_event, newInputValue) => setBulkAssigneeQuery(newInputValue)}
            noOptionsText={
              bulkAssigneeQuery.length < 2
                ? 'Type at least 2 characters to search'
                : 'No users found'
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Search Assignee"
                slotProps={{
                  input: {
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {bulkUsersLoading && <CircularProgress size={16} />}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  },
                }}
              />
            )}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setBulkAssignModalOpen(false);
              setBulkAssignee(null);
              setBulkAssigneeQuery('');
            }}
            disabled={bulkAssignPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleBulkAssign}
            variant="contained"
            disabled={!bulkAssignee || bulkAssignPending}
          >
            {bulkAssignPending ? 'Assigning…' : `Assign ${selectedTicketIds.size} Ticket(s)`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* UX11 — Bulk Status Change Modal (admin + RGC only) */}
      <Dialog
        open={bulkStatusModalOpen}
        onClose={() => {
          setBulkStatusModalOpen(false);
          setBulkNewStatus(null);
          setBulkStatusNote('');
        }}
        maxWidth="sm"
        fullWidth
        aria-labelledby="bulk-status-dialog-title"
      >
        <DialogTitle id="bulk-status-dialog-title">Bulk Change Status</DialogTitle>
        <DialogContent dividers>
          {bulkNewStatus
            ? (
              <Alert severity={bulkIneligibleCount > 0 ? 'warning' : 'success'} sx={{ mb: 2 }}>
                <strong>{bulkEligibleCount}</strong> of <strong>{selectedTickets.length}</strong> ticket(s) can transition to <strong>{bulkNewStatus.name}</strong>.
                {bulkIneligibleCount > 0 && ` ${bulkIneligibleCount} will be skipped (invalid transition).`}
              </Alert>
            )
            : (
              <Alert severity="info" sx={{ mb: 2 }}>
                Changing status for <strong>{selectedTicketIds.size}</strong> ticket(s). Select a target status below.
              </Alert>
            )
          }
          <FormControl fullWidth sx={{ mt: 1, mb: 2 }} disabled={!transitionsLoaded}>
            <InputLabel>New Status</InputLabel>
            <Select
              value={bulkNewStatus?.statusId ?? ''}
              onChange={(e) => {
                const id = Number(e.target.value);
                setBulkNewStatus(allStatusDefs.find((s) => s.statusId === id) ?? null);
              }}
              label="New Status"
            >
              {allStatusDefs.map((status) => (
                <MenuItem key={status.statusId} value={status.statusId}>
                  {status.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Add Note (Optional)"
            value={bulkStatusNote}
            onChange={(e) => setBulkStatusNote(e.target.value)}
            placeholder="Add any notes about this status update..."
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setBulkStatusModalOpen(false);
              setBulkNewStatus(null);
              setBulkStatusNote('');
            }}
            disabled={bulkStatusPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleBulkStatusChange}
            variant="contained"
            disabled={!bulkNewStatus || bulkStatusPending || bulkEligibleCount === 0}
          >
            {bulkStatusPending
              ? 'Updating…'
              : `Update ${bulkNewStatus ? bulkEligibleCount : selectedTicketIds.size} Ticket(s)`}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AllTickets;
