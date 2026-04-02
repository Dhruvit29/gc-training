import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import type { SvgIconComponent } from '@mui/icons-material';
import InboxIcon from '@mui/icons-material/Inbox';

interface GcEmptyStateProps {
  /** Icon rendered above the title. Defaults to InboxIcon. */
  icon?: SvgIconComponent;
  /** Primary heading. */
  title?: string;
  /** Secondary descriptive message. */
  message?: string;
  /** Label for the optional CTA button. */
  ctaLabel?: string;
  /** Callback fired when the CTA button is clicked. Button hidden when omitted. */
  onCtaClick?: () => void;
  /** Optional start icon for the CTA button. */
  ctaIcon?: React.ReactNode;
}

const GcEmptyState: React.FC<GcEmptyStateProps> = ({
  icon: Icon = InboxIcon,
  title = 'Nothing here yet',
  message,
  ctaLabel,
  onCtaClick,
  ctaIcon,
}) => (
  <Box
    display="flex"
    flexDirection="column"
    alignItems="center"
    justifyContent="center"
    py={8}
    gap={1.5}
  >
    <Icon sx={{ fontSize: 64, color: 'text.disabled' }} />
    <Typography variant="h6" color="text.secondary" fontWeight={600}>
      {title}
    </Typography>
    {message && (
      <Typography variant="body2" color="text.disabled" textAlign="center" maxWidth={360}>
        {message}
      </Typography>
    )}
    {onCtaClick && ctaLabel && (
      <Button
        variant="contained"
        size="small"
        startIcon={ctaIcon}
        onClick={onCtaClick}
        sx={{ mt: 1 }}
      >
        {ctaLabel}
      </Button>
    )}
  </Box>
);

export default GcEmptyState;
