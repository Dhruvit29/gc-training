import React from 'react';
import { Box, CircularProgress, Divider, Typography } from '@mui/material';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import LabelIcon from '@mui/icons-material/Label';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import dayjs from 'dayjs';
import { TicketTimelineEvent } from '../../../../common/types/ticket';
import { useTimeline } from '../hooks/useTickets';

// ---------------------------------------------------------------------------
// Icon helper
// ---------------------------------------------------------------------------

const eventIcon = (type: TicketTimelineEvent['type']): React.ReactElement => {
  const sx = { fontSize: '1.1rem' };
  switch (type) {
    case 'STATUS':     return <SwapHorizIcon sx={sx} />;
    case 'ASSIGNMENT': return <PersonAddAlt1Icon sx={sx} />;
    case 'COMMENT':    return <ChatBubbleOutlineIcon sx={sx} />;
    case 'TAG':        return <LabelIcon sx={sx} />;
    case 'AUDIT':      return <ManageSearchIcon sx={sx} />;
  }
};

// ---------------------------------------------------------------------------
// Single timeline event row
// ---------------------------------------------------------------------------

const TimelineEventRow: React.FC<{ event: TicketTimelineEvent }> = ({ event }) => (
  <Box display="flex" gap={1.5} py={1.5}>
    {/* Icon column */}
    <Box
      sx={{
        color: 'text.secondary',
        mt: 0.125,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'flex-start',
      }}
    >
      {eventIcon(event.type)}
    </Box>

    {/* Content column */}
    <Box flex={1} minWidth={0}>
      <Typography variant="body2" fontSize="0.875rem" sx={{ wordBreak: 'break-word' }}>
        {event.description}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {event.performedBy} · {dayjs(event.occurredAt).format('DD MMM YYYY, HH:mm')}
      </Typography>
    </Box>
  </Box>
);

// ---------------------------------------------------------------------------
// Unified activity timeline section
// ---------------------------------------------------------------------------

const TicketTimeline: React.FC<{ ticketId: number }> = ({ ticketId }) => {
  const { data: events = [], isLoading } = useTimeline(ticketId);

  return (
    <Box mt={2}>
      <Divider sx={{ mb: 1.5 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Activity Timeline ({isLoading ? '…' : events.length})
        </Typography>
      </Divider>

      {isLoading && (
        <Box display="flex" justifyContent="center" py={2}>
          <CircularProgress size={20} />
        </Box>
      )}

      {!isLoading && events.length === 0 && (
        <Typography
          variant="body2"
          color="text.secondary"
          textAlign="center"
          py={2}
          fontSize="0.875rem"
        >
          No activity recorded yet.
        </Typography>
      )}

      {events.map((event, index) => (
        <React.Fragment key={`${event.type}-${event.occurredAt}-${index}`}>
          <TimelineEventRow event={event} />
          {index < events.length - 1 && <Divider />}
        </React.Fragment>
      ))}
    </Box>
  );
};

export default TicketTimeline;
