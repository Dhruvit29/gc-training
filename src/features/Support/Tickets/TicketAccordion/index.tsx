import React, { useState } from 'react';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Chip,
    Divider,
    IconButton,
    Tooltip,
    Typography,
    useMediaQuery,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonOffIcon from '@mui/icons-material/PersonOff';
import { useTheme } from '@mui/material/styles';
import dayjs from 'dayjs';
import { TicketDetails } from '../../../../common/types/ticket';
import { TicketPriority, TicketStatus } from '../../../../common/types/enums';
import StatusChip from '../StatusChip/StatusChip';
import PriorityChip from '../PriorityChip/PriorityChip';
import { getStatusColors } from '../StatusChip/statusUtils';
import { getFieldSchema, buildContextValues } from '../config/ticketFormSchema';
import { useTags } from '../hooks/useTickets';

export interface TicketAccordionProps {
    ticket: TicketDetails;
    rightActions?: React.ReactNode;
    onOpenDetails?: (ticket: TicketDetails) => void;
    /** When true, renders the SLA / due date indicator chip (admin + RGC only). */
    showDueDate?: boolean;
    /** When provided, the status chip becomes clickable and calls this handler. */
    onStatusClick?: (ticket: TicketDetails) => void;
}

// ---------------------------------------------------------------------------
// Due date chip — color-coded by time remaining (UX13)
// ---------------------------------------------------------------------------

const parseMetadata = (raw?: string | null): Record<string, string> => {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  } catch { /* ignore */ }
  return {};
};

interface DueDateChipStyle { label: string; bg: string; text: string }

const getDueDateChipStyle = (dueDate: string): DueDateChipStyle => {
    const daysLeft = dayjs(dueDate).diff(dayjs(), 'day');
    if (daysLeft < 0)   return { label: `Overdue ${Math.abs(daysLeft)}d`, bg: 'rgba(244,67,54,0.14)', text: '#c62828' };
    if (daysLeft === 0) return { label: 'Due today',                       bg: 'rgba(244,67,54,0.14)', text: '#c62828' };
    if (daysLeft <= 3)  return { label: `${daysLeft}d left`,               bg: 'rgba(255,152,0,0.18)', text: '#e65100' };
    return                     { label: `${daysLeft}d left`,               bg: 'rgba(76,175,80,0.14)', text: '#2e7d32' };
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const TicketAccordion: React.FC<TicketAccordionProps> = ({
    ticket,
    rightActions,
    onOpenDetails,
    showDueDate = false,
    onStatusClick,
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const statusColors = getStatusColors(ticket.status ?? '', theme.palette.mode);
    const { data: tags = [] } = useTags(ticket.ticketId);
    const [copied, setCopied] = useState(false);

    const handleHeaderClick = (e: React.MouseEvent) => {
        if (onOpenDetails) {
            e.stopPropagation();
            onOpenDetails(ticket);
        }
    };

    const handleCopyTicketNumber = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigator.clipboard.writeText(String(ticket.ticketNumber || ticket.ticketId)).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        });
    };

    // A2 — keyboard activation for the ticket-number "button" box
    const handleHeaderKeyDown = (e: React.KeyboardEvent) => {
        if ((e.key === 'Enter' || e.key === ' ') && onOpenDetails) {
            e.preventDefault();
            e.stopPropagation();
            onOpenDetails(ticket);
        }
    };

    const dueDateStyle = showDueDate && ticket.dueDate ? getDueDateChipStyle(ticket.dueDate) : null;

    const DetailRow = ({ label, value }: { label: string; value: string }) => (
        <Box display="flex" gap={0.5} flexDirection={{ xs: 'column', sm: 'row' }}>
            <Typography fontWeight={500} color="text.secondary" minWidth={{ sm: '90px' }} fontSize="0.78rem" flexShrink={0}>
                {label}:
            </Typography>
            <Typography fontSize="0.78rem">{value}</Typography>
        </Box>
    );

    const contextSchema = getFieldSchema(ticket.topicName ?? '', ticket.subTopicName ?? '');
    const contextValues = buildContextValues(ticket, parseMetadata(ticket.metadata));
    const hasContext = contextSchema.length > 0 && contextSchema.some((f) => contextValues[f.key]);

    return (
        <Accordion
            key={ticket.ticketId}
            data-ticket-id={ticket.ticketId}
            elevation={0}
            disableGutters
            sx={{
                borderRadius: '6px !important',
                mb: 0.75,
                '&:before': { display: 'none' },
                border: '1px solid rgba(0,0,0,0.10)',
                borderLeft: `3px solid ${statusColors.border}`,
                backgroundColor: 'background.paper',
                transition: 'box-shadow 0.15s',
                '&:hover': { boxShadow: '0 2px 10px rgba(0,0,0,0.07)' },
                '&.Mui-expanded': { boxShadow: '0 2px 10px rgba(0,0,0,0.07)' },
            }}
        >
            <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ fontSize: 18, color: 'text.disabled' }} />}
                sx={{
                    flexDirection: 'row-reverse',
                    minHeight: 44,
                    '&.Mui-expanded': { minHeight: 44 },
                    px: 1.5,
                    '& .MuiAccordionSummary-content': {
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.25,
                        marginLeft: 1,
                        my: '6px',
                        '&.Mui-expanded': { my: '6px' },
                    },
                }}
            >
                {/* Main header row — wraps on mobile so chips fall to second line */}
                <Box display="flex" alignItems="center" width="100%" gap={1} flexWrap={{ xs: 'wrap', sm: 'nowrap' }}>
                    {/* Ticket number — opens details on click */}
                    <Box
                        onClick={handleHeaderClick}
                        onKeyDown={handleHeaderKeyDown}
                        role={onOpenDetails ? 'button' : undefined}
                        tabIndex={onOpenDetails ? 0 : undefined}
                        aria-label={
                            onOpenDetails
                                ? `Open details for ticket ${ticket.ticketNumber || ticket.ticketId}`
                                : undefined
                        }
                        sx={{
                            cursor: onOpenDetails ? 'pointer' : 'default',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.25,
                        }}
                    >
                        <Typography
                            fontSize="0.72rem"
                            fontWeight={700}
                            color="text.secondary"
                            sx={{ fontFamily: 'monospace', letterSpacing: 0.5, textTransform: 'uppercase' }}
                        >
                            {ticket.ticketNumber || ticket.ticketId}
                        </Typography>
                        {/* A1 — explicit aria-label on icon-only button */}
                        <Tooltip title={copied ? 'Copied!' : 'Copy ticket number'}>
                            <IconButton
                                size="small"
                                onClick={handleCopyTicketNumber}
                                aria-label={copied ? 'Ticket number copied' : 'Copy ticket number'}
                                sx={{ p: { xs: 0.75, sm: 0.25 }, color: copied ? 'success.main' : 'text.disabled' }}
                            >
                                {copied
                                    ? <CheckIcon sx={{ fontSize: 11 }} />
                                    : <ContentCopyIcon sx={{ fontSize: 11 }} />}
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {/* Title — fills remaining space with ellipsis if too long */}
                    <Typography
                        fontSize="0.875rem"
                        fontWeight={500}
                        sx={{
                            flex: 1,
                            minWidth: 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            textAlign: 'left',
                            color: 'text.primary',
                        }}
                    >
                        {ticket.title}
                    </Typography>

                    {/* Chips + actions — right side; on mobile wraps below title */}
                    <Box
                        display="flex"
                        alignItems="center"
                        gap={0.75}
                        flexShrink={0}
                        sx={{ width: { xs: '100%', sm: 'auto' }, mt: { xs: 0.25, sm: 0 } }}
                    >
                        {dueDateStyle && (
                            isMobile ? (
                                <Tooltip title={dueDateStyle.label}>
                                    <CalendarTodayIcon sx={{ fontSize: 14, color: dueDateStyle.text }} />
                                </Tooltip>
                            ) : (
                                <Chip
                                    label={dueDateStyle.label}
                                    size="small"
                                    sx={{
                                        height: 18,
                                        fontSize: '0.68rem',
                                        fontWeight: 700,
                                        bgcolor: dueDateStyle.bg,
                                        color: dueDateStyle.text,
                                    }}
                                />
                            )
                        )}
                        {!ticket.assigneeName && (
                            isMobile ? (
                                <Tooltip title="Unassigned">
                                    <PersonOffIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
                                </Tooltip>
                            ) : (
                                <Chip
                                    label="Unassigned"
                                    size="small"
                                    variant="outlined"
                                    sx={{ height: 18, fontSize: '0.63rem', fontWeight: 600, color: 'text.disabled', borderColor: 'divider' }}
                                />
                            )
                        )}
                        {ticket.priority && <PriorityChip priority={ticket.priority as TicketPriority} />}
                        {ticket.status && (
                            onStatusClick
                                ? (
                                    <Box
                                        onClick={(e) => { e.stopPropagation(); onStatusClick(ticket); }}
                                        sx={{ cursor: 'pointer' }}
                                        role="button"
                                        aria-label={`Change status for ticket ${ticket.ticketNumber || ticket.ticketId}`}
                                    >
                                        <StatusChip status={ticket.status as TicketStatus} />
                                    </Box>
                                )
                                : <StatusChip status={ticket.status as TicketStatus} />
                        )}
                        {rightActions}
                    </Box>
                </Box>

                {/* Tag chips — second row, visible without expanding */}
                {tags.length > 0 && (
                    <Box
                        display="flex"
                        gap={0.5}
                        flexWrap="wrap"
                        pl={0.25}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {tags.map((tag) => (
                            <Chip
                                key={tag.ticketTagId}
                                label={tag.tagName ?? tag.tagCode ?? ''}
                                size="small"
                                variant="outlined"
                                sx={{ height: 16, fontSize: '0.63rem', fontWeight: 600, borderColor: 'divider' }}
                            />
                        ))}
                    </Box>
                )}
            </AccordionSummary>

            <AccordionDetails
                sx={{
                    borderTop: '1px solid rgba(0,0,0,0.08)',
                    px: 2,
                    py: 1,
                }}
            >
                <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} columnGap={2} rowGap={0.4}>
                    <DetailRow label="Topic" value={ticket.topicName ?? '—'} />
                    <DetailRow label="Sub-topic" value={ticket.subTopicName ?? '—'} />
                    <DetailRow label="Raised By" value={ticket.requesterName ?? 'Unknown'} />
                    <DetailRow label="Assigned To" value={ticket.assigneeName ?? 'Unassigned'} />
                    <DetailRow label="Department" value={ticket.department ?? '—'} />
                    <DetailRow
                        label="Created"
                        value={ticket.createdDate ? dayjs(ticket.createdDate).format('DD MMM YYYY') : 'N/A'}
                    />
                </Box>
                {(ticket.description ?? ticket.comment) && (
                    <Box mt={0.75} pt={0.75} sx={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                        <DetailRow label="Description" value={ticket.description ?? ticket.comment ?? '—'} />
                    </Box>
                )}
                {hasContext && (
                    <>
                        <Divider sx={{ my: 0.75 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                Context Information
                            </Typography>
                        </Divider>
                        <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} columnGap={2} rowGap={0.4}>
                            {contextSchema.map((field) => (
                                contextValues[field.key]
                                    ? <DetailRow key={field.key} label={field.label} value={contextValues[field.key]} />
                                    : null
                            ))}
                        </Box>
                    </>
                )}
            </AccordionDetails>
        </Accordion>
    );
};

export default TicketAccordion;
