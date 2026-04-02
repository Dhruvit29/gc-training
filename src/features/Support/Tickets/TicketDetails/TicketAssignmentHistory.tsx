import React from 'react';
import { Box, CircularProgress, Divider, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import dayjs from 'dayjs';
import { TicketAssignmentHistory as TicketAssignmentHistoryItem } from '../../../../common/types/ticket';
import { useAssignmentHistory } from '../hooks/useTickets';

// ---------------------------------------------------------------------------
// Single history row
// ---------------------------------------------------------------------------

const AssignmentHistoryRow: React.FC<{ item: TicketAssignmentHistoryItem }> = ({ item }) => {
  const from = item.fromAssigneeName ?? 'Unassigned';
  const to = item.toAssigneeName ?? 'Unassigned';

  return (
    <Box sx={{ py: 1.5 }}>
      {/* Assignee transition: From → To */}
      <Box display="flex" alignItems="center" gap={0.75} mb={0.25} flexWrap="wrap">
        <Typography variant="body2" fontWeight={600} fontSize="0.875rem" color="text.secondary">
          {from}
        </Typography>
        <ArrowForwardIcon sx={{ fontSize: '0.9rem', color: 'text.secondary' }} />
        <Typography variant="body2" fontWeight={600} fontSize="0.875rem">
          {to}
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
};

// ---------------------------------------------------------------------------
// Assignment history section
// ---------------------------------------------------------------------------

const TicketAssignmentHistory: React.FC<{ ticketId: number }> = ({ ticketId }) => {
  const { data: history = [], isLoading } = useAssignmentHistory(ticketId);

  const sorted = [...history].sort(
    (a, b) => new Date(a.changedDate).getTime() - new Date(b.changedDate).getTime()
  );

  return (
    <Box mt={2}>
      <Divider sx={{ mb: 1.5 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Assignment History ({isLoading ? '…' : sorted.length})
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
          No assignment history yet.
        </Typography>
      )}

      {sorted.map((item, index) => (
        <React.Fragment key={item.historyId}>
          <AssignmentHistoryRow item={item} />
          {index < sorted.length - 1 && <Divider />}
        </React.Fragment>
      ))}
    </Box>
  );
};

export default TicketAssignmentHistory;
