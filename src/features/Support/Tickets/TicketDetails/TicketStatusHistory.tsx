import React from 'react';
import { Box, CircularProgress, Divider, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import dayjs from 'dayjs';
import { TicketStatusHistory as TicketStatusHistoryItem } from '../../../../common/types/ticket';
import { useStatusHistory } from '../hooks/useTickets';

// ---------------------------------------------------------------------------
// Single history row
// ---------------------------------------------------------------------------

const StatusHistoryRow: React.FC<{ item: TicketStatusHistoryItem }> = ({ item }) => (
  <Box sx={{ py: 1.5 }}>
    {/* Status transition: From → To */}
    <Box display="flex" alignItems="center" gap={0.75} mb={0.25} flexWrap="wrap">
      <Typography variant="body2" fontWeight={600} fontSize="0.875rem">
        {item.fromStatusName ?? '—'}
      </Typography>
      <ArrowForwardIcon sx={{ fontSize: '0.9rem', color: 'text.secondary' }} />
      <Typography variant="body2" fontWeight={600} fontSize="0.875rem" color="primary.main">
        {item.toStatusName}
      </Typography>
    </Box>

    {/* Meta: changed by + date */}
    <Typography variant="caption" color="text.secondary">
      {item.changedByName ?? 'Unknown'} · {dayjs(item.changedDate).format('DD MMM YYYY, HH:mm')}
    </Typography>

    {/* Optional note */}
    {item.note && (
      <Typography
        variant="body2"
        fontSize="0.8rem"
        color="text.secondary"
        sx={{ mt: 0.5, fontStyle: 'italic' }}
      >
        {item.note}
      </Typography>
    )}
  </Box>
);

// ---------------------------------------------------------------------------
// Status history section
// ---------------------------------------------------------------------------

const TicketStatusHistory: React.FC<{ ticketId: number }> = ({ ticketId }) => {
  const { data: history = [], isLoading } = useStatusHistory(ticketId);

  const sorted = [...history].sort(
    (a, b) => new Date(a.changedDate).getTime() - new Date(b.changedDate).getTime()
  );

  return (
    <Box mt={2}>
      <Divider sx={{ mb: 1.5 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Status History ({isLoading ? '…' : sorted.length})
        </Typography>
      </Divider>

      {isLoading && (
        <Box display="flex" justifyContent="center" py={2}>
          <CircularProgress size={20} />
        </Box>
      )}

      {!isLoading && sorted.length === 0 && (
        <Typography
          variant="body2"
          color="text.secondary"
          textAlign="center"
          py={2}
          fontSize="0.875rem"
        >
          No status history yet.
        </Typography>
      )}

      {sorted.map((item, index) => (
        <React.Fragment key={item.historyId}>
          <StatusHistoryRow item={item} />
          {index < sorted.length - 1 && <Divider />}
        </React.Fragment>
      ))}
    </Box>
  );
};

export default TicketStatusHistory;
