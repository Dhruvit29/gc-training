import React from 'react';
import {
  Box,
  CircularProgress,
  Divider,
  Skeleton,
  Typography,
} from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import CommentIcon from '@mui/icons-material/Comment';
import LabelIcon from '@mui/icons-material/Label';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import InfoIcon from '@mui/icons-material/Info';
import { SvgIconComponent } from '@mui/icons-material';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GcTimelineEvent {
  id?: string | number;
  type: string;
  description: string;
  performedBy?: string;
  occurredAt: string | Date;
}

export type IconMap = Record<string, SvgIconComponent>;

// ---------------------------------------------------------------------------
// Default icon map — covers common audit/activity event types
// ---------------------------------------------------------------------------

export const DEFAULT_TIMELINE_ICON_MAP: IconMap = {
  STATUS:     SwapHorizIcon,
  ASSIGNMENT: AssignmentIndIcon,
  COMMENT:    CommentIcon,
  TAG:        LabelIcon,
  AUDIT:      HistoryIcon,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const formatDate = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// ---------------------------------------------------------------------------
// Sub-component: single event row
// ---------------------------------------------------------------------------

interface TimelineEventRowProps {
  event: GcTimelineEvent;
  iconMap: IconMap;
  isLast: boolean;
}

const TimelineEventRow: React.FC<TimelineEventRowProps> = ({ event, iconMap, isLast }) => {
  const key = event.type.toUpperCase();
  const IconComponent: SvgIconComponent = iconMap[key] ?? InfoIcon;

  return (
    <>
      <Box sx={{ display: 'flex', gap: 1.5, py: 1 }}>
        {/* Icon column */}
        <Box
          sx={{
            mt: 0.25,
            flexShrink: 0,
            width: 28,
            height: 28,
            borderRadius: '50%',
            bgcolor: 'action.hover',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IconComponent sx={{ fontSize: 15, color: 'text.secondary' }} />
        </Box>

        {/* Content column */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ lineHeight: 1.4 }}>
            {event.description}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
            {event.performedBy ? `${event.performedBy} · ` : ''}
            {formatDate(event.occurredAt)}
          </Typography>
        </Box>
      </Box>
      {!isLast && <Divider />}
    </>
  );
};

// ---------------------------------------------------------------------------
// GcTimeline
// ---------------------------------------------------------------------------

export interface GcTimelineProps {
  /** Timeline events to render. */
  events: GcTimelineEvent[];
  /** Show loading state. */
  loading?: boolean;
  /** Error message to display. */
  error?: string;
  /** Override icon map. Keys are uppercased event types. */
  iconMap?: IconMap;
  /** Message shown when events list is empty. */
  emptyMessage?: string;
  /** Number of skeleton rows to show during loading. */
  skeletonCount?: number;
}

/**
 * Generic activity timeline.
 *
 * Renders a list of `GcTimelineEvent` objects separated by dividers.
 * Icons are resolved via `iconMap` (keyed by uppercased event type).
 * Pass the `DEFAULT_TIMELINE_ICON_MAP` or a custom map.
 */
const GcTimeline: React.FC<GcTimelineProps> = ({
  events,
  loading = false,
  error,
  iconMap,
  emptyMessage = 'No activity yet.',
  skeletonCount = 5,
}) => {
  const resolvedIconMap: IconMap = { ...DEFAULT_TIMELINE_ICON_MAP, ...(iconMap ?? {}) };

  if (loading) {
    return (
      <Box>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <Box key={i}>
            <Box sx={{ display: 'flex', gap: 1.5, py: 1 }}>
              <Skeleton variant="circular" width={28} height={28} sx={{ flexShrink: 0 }} />
              <Box sx={{ flex: 1 }}>
                <Skeleton variant="text" width="80%" />
                <Skeleton variant="text" width="40%" />
              </Box>
            </Box>
            {i < skeletonCount - 1 && <Divider />}
          </Box>
        ))}
      </Box>
    );
  }

  if (error) {
    return (
      <Typography variant="body2" color="error" sx={{ py: 2 }}>
        {error}
      </Typography>
    );
  }

  if (events.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
        {emptyMessage}
      </Typography>
    );
  }

  return (
    <Box>
      {events.map((event, index) => (
        <TimelineEventRow
          key={event.id ?? `${event.type}-${index}`}
          event={event}
          iconMap={resolvedIconMap}
          isLast={index === events.length - 1}
        />
      ))}
    </Box>
  );
};

export default GcTimeline;
