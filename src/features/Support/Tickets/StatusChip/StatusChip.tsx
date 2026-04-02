import React from 'react';
import { Chip } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { TicketStatus } from '../../../../common/types/enums';
import { statusLabel, getStatusChipColors } from './statusUtils';

interface StatusChipProps {
  status: TicketStatus;
}

const StatusChip: React.FC<StatusChipProps> = ({ status }) => {
  const theme = useTheme();
  const colors = getStatusChipColors(status, theme.palette.mode);

  return (
    <Chip
      label={statusLabel(status)}
      size="small"
      sx={{
        height: 18,
        fontSize: '0.63rem',
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        bgcolor: colors.bg,
        color: colors.text,
      }}
    />
  );
};

export default StatusChip;
