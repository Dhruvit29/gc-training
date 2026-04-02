import React, { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Autocomplete,
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import CommentIcon from '@mui/icons-material/Comment';
import HistoryIcon from '@mui/icons-material/History';
import TimelineIcon from '@mui/icons-material/Timeline';
import VisibilityIcon from '@mui/icons-material/Visibility';
import LinkIcon from '@mui/icons-material/Link';
import GavelIcon from '@mui/icons-material/Gavel';
import dayjs from 'dayjs';
import { TicketDetails, TicketStatusChangeRequest, TicketUpdateRequest } from '../../../../common/types/ticket';
import { usePriorities, useStatuses, useStatusTransitions } from '../hooks/useTicketLookups';
import { useChangeStatus, useUpdateTicket, useTags, useAddTag, useRemoveTag, useTicketByNumber, TICKET_BY_NUMBER_QUERY_KEY } from '../hooks/useTickets';
import { useTagDefinitions } from '../hooks/useTicketLookups';
import { useSnackbar } from '../../../../common/components/SnackbarProvider';
import { getFieldSchema, buildContextValues, FieldConfig } from '../config/ticketFormSchema';
import useUserRole from '../../../../common/hooks/useUserRole';
import TicketComments from './TicketComments';
import TicketStatusHistory from './TicketStatusHistory';
import TicketAssignmentHistory from './TicketAssignmentHistory';
import TicketTimeline from './TicketTimeline';
import TicketWatchers from './TicketWatchers';
import TicketRelated from './TicketRelated';
import TicketAuditLog from './TicketAuditLog';

// ---------------------------------------------------------------------------
// Tab type for the detail panel
// ---------------------------------------------------------------------------

type DetailTab = 'comments' | 'history' | 'timeline' | 'watchers' | 'related' | 'audit';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface TicketDetailsModalProps {
  open: boolean;
  ticket: TicketDetails | null;
  onClose: () => void;
  /** Called with the server-returned ticket after a successful save. */
  onTicketUpdate?: (ticket: TicketDetails) => void;
}

// ---------------------------------------------------------------------------
// Edit-mode form values (mutable fields per T2.9 + T2.13)
// ---------------------------------------------------------------------------

interface EditValues {
  title: string;
  description: string;
  priorityId: number;
  department: string;
  dueDate: string;
  metadataFields: Record<string, string>;
}

const parseMetadata = (raw?: string | null): Record<string, string> => {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
  } catch {
    // Ignore malformed metadata — treat as empty
  }
  return {};
};

const toEditValues = (ticket: TicketDetails): EditValues => ({
  title: ticket.title ?? '',
  description: ticket.description ?? '',
  priorityId: ticket.priorityId ?? 0,
  department: ticket.department ?? '',
  // dueDate may be a full ISO datetime — extract just the date part for <input type="date">
  dueDate: ticket.dueDate ? ticket.dueDate.toString().slice(0, 10) : '',
  metadataFields: parseMetadata(ticket.metadata),
});

// ---------------------------------------------------------------------------
// View-mode detail row
// ---------------------------------------------------------------------------

const DetailRow = ({ label, value }: { label: string; value?: string | null }) => (
  <Box display="flex" gap={0.5}>
    <Typography fontWeight={600} minWidth={110} color="text.secondary" fontSize="0.8rem" flexShrink={0}>
      {label}:
    </Typography>
    <Typography fontSize="0.8rem">{value || '—'}</Typography>
  </Box>
);

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const TicketDetailsModal: React.FC<TicketDetailsModalProps> = ({
  open,
  ticket,
  onClose,
  onTicketUpdate,
}) => {
  const { showSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const { isAdmin, isRgc } = useUserRole();
  const showRelated = isAdmin || isRgc;
  const showAudit = isAdmin;
  const [currentTicket, setCurrentTicket] = useState<TicketDetails | null>(ticket);
  const [ticketNumCopied, setTicketNumCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newStatusId, setNewStatusId] = useState<number>(0);
  const [activeDetailTab, setActiveDetailTab] = useState<DetailTab>('comments');
  const [editValues, setEditValues] = useState<EditValues>({
    title: '',
    description: '',
    priorityId: 0,
    department: '',
    dueDate: '',
    metadataFields: {},
  });

  // Fetch full ticket to get metadata (list APIs may omit it)
  const { data: fullTicket } = useTicketByNumber(currentTicket?.ticketNumber ?? '');

  const { data: priorities = [] } = usePriorities();
  const { data: tagDefs = [] } = useTagDefinitions();
  const updateMutation = useUpdateTicket();
  const changeStatusMutation = useChangeStatus();
  const { data: allStatuses = [] } = useStatuses();
  const { data: transitions = [] } = useStatusTransitions(currentTicket?.statusId ?? 0);
  const { data: tags = [] } = useTags(currentTicket?.ticketId ?? 0);
  const addTagMutation = useAddTag(currentTicket?.ticketId ?? 0);
  const removeTagMutation = useRemoveTag(currentTicket?.ticketId ?? 0);

  // Sync internal state and reset edit mode/tab whenever the parent passes a new ticket.
  useEffect(() => {
    setCurrentTicket(ticket);
    setIsEditing(false);
    setNewStatusId(0);
    setActiveDetailTab('comments');
  }, [ticket]);

  if (!currentTicket) return null;

  // Derive field schema + parsed metadata for the current ticket.
  // Use fullTicket.metadata when available (list APIs may omit it).
  const metadataSchema: FieldConfig[] = getFieldSchema(
    currentTicket.topicName ?? '',
    currentTicket.subTopicName ?? ''
  );
  const activeTicket = fullTicket ?? currentTicket;
  const parsedMetadata = parseMetadata(activeTicket.metadata);
  const metadataValues = buildContextValues(activeTicket, parsedMetadata);
  const schemaKeys = new Set(metadataSchema.map((f) => f.key));
  // Keys present in metadata but not covered by the schema — rendered as plain text fallback.
  const unknownMetadataKeys = Object.keys(metadataValues).filter((k) => !schemaKeys.has(k));
  const hasMetadata = metadataSchema.length > 0 || unknownMetadataKeys.length > 0;
  const appliedTagCodes = new Set(tags.map((t) => t.tagCode ?? ''));
  const availableTagDefs = tagDefs.filter((def) => !appliedTagCodes.has(def.code));

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const startEditing = () => {
    const parsed = parseMetadata(activeTicket.metadata);
    setEditValues({
      ...toEditValues(activeTicket),
      metadataFields: buildContextValues(activeTicket, parsed),
    });
    setIsEditing(true);
  };

  const cancelEditing = () => setIsEditing(false);

  const handleStatusChange = () => {
    if (!newStatusId || newStatusId === currentTicket.statusId) return;
    const req: TicketStatusChangeRequest = { toStatusId: newStatusId };
    changeStatusMutation.mutate(
      { ticketId: currentTicket.ticketId, req },
      {
        onSuccess: (updated) => {
          setCurrentTicket(updated);
          setNewStatusId(0);
          showSnackbar('Status updated successfully', 'success');
          onTicketUpdate?.(updated);
        },
        onError: () => showSnackbar('Failed to update status. Please try again.', 'error'),
      }
    );
  };

  const handleSave = () => {
    const req: TicketUpdateRequest = {
      title: editValues.title || undefined,
      description: editValues.description || undefined,
      priorityId: editValues.priorityId || undefined,
      department: editValues.department || undefined,
      dueDate: editValues.dueDate || undefined,
      metadata:
        Object.keys(editValues.metadataFields).length > 0
          ? JSON.stringify(editValues.metadataFields)
          : undefined,
    };

    updateMutation.mutate(
      { ticketId: currentTicket.ticketId, req },
      {
        onSuccess: (updatedTicket) => {
          setCurrentTicket(updatedTicket);
          setIsEditing(false);
          queryClient.invalidateQueries({ queryKey: [TICKET_BY_NUMBER_QUERY_KEY, updatedTicket.ticketNumber] });
          showSnackbar('Ticket updated successfully', 'success');
          onTicketUpdate?.(updatedTicket);
        },
        onError: () => {
          showSnackbar('Failed to update ticket. Please try again.', 'error');
        },
      }
    );
  };

  const formatDate = (iso?: string | null) =>
    iso ? dayjs(iso).format('DD MMM YYYY') : null;

  const handleAddTag = (tagCode: string) => {
    addTagMutation.mutate(tagCode, {
      onError: () => showSnackbar('Failed to add tag. Please try again.', 'error'),
    });
  };

  const handleRemoveTag = (tagCode: string) => {
    removeTagMutation.mutate(tagCode, {
      onError: () => showSnackbar('Failed to remove tag. Please try again.', 'error'),
    });
  };

  // ---------------------------------------------------------------------------
  // Shared style constants for edit-mode form fields
  // ---------------------------------------------------------------------------

  const labelSx = { fontSize: '0.75rem' };
  const inputSx = { fontSize: '0.8rem' };

  // ---------------------------------------------------------------------------
  // Metadata field renderer (edit mode)
  // ---------------------------------------------------------------------------

  const renderMetadataField = (field: FieldConfig) => {
    const value = editValues.metadataFields[field.key] ?? '';
    const setField = (val: string) =>
      setEditValues({
        ...editValues,
        metadataFields: { ...editValues.metadataFields, [field.key]: val },
      });

    if (field.inputType === 'select') {
      return (
        <FormControl fullWidth size="small" key={field.key}>
          <InputLabel sx={labelSx}>{field.label}</InputLabel>
          <Select
            value={value}
            onChange={(e) => setField(e.target.value as string)}
            label={field.label}
            sx={inputSx}
          >
            {(field.options ?? []).map((opt) => (
              <MenuItem key={opt} value={opt} dense sx={inputSx}>
                {opt}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    }

    return (
      <TextField
        key={field.key}
        fullWidth
        size="small"
        label={field.label}
        value={value}
        onChange={(e) => setField(e.target.value)}
        multiline={field.inputType === 'textarea'}
        rows={field.inputType === 'textarea' ? 3 : undefined}
        slotProps={{ inputLabel: { sx: labelSx }, htmlInput: { style: inputSx } }}
      />
    );
  };

  // ---------------------------------------------------------------------------
  // View mode content
  // ---------------------------------------------------------------------------

  const ticketNumberStr = String(currentTicket.ticketNumber || currentTicket.ticketId);
  const handleCopyTicketNumber = () => {
    navigator.clipboard.writeText(ticketNumberStr).then(() => {
      setTicketNumCopied(true);
      setTimeout(() => setTicketNumCopied(false), 1500);
    });
  };

  const viewContent = (
    <Box display="flex" flexDirection="column" gap={0.5}>
      {/* Ticket # row with copy-to-clipboard (UX8) */}
      <Box display="flex" gap={0.5} alignItems="center">
        <Typography fontWeight={600} minWidth={110} color="text.secondary" fontSize="0.8rem" flexShrink={0}>
          Ticket #:
        </Typography>
        <Typography fontSize="0.8rem" fontWeight={700}>{ticketNumberStr}</Typography>
        <Tooltip title={ticketNumCopied ? 'Copied!' : 'Copy ticket number'}>
          <IconButton
            size="small"
            onClick={handleCopyTicketNumber}
            sx={{ p: 0.25, color: ticketNumCopied ? 'success.main' : 'text.disabled' }}
          >
            {ticketNumCopied
              ? <CheckIcon sx={{ fontSize: 13 }} />
              : <ContentCopyIcon sx={{ fontSize: 13 }} />}
          </IconButton>
        </Tooltip>
      </Box>

      {/* Title + status selector on the same row */}
      <Box display="flex" alignItems="center" gap={1}>
        <Typography fontWeight={600} minWidth={110} color="text.secondary" fontSize="0.8rem" flexShrink={0}>
          Title:
        </Typography>
        <Typography fontSize="0.8rem" flex={1}>{currentTicket.title || '—'}</Typography>
        {/* Status — inline selector for admins, plain text for others */}
        {isAdmin ? (
          <Box display="flex" alignItems="center" gap={0.5} flexShrink={0}>
            <Select
              variant="outlined"
              size="small"
              value={newStatusId || (currentTicket.statusId ?? 0)}
              onChange={(e) => setNewStatusId(Number(e.target.value))}
              sx={{ fontSize: '0.75rem', height: 28, '.MuiSelect-select': { py: '4px', px: '8px' } }}
            >
              <MenuItem value={currentTicket.statusId ?? 0} dense sx={{ fontSize: '0.8rem' }}>
                {currentTicket.statusName ?? currentTicket.status}
              </MenuItem>
              {transitions
                .map((t) => allStatuses.find((s) => s.statusId === t.toStatusId))
                .filter((s): s is NonNullable<typeof s> => !!s && s.statusId !== currentTicket.statusId)
                .map((s) => (
                  <MenuItem key={s.statusId} value={s.statusId} dense sx={{ fontSize: '0.8rem' }}>
                    {s.name}
                  </MenuItem>
                ))}
            </Select>
            {newStatusId !== 0 && newStatusId !== currentTicket.statusId && (
              <Tooltip title="Confirm status change">
                <span>
                  <IconButton
                    size="small"
                    color="success"
                    onClick={handleStatusChange}
                    disabled={changeStatusMutation.isPending}
                    sx={{ p: 0.25 }}
                  >
                    {changeStatusMutation.isPending
                      ? <CircularProgress size={13} />
                      : <CheckIcon sx={{ fontSize: 15 }} />}
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Box>
        ) : null}
      </Box>

      <DetailRow label="Description" value={fullTicket?.description ?? currentTicket.description} />

      <Divider sx={{ my: 0.5 }} />

      {/* Core fields — 2-column on md+, single column on mobile */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, columnGap: 2, rowGap: 0.25 }}>
        <DetailRow label="Topic" value={currentTicket.topicName} />
        <DetailRow label="Sub Topic" value={currentTicket.subTopicName} />
        <DetailRow label="Type" value={currentTicket.typeName} />
        <DetailRow label="Priority" value={currentTicket.priorityName} />
        <DetailRow label="Status" value={currentTicket.statusName ?? currentTicket.status} />
        <DetailRow label="Department" value={currentTicket.department} />
        {currentTicket.dueDate && <DetailRow label="Due Date" value={formatDate(currentTicket.dueDate)} />}
      </Box>

      {/* Dynamic metadata context fields — schema-driven with plain-text fallback */}
      {hasMetadata && (
        <>
          <Divider sx={{ my: 0.5 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Context Information
            </Typography>
          </Divider>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, columnGap: 2, rowGap: 0.25 }}>
            {metadataSchema.map((field) => (
              <DetailRow key={field.key} label={field.label} value={metadataValues[field.key]} />
            ))}
            {unknownMetadataKeys.map((key) => (
              <DetailRow key={key} label={key} value={metadataValues[key]} />
            ))}
          </Box>
        </>
      )}

      <Divider sx={{ my: 0.5 }} />

      {/* Assignment — 2-column on md+, single column on mobile */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, columnGap: 2, rowGap: 0.25 }}>
        <DetailRow label="Assigned To" value={currentTicket.assigneeName ?? 'Unassigned'} />
        <DetailRow label="Raised By" value={currentTicket.requesterName} />
        <DetailRow label="Created" value={formatDate(currentTicket.createdDate)} />
        <DetailRow
          label="Last Updated"
          value={formatDate(currentTicket.updatedDate ?? currentTicket.revisionDate)}
        />
      </Box>

      {/* Tags — read-only for viewers; admins can add/remove */}
      {(isAdmin || tags.length > 0) && (
        <Box display="flex" gap={1} alignItems="flex-start" mt={0.5}>
          <Typography fontWeight={600} minWidth={140} color="text.secondary" fontSize="0.875rem">
            Tags:
          </Typography>
          <Box display="flex" flexDirection="column" gap={0.5} flex={1}>
            {tags.length > 0 && (
              <Box display="flex" gap={0.5} flexWrap="wrap">
                {tags.map((tag) => (
                  <Chip
                    key={tag.ticketTagId}
                    label={tag.tagName ?? tag.tagCode ?? ''}
                    size="small"
                    variant="outlined"
                    onDelete={isAdmin ? () => handleRemoveTag(tag.tagCode ?? '') : undefined}
                    sx={{ height: 20, fontSize: '0.75rem' }}
                  />
                ))}
              </Box>
            )}
            {isAdmin && availableTagDefs.length > 0 && (
              <Autocomplete
                options={availableTagDefs}
                getOptionLabel={(opt) => opt.name}
                value={null}
                onChange={(_, def) => {
                  if (def) handleAddTag(def.code);
                }}
                renderInput={(params) => (
                  <TextField {...params} size="small" placeholder="Add tag…" variant="outlined" />
                )}
                sx={{ maxWidth: 240 }}
              />
            )}
          </Box>
        </Box>
      )}
    </Box>
  );

  // ---------------------------------------------------------------------------
  // Edit mode content — 2-column compact layout matching CreateTicketDialog
  // ---------------------------------------------------------------------------


  const editContent = (
    <Box display="flex" flexDirection="column" gap={1.5}>
      {/* Breadcrumb */}
      <Typography variant="caption" color="text.secondary">
        {currentTicket.ticketNumber}
        {currentTicket.topicName ? ` · ${currentTicket.topicName}` : ''}
        {currentTicket.subTopicName ? ` → ${currentTicket.subTopicName}` : ''}
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.5 }}>
        {/* Title — full width */}
        <Box sx={{ gridColumn: '1 / -1' }}>
          <TextField
            fullWidth size="small" label="Title"
            value={editValues.title}
            onChange={(e) => setEditValues({ ...editValues, title: e.target.value })}
            slotProps={{ inputLabel: { sx: labelSx }, htmlInput: { style: inputSx } }}
          />
        </Box>

        {/* Priority */}
        <FormControl fullWidth size="small">
          <InputLabel sx={labelSx}>Priority</InputLabel>
          <Select
            value={editValues.priorityId === 0 ? '' : editValues.priorityId}
            onChange={(e) => setEditValues({ ...editValues, priorityId: Number(e.target.value) })}
            label="Priority"
            sx={inputSx}
          >
            <MenuItem value=""><em>None</em></MenuItem>
            {priorities.map((p) => (
              <MenuItem key={p.priorityId} value={p.priorityId} dense sx={inputSx}>{p.name}</MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Department */}
        <TextField
          fullWidth size="small" label="Department"
          value={editValues.department}
          onChange={(e) => setEditValues({ ...editValues, department: e.target.value })}
          slotProps={{ inputLabel: { sx: labelSx }, htmlInput: { style: inputSx } }}
        />

        {/* Due Date */}
        <TextField
          fullWidth size="small" type="date" label="Due Date"
          value={editValues.dueDate}
          onChange={(e) => setEditValues({ ...editValues, dueDate: e.target.value })}
          slotProps={{ inputLabel: { shrink: true, sx: labelSx }, htmlInput: { style: inputSx } }}
        />

        {/* Description — full width */}
        <Box sx={{ gridColumn: '1 / -1' }}>
          <TextField
            fullWidth size="small" multiline rows={3} label="Description"
            value={editValues.description}
            onChange={(e) => setEditValues({ ...editValues, description: e.target.value })}
            slotProps={{ inputLabel: { sx: labelSx }, htmlInput: { style: inputSx } }}
          />
        </Box>

        {/* Dynamic metadata fields — 2-column, textarea spans full width */}
        {metadataSchema.length > 0 && (
          <>
            <Box sx={{ gridColumn: '1 / -1' }}>
              <Divider>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Context Information
                </Typography>
              </Divider>
            </Box>
            {metadataSchema.map((field) => (
              <Box key={field.key} sx={{ gridColumn: field.inputType === 'textarea' ? '1 / -1' : undefined }}>
                {renderMetadataField(field)}
              </Box>
            ))}
          </>
        )}
      </Box>
    </Box>
  );

  // ---------------------------------------------------------------------------
  // Dialog
  // ---------------------------------------------------------------------------

  return (
    <Dialog
      open={open}
      onClose={isEditing ? undefined : onClose}
      maxWidth="md"
      fullWidth
      fullScreen={fullScreen}
      aria-labelledby="ticket-details-dialog-title"
    >
      <DialogTitle id="ticket-details-dialog-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pr: 1 }}>
        <span>{isEditing ? 'Edit Ticket' : 'Ticket Details'}</span>
        <Box display="flex" gap={0.5}>
          {isEditing ? (
            <>
              <Tooltip title="Save changes">
                <span>
                  <IconButton size="small" color="success" onClick={handleSave} disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? <CircularProgress size={16} /> : <CheckIcon fontSize="small" />}
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title="Cancel editing">
                <span>
                  <IconButton size="small" onClick={cancelEditing} disabled={updateMutation.isPending}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </>
          ) : (
            <>
              <Tooltip title="Edit ticket">
                <span>
                  <IconButton size="small" onClick={startEditing}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title="Close">
                <span>
                  <IconButton size="small" onClick={onClose}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </>
          )}
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        {isEditing ? editContent : viewContent}
        <Box mt={2}>
            <Tabs
              value={activeDetailTab}
              onChange={(_, val: DetailTab) => setActiveDetailTab(val)}
              variant={fullScreen ? 'scrollable' : 'fullWidth'}
              scrollButtons={fullScreen ? 'auto' : false}
              allowScrollButtonsMobile
              sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 36 }}
            >
              {(
                [
                  { label: 'Comments', value: 'comments', icon: <CommentIcon sx={{ fontSize: 14 }} /> },
                  { label: 'History', value: 'history', icon: <HistoryIcon sx={{ fontSize: 14 }} /> },
                  { label: 'Timeline', value: 'timeline', icon: <TimelineIcon sx={{ fontSize: 14 }} /> },
                  { label: 'Watchers', value: 'watchers', icon: <VisibilityIcon sx={{ fontSize: 14 }} /> },
                  ...(showRelated ? [{ label: 'Related', value: 'related', icon: <LinkIcon sx={{ fontSize: 14 }} /> }] : []),
                  ...(showAudit ? [{ label: 'Audit', value: 'audit', icon: <GavelIcon sx={{ fontSize: 14 }} /> }] : []),
                ] as { label: string; value: DetailTab; icon: React.ReactNode }[]
              ).map((tab) => (
                <Tab
                  key={tab.value}
                  label={tab.label}
                  value={tab.value}
                  icon={tab.icon as React.ReactElement}
                  iconPosition="start"
                  sx={{ minHeight: 36, py: 0, fontSize: '0.75rem', textTransform: 'none' }}
                />
              ))}
            </Tabs>

            {activeDetailTab === 'comments' && (
              <TicketComments ticketId={currentTicket.ticketId} isAdmin={isAdmin} />
            )}

            {activeDetailTab === 'history' && (
              <>
                <TicketStatusHistory ticketId={currentTicket.ticketId} />
                <TicketAssignmentHistory ticketId={currentTicket.ticketId} />
              </>
            )}

            {activeDetailTab === 'timeline' && (
              <TicketTimeline ticketId={currentTicket.ticketId} />
            )}

            {activeDetailTab === 'watchers' && (
              <TicketWatchers ticketId={currentTicket.ticketId} />
            )}

            {activeDetailTab === 'related' && showRelated && (
              <TicketRelated
                ticketId={currentTicket.ticketId}
                topicId={currentTicket.topicId}
                requesterUserId={currentTicket.requesterUserId}
              />
            )}

            {activeDetailTab === 'audit' && showAudit && (
              <TicketAuditLog ticketId={currentTicket.ticketId} />
            )}
          </Box>
      </DialogContent>
    </Dialog>
  );
};

export default TicketDetailsModal;
