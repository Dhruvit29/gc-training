import React from 'react';
import { Fab, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

export interface GcFabProps {
  /** Tooltip label shown on hover. */
  tooltip?: string;
  /** Icon rendered inside the FAB. Defaults to AddIcon. */
  icon?: React.ReactNode;
  /** Click handler. */
  onClick: () => void;
  /** aria-label for accessibility. */
  ariaLabel?: string;
}

/**
 * Standard fixed-position FAB for primary create actions.
 * Always anchored bottom-right at `{ bottom: 24, right: 24 }`.
 */
const GcFab: React.FC<GcFabProps> = ({
  tooltip = 'Create',
  icon = <AddIcon />,
  onClick,
  ariaLabel = 'create',
}) => (
  <Tooltip title={tooltip}>
    <Fab
      color="primary"
      aria-label={ariaLabel}
      onClick={onClick}
      sx={{ position: 'fixed', bottom: 24, right: 24 }}
    >
      {icon}
    </Fab>
  </Tooltip>
);

export default GcFab;
