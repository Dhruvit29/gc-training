import React from 'react';
import { Accordion, AccordionSummary, Box, Skeleton } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTheme } from '@mui/material/styles';

// ---------------------------------------------------------------------------
// Card skeleton — mimics GcDetailCard accordion
// ---------------------------------------------------------------------------

const CardSkeleton: React.FC = () => {
  const theme = useTheme();
  return (
    <Accordion
      disabled
      disableGutters
      elevation={0}
      sx={{
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: '4px !important',
        mb: 1,
        '&:before': { display: 'none' },
        '&.Mui-disabled': { bgcolor: 'background.paper' },
      }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
          <Skeleton variant="text" width={80} height={16} />
          <Skeleton variant="text" sx={{ flex: 1 }} height={16} />
          <Skeleton variant="rounded" width={55} height={18} sx={{ borderRadius: 1 }} />
          <Skeleton variant="rounded" width={40} height={18} sx={{ borderRadius: 1 }} />
        </Box>
      </AccordionSummary>
    </Accordion>
  );
};

// ---------------------------------------------------------------------------
// Row skeleton — a simple single-line placeholder
// ---------------------------------------------------------------------------

const RowSkeleton: React.FC = () => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.75 }}>
    <Skeleton variant="circular" width={28} height={28} />
    <Box sx={{ flex: 1 }}>
      <Skeleton variant="text" width="70%" height={14} />
      <Skeleton variant="text" width="40%" height={12} />
    </Box>
  </Box>
);

// ---------------------------------------------------------------------------
// GcSkeleton
// ---------------------------------------------------------------------------

export type GcSkeletonVariant = 'card' | 'list' | 'row';

export interface GcSkeletonProps {
  /**
   * - `'card'`  — single accordion-style card skeleton (GcDetailCard shape)
   * - `'list'`  — N card skeletons (use with `count`)
   * - `'row'`   — single row skeleton (icon + two lines of text)
   */
  variant?: GcSkeletonVariant;
  /** Number of items to render when `variant='list'`. Defaults to 5. */
  count?: number;
}

/**
 * Loading skeleton for GcDetailCard / list / row layouts.
 *
 * Usage:
 * ```tsx
 * <GcSkeleton variant="list" count={3} />
 * <GcSkeleton variant="card" />
 * <GcSkeleton variant="row" />
 * ```
 */
const GcSkeleton: React.FC<GcSkeletonProps> = ({ variant = 'card', count = 5 }) => {
  if (variant === 'list') {
    return (
      <Box>
        {Array.from({ length: count }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </Box>
    );
  }

  if (variant === 'row') {
    return <RowSkeleton />;
  }

  // 'card'
  return <CardSkeleton />;
};

export default GcSkeleton;
