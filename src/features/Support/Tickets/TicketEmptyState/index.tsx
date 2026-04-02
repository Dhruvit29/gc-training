import React from 'react';
import { Box, Button, Typography, useTheme } from '@mui/material';
import InboxIcon from '@mui/icons-material/Inbox';
import AddIcon from '@mui/icons-material/Add';

interface TicketEmptyStateProps {
  /** Primary heading shown below the icon. */
  title?: string;
  /** Secondary message giving context on why the list is empty. */
  subtitle?: string;
  /** When provided, a "Create Ticket" CTA button is rendered. */
  onCreateTicket?: () => void;
}

const TicketEmptyState: React.FC<TicketEmptyStateProps> = ({
  title = 'No tickets found',
  subtitle = 'No tickets match the selected filters.',
  onCreateTicket,
}) => {
  const theme = useTheme();

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      py={8}
      gap={1.5}
    >
      <InboxIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
      <Typography variant="h6" color="text.secondary" fontWeight={600}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.disabled" textAlign="center" maxWidth={320}>
        {subtitle}
      </Typography>
      {onCreateTicket && (
        <Button
          variant="contained"
          size="small"
          startIcon={<AddIcon />}
          onClick={onCreateTicket}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: 2,
            backgroundColor: '#F5704A',
            color: theme.palette.getContrastText('#F5704A'),
            fontWeight: 'bold',
            '&:hover': { backgroundColor: '#F5704A', opacity: 0.9 },
          }}
        >
          Create Ticket
        </Button>
      )}
    </Box>
  );
};

export default TicketEmptyState;
