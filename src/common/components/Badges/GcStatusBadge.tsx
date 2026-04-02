import React from 'react';
import { Chip } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { ColorMode, StatusColorConfig, getBadgeColors } from './statusBadgeUtils';

export interface GcStatusBadgeProps {
  /** The status value (e.g. 'OPEN', 'DONE'). Matched case-insensitively. */
  status: string;
  /** Maps status keys to display labels. Falls back to the raw status string. */
  labelMap?: Record<string, string>;
  /** Custom color config. Defaults to the standard ticket status palette. */
  colorConfig?: StatusColorConfig;
  size?: 'small' | 'medium';
}

/**
 * Generic status badge — a compact MUI Chip with configurable label and color maps.
 *
 * Based on the Tickets `StatusChip` pattern but accepts any status string so it
 * can be reused across Registration, Attendance, Karyakar, and other modules.
 */
const GcStatusBadge: React.FC<GcStatusBadgeProps> = ({
  status,
  labelMap,
  colorConfig,
  size = 'small',
}) => {
  const theme = useTheme();
  const colors = getBadgeColors(status, theme.palette.mode as ColorMode, colorConfig);
  const label = labelMap?.[status] ?? labelMap?.[status.toUpperCase()] ?? status;

  return (
    <Chip
      label={label}
      size={size}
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

export default GcStatusBadge;
