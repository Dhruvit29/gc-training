import React from 'react';
import { Box, CircularProgress, Divider, Typography } from '@mui/material';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import dayjs from 'dayjs';
import { TicketAudit } from '../../../../common/types/ticket';
import { useAuditLog } from '../hooks/useTickets';

// ---------------------------------------------------------------------------
// Single audit entry row
// ---------------------------------------------------------------------------

const AuditRow: React.FC<{ item: TicketAudit }> = ({ item }) => (
  <Box display="flex" gap={1.5} py={1.5}>
    <Box sx={{ color: 'text.secondary', mt: 0.125, flexShrink: 0, display: 'flex', alignItems: 'flex-start' }}>
      <ManageSearchIcon sx={{ fontSize: '1.1rem' }} />
    </Box>
    <Box flex={1} minWidth={0}>
      <Typography variant="body2" fontSize="0.875rem" sx={{ wordBreak: 'break-word' }}>
        {item.action}
        {item.detail && (
          <Typography component="span" variant="body2" fontSize="0.8rem" color="text.secondary">
            {' — '}{item.detail}
          </Typography>
        )}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {item.performedByName ?? `User ${item.performedByUserId}`}
        {' · '}
        {dayjs(item.performedDate).format('DD MMM YYYY, HH:mm')}
      </Typography>
    </Box>
  </Box>
);

// ---------------------------------------------------------------------------
// Audit log section
// ---------------------------------------------------------------------------

const TicketAuditLog: React.FC<{ ticketId: number }> = ({ ticketId }) => {
  const { data: entries = [], isLoading } = useAuditLog(ticketId);

  return (
    <Box mt={2}>
      <Divider sx={{ mb: 1.5 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Audit Log ({isLoading ? '…' : entries.length})
        </Typography>
      </Divider>

      {isLoading && (
        <Box display="flex" justifyContent="center" py={2}>
          <CircularProgress size={20} />
        </Box>
      )}

      {!isLoading && entries.length === 0 && (
        <Typography
          variant="body2"
          color="text.secondary"
          textAlign="center"
          py={2}
          fontSize="0.875rem"
        >
          No audit entries recorded.
        </Typography>
      )}

      {entries.map((item, index) => (
        <React.Fragment key={item.auditId}>
          <AuditRow item={item} />
          {index < entries.length - 1 && <Divider />}
        </React.Fragment>
      ))}
    </Box>
  );
};

export default TicketAuditLog;
