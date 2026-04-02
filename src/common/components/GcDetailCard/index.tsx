import React from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Divider,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTheme } from '@mui/material/styles';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DetailRow {
  label: string;
  value: React.ReactNode;
}

export interface GcDetailCardChip {
  key: string;
  label: React.ReactNode;
  /** Optional background color override. */
  bg?: string;
  /** Optional text color override. */
  color?: string;
}

export interface GcDetailCardProps {
  /** Unique key for controlling accordion state (uncontrolled by default). */
  id?: string;
  /** Primary title shown in the accordion header. */
  title: React.ReactNode;
  /** Optional subtitle shown below the title. */
  subtitle?: React.ReactNode;
  /** Optional node rendered on the left of the header (e.g. a copy-able ID). */
  headerLeft?: React.ReactNode;
  /** Chips rendered in the header row alongside the title. */
  chips?: GcDetailCardChip[];
  /** Actions rendered on the far right of the header (e.g. buttons or menus). */
  rightActions?: React.ReactNode;
  /** Color for the left border accent (CSS color string). */
  borderColor?: string;
  /** Key-value rows shown in the expanded body. */
  detailRows?: DetailRow[];
  /** Optional extra content rendered at the bottom of the expanded body. */
  children?: React.ReactNode;
  /** Called when the accordion is expanded. */
  onOpen?: () => void;
  /** Whether the accordion is expanded (controlled). */
  expanded?: boolean;
  /** Called when expansion state changes (controlled). */
  onExpandChange?: (expanded: boolean) => void;
}

// ---------------------------------------------------------------------------
// GcDetailCard
// ---------------------------------------------------------------------------

/**
 * Generic accordion detail card.
 *
 * Renders a MUI Accordion with a status-colored left border accent,
 * configurable header chips and actions, and a key-value detail grid
 * in the expanded body.
 *
 * Based on the Tickets `TicketAccordion` pattern.
 */
const GcDetailCard: React.FC<GcDetailCardProps> = ({
  id,
  title,
  subtitle,
  headerLeft,
  chips = [],
  rightActions,
  borderColor,
  detailRows = [],
  children,
  onOpen,
  expanded,
  onExpandChange,
}) => {
  const theme = useTheme();
  const isControlled = expanded !== undefined;

  const handleChange = (_: React.SyntheticEvent, isExpanded: boolean) => {
    if (isExpanded && onOpen) onOpen();
    if (onExpandChange) onExpandChange(isExpanded);
  };

  return (
    <Accordion
      {...(isControlled ? { expanded } : {})}
      onChange={handleChange}
      disableGutters
      elevation={0}
      sx={{
        border: `1px solid ${theme.palette.divider}`,
        borderLeft: borderColor ? `4px solid ${borderColor}` : `1px solid ${theme.palette.divider}`,
        borderRadius: '4px !important',
        mb: 1,
        '&:before': { display: 'none' },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{ minHeight: 48, '& .MuiAccordionSummary-content': { my: 0.5, overflow: 'hidden' } }}
      >
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%', overflow: 'hidden' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Left slot (e.g. record ID with copy button) */}
          {headerLeft && (
            <Box sx={{ flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
              {headerLeft}
            </Box>
          )}

          {/* Title + subtitle */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body2"
              fontWeight={600}
              noWrap
              sx={{ lineHeight: 1.3 }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                {subtitle}
              </Typography>
            )}
          </Box>

          {/* Chips */}
          {chips.length > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
              {chips.map((chip) => (
                <Chip
                  key={chip.key}
                  label={chip.label}
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: '0.63rem',
                    fontWeight: 600,
                    ...(chip.bg ? { bgcolor: chip.bg } : {}),
                    ...(chip.color ? { color: chip.color } : {}),
                  }}
                />
              ))}
            </Box>
          )}

          {/* Right actions */}
          {rightActions && (
            <Box sx={{ flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
              {rightActions}
            </Box>
          )}
        </Box>
      </AccordionSummary>

      <AccordionDetails sx={{ pt: 0, pb: 1.5 }}>
        <Divider sx={{ mb: 1 }} />

        {/* Detail rows grid */}
        {detailRows.length > 0 && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'auto 1fr',
              columnGap: 2,
              rowGap: 0.5,
              mb: children ? 1.5 : 0,
            }}
          >
            {detailRows.map((row, i) => (
              <React.Fragment key={i}>
                <Typography variant="caption" color="text.secondary" fontWeight={600} noWrap>
                  {row.label}
                </Typography>
                <Typography variant="caption" component="div">
                  {row.value}
                </Typography>
              </React.Fragment>
            ))}
          </Box>
        )}

        {/* Extra content slot */}
        {children}
      </AccordionDetails>
    </Accordion>
  );
};

export default GcDetailCard;
