import React from 'react';
import { Tooltip } from '@mui/material';
import { TicketPriority } from '../../../../common/types/enums';
import { priorityLabel } from './priorityUtils';

interface PriorityChipProps {
  priority: TicketPriority;
}

// ---------------------------------------------------------------------------
// Jira-style priority SVG icons
// Each is a 16×16 filled circle with a symbolic indicator inside.
// Colours match the canonical Jira priority palette.
// ---------------------------------------------------------------------------

const UrgentIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="8" cy="8" r="8" fill="currentColor" />
    {/* Double upward chevron */}
    <path d="M4.5 10L8 6.5L11.5 10" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M4.5 7.5L8 4L11.5 7.5"  stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

const HighIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="8" cy="8" r="8" fill="currentColor" />
    {/* Single upward chevron */}
    <path d="M4.5 10.5L8 6L11.5 10.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

const MediumIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="8" cy="8" r="8" fill="currentColor" />
    {/* Two horizontal bars (equals) */}
    <rect x="4" y="6"   width="8" height="1.5" rx="0.75" fill="white"/>
    <rect x="4" y="8.5" width="8" height="1.5" rx="0.75" fill="white"/>
  </svg>
);

const LowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="8" cy="8" r="8" fill="currentColor" />
    {/* Single downward chevron */}
    <path d="M4.5 5.5L8 10L11.5 5.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

const PRIORITY_ICON_MAP: Record<TicketPriority, React.FC> = {
  URGENT: UrgentIcon,
  HIGH:   HighIcon,
  MEDIUM: MediumIcon,
  LOW:    LowIcon,
};

const PriorityChip: React.FC<PriorityChipProps> = ({ priority }) => {
  const Icon = PRIORITY_ICON_MAP[priority] ?? MediumIcon;
  const label = priorityLabel(priority);

  return (
    <Tooltip title={label} placement="top" arrow>
      <span
        aria-label={`Priority: ${label}`}
        style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}
      >
        <Icon />
      </span>
    </Tooltip>
  );
};

export default PriorityChip;
