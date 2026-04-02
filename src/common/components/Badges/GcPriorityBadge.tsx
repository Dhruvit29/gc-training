import React from 'react';
import { Tooltip } from '@mui/material';
import { ColorMode, PriorityColorConfig, getPriorityBadgeColors } from './priorityBadgeUtils';
import { useTheme } from '@mui/material/styles';

// ---------------------------------------------------------------------------
// Default Jira-style SVG priority icons (16×16 filled circles)
// Use `currentColor` so the wrapper controls the color from theme.
// ---------------------------------------------------------------------------

const UrgentIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="8" cy="8" r="8" fill="currentColor" />
    <path d="M4.5 10L8 6.5L11.5 10"  stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M4.5 7.5L8 4L11.5 7.5"  stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

const HighIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="8" cy="8" r="8" fill="currentColor" />
    <path d="M4.5 10.5L8 6L11.5 10.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

const MediumIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="8" cy="8" r="8" fill="currentColor" />
    <rect x="4" y="6"   width="8" height="1.5" rx="0.75" fill="white"/>
    <rect x="4" y="8.5" width="8" height="1.5" rx="0.75" fill="white"/>
  </svg>
);

const LowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="8" cy="8" r="8" fill="currentColor" />
    <path d="M4.5 5.5L8 10L11.5 5.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

export const DEFAULT_PRIORITY_ICON_MAP: Record<string, React.FC> = {
  URGENT: UrgentIcon,
  HIGH:   HighIcon,
  MEDIUM: MediumIcon,
  LOW:    LowIcon,
};

export interface GcPriorityBadgeProps {
  /** The priority value (e.g. 'HIGH', 'LOW'). Matched case-insensitively. */
  priority: string;
  /** Custom icon map. Keys are uppercased priority values. Defaults to Jira-style SVG icons. */
  iconMap?: Record<string, React.FC>;
  /** Maps priority keys to tooltip labels. Falls back to the raw priority string. */
  labelMap?: Record<string, string>;
  /**
   * When true, renders as a colored Chip instead of an icon-only badge.
   * Useful in contexts where icons alone are insufficient (e.g. table cells without tooltips).
   */
  showLabel?: boolean;
  /** Custom color config for chip mode. Defaults to the standard priority palette. */
  colorConfig?: PriorityColorConfig;
}

/**
 * Generic priority badge — Jira-style SVG icon with a tooltip by default.
 * Pass `showLabel` to render a colored text chip instead.
 *
 * Based on the Tickets `PriorityChip` pattern but accepts any priority string
 * and supports custom icon/label/color maps for reuse across modules.
 */
const GcPriorityBadge: React.FC<GcPriorityBadgeProps> = ({
  priority,
  iconMap,
  labelMap,
  showLabel = false,
  colorConfig,
}) => {
  const theme = useTheme();
  const key = priority.toUpperCase();
  const resolvedIconMap = iconMap ?? DEFAULT_PRIORITY_ICON_MAP;
  const Icon = resolvedIconMap[key] ?? MediumIcon;
  const label = labelMap?.[priority] ?? labelMap?.[key] ?? priority;

  if (showLabel) {
    const colors = getPriorityBadgeColors(priority, theme.palette.mode as ColorMode, colorConfig);
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '2px 6px',
          borderRadius: 4,
          fontSize: '0.7rem',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: 0.5,
          background: colors.bg,
          color: colors.text,
        }}
      >
        <Icon />
        {label}
      </span>
    );
  }

  return (
    <Tooltip title={label} placement="top" arrow>
      <span
        aria-label={`Priority: ${label}`}
        style={{ display: 'flex', alignItems: 'center', flexShrink: 0, color: getPriorityBadgeColors(priority, theme.palette.mode as ColorMode, colorConfig).bg }}
      >
        <Icon />
      </span>
    </Tooltip>
  );
};

export default GcPriorityBadge;
