import React from 'react';
import { Box, Paper, Typography, IconButton, Tooltip, useMediaQuery, useTheme, Button } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';

interface GcPageContainerProps {
  /** Optional page title rendered at the top of the container. */
  title?: string;
  /** Optional subtitle rendered below the title. */
  subtitle?: string;
  /** Optional actions (buttons, filters) rendered to the right of the title. */
  actions?: React.ReactNode;
  /** Page content. */
  children: React.ReactNode;
  /** Extra sx overrides merged onto the Paper root. */
  sx?: SxProps<Theme>;
}

const GcPageContainer: React.FC<GcPageContainerProps> = ({
  title,
  subtitle,
  actions,
  children,
  sx,
}) => (
  <Paper
    elevation={6}
    sx={{
      width: '100%',
      height: '100%',
      maxHeight: '73vh',
      overflow: 'auto',
      p: { xs: 1, sm: 2, md: 3 },
      borderRadius: { xs: 1, sm: 2 },
      m: 1,
      ...((sx ?? {}) as Record<string, unknown>),
    }}
  >
    {(title || actions) && (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Box>
          {title && (
            <Typography variant="h5" fontWeight={600}>
              {title}
            </Typography>
          )}
          {subtitle && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        {actions && (
          <ActionArea actions={actions} />
        )}
      </Box>
    )}
    {children}
  </Paper>
);

const ActionArea = ({ actions }: { actions: React.ReactNode }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Normalize to array
  const items = React.Children.toArray(actions as React.ReactNode);

  return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      {items.map((child, idx) => {
        if (!React.isValidElement(child)) return child;

        const props: any = child.props || {};

        // If this looks like a Button with a startIcon, on mobile render icon-only with tooltip
        if (isMobile && props.startIcon) {
          const handleClick = props.onClick as unknown as () => void;
          const disabled = !!props.disabled;
          return (
            <Tooltip key={idx} title={props.children ?? props['aria-label'] ?? ''}>
              <span>
                <IconButton size="small" onClick={handleClick} disabled={disabled}>
                  {props.startIcon}
                </IconButton>
              </span>
            </Tooltip>
          );
        }

        // Otherwise render as-is
        return React.cloneElement(child, { key: idx } as any);
      })}
    </Box>
  );
};

export default GcPageContainer;
