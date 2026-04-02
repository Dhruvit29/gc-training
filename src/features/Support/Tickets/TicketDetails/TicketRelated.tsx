import React from 'react';
import {
  Alert,
  Box,
  Chip,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Skeleton,
  Typography,
} from '@mui/material';
import dayjs from 'dayjs';
import { useRelatedTickets } from '../hooks/useTickets';
import { TicketDetails } from '../../../../common/types/ticket';
import { TicketStatus } from '../../../../common/types/enums';
import { getStatusChipColors } from '../StatusChip/statusUtils';
import { useTheme } from '@mui/material/styles';

interface TicketRelatedProps {
  ticketId: number;
  topicId?: number | null;
  requesterUserId?: number | null;
  onOpenDetails?: (ticket: TicketDetails) => void;
}

const TicketRelated: React.FC<TicketRelatedProps> = ({
  ticketId,
  topicId,
  requesterUserId,
  onOpenDetails,
}) => {
  const theme = useTheme();
  const { data: related = [], isLoading, isError } = useRelatedTickets(
    ticketId,
    topicId,
    requesterUserId
  );

  if (isLoading) {
    return (
      <Box sx={{ pt: 2 }}>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} variant="rectangular" height={52} sx={{ mb: 1, borderRadius: 1 }} />
        ))}
      </Box>
    );
  }

  if (isError) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        Failed to load related tickets.
      </Alert>
    );
  }

  if (related.length === 0) {
    return (
      <Box sx={{ pt: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="text.disabled">
          No related tickets found.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ pt: 1 }}>
      <List disablePadding>
        {related.map((ticket, index) => {
          const chipColors = ticket.status
            ? getStatusChipColors(ticket.status as TicketStatus, theme.palette.mode)
            : null;
          return (
            <React.Fragment key={ticket.ticketId}>
              {index > 0 && <Divider />}
              <ListItemButton
                onClick={() => onOpenDetails?.(ticket)}
                sx={{ py: 1, px: 1.5, borderRadius: 1 }}
              >
                <ListItemText
                  primary={
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography
                        variant="body2"
                        fontWeight={700}
                        sx={{ textTransform: 'uppercase', minWidth: 90 }}
                      >
                        {ticket.ticketNumber || `#${ticket.ticketId}`}
                      </Typography>
                      <Typography variant="body2" noWrap sx={{ flex: 1 }}>
                        {ticket.title}
                      </Typography>
                      {chipColors && (
                        <Chip
                          label={ticket.statusName ?? ticket.status}
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: '0.65rem',
                            fontWeight: 600,
                            bgcolor: chipColors.bg,
                            color: chipColors.text,
                            textTransform: 'uppercase',
                          }}
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary">
                      {ticket.topicName}
                      {ticket.subTopicName ? ` › ${ticket.subTopicName}` : ''}
                      {' · '}
                      {ticket.requesterName ?? 'Unknown'}
                      {' · '}
                      {ticket.createdDate ? dayjs(ticket.createdDate).format('DD MMM YYYY') : ''}
                    </Typography>
                  }
                />
              </ListItemButton>
            </React.Fragment>
          );
        })}
      </List>
    </Box>
  );
};

export default TicketRelated;
