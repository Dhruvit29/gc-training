import React from 'react';
import { Box, CircularProgress, Divider, Skeleton, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import dayjs from 'dayjs';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GcHistoryEntry {
  id: string | number;
  /** Primary action label (e.g. "Status changed", "Field updated"). */
  action: string;
  /** Optional supplementary detail text. */
  detail?: string;
  /** Old value — renders a "from → to" transition row when provided. */
  fromValue?: string;
  /** New value — renders alongside fromValue in transition mode. */
  toValue?: string;
  /** Display name of the user who performed the action. */
  performedBy?: string;
  occurredAt: string | Date;
}

export type GcHistoryVariant = 'transition' | 'audit';

export interface GcHistoryLogProps {
  entries: GcHistoryEntry[];
  loading?: boolean;
  /**
   * - `'transition'` — renders each entry as a "From → To" status/value change row
   *   (based on `TicketStatusHistory` pattern).
   * - `'audit'`      — renders each entry as an icon + action description row
   *   (based on `TicketAuditLog` pattern). Default.
   */
  variant?: GcHistoryVariant;
  /** Section title rendered in the divider. */
  sectionLabel?: string;
  /** Message shown when there are no entries. */
  emptyMessage?: string;
  /** Number of skeleton rows shown during loading. */
  skeletonCount?: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const formatDate = (date: string | Date) =>
  dayjs(typeof date === 'string' ? date : date.toISOString()).format('DD MMM YYYY, HH:mm');

// ---------------------------------------------------------------------------
// Row variants
// ---------------------------------------------------------------------------

const TransitionRow: React.FC<{ entry: GcHistoryEntry }> = ({ entry }) => (
  <Box sx={{ py: 1.5 }}>
    <Box display="flex" alignItems="center" gap={0.75} mb={0.25} flexWrap="wrap">
      <Typography variant="body2" fontWeight={600} fontSize="0.875rem">
        {entry.action}
      </Typography>
      {(entry.fromValue != null || entry.toValue != null) && (
        <>
          <Typography variant="body2" fontSize="0.875rem" color="text.secondary">
            {entry.fromValue ?? '—'}
          </Typography>
          <ArrowForwardIcon sx={{ fontSize: '0.9rem', color: 'text.secondary' }} />
          <Typography variant="body2" fontWeight={600} fontSize="0.875rem" color="primary.main">
            {entry.toValue ?? '—'}
          </Typography>
        </>
      )}
    </Box>
    {entry.detail && (
      <Typography
        variant="body2"
        fontSize="0.8rem"
        color="text.secondary"
        sx={{ fontStyle: 'italic', mb: 0.25 }}
      >
        {entry.detail}
      </Typography>
    )}
    <Typography variant="caption" color="text.secondary">
      {entry.performedBy ?? 'Unknown'} · {formatDate(entry.occurredAt)}
    </Typography>
  </Box>
);

const AuditRow: React.FC<{ entry: GcHistoryEntry }> = ({ entry }) => (
  <Box display="flex" gap={1.5} py={1.5}>
    <Box sx={{ color: 'text.secondary', mt: 0.125, flexShrink: 0, display: 'flex', alignItems: 'flex-start' }}>
      <ManageSearchIcon sx={{ fontSize: '1.1rem' }} />
    </Box>
    <Box flex={1} minWidth={0}>
      <Typography variant="body2" fontSize="0.875rem" sx={{ wordBreak: 'break-word' }}>
        {entry.action}
        {entry.detail && (
          <Typography component="span" variant="body2" fontSize="0.8rem" color="text.secondary">
            {' — '}{entry.detail}
          </Typography>
        )}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {entry.performedBy ?? 'Unknown'} · {formatDate(entry.occurredAt)}
      </Typography>
    </Box>
  </Box>
);

// ---------------------------------------------------------------------------
// GcHistoryLog
// ---------------------------------------------------------------------------

/**
 * Generic history / audit log.
 *
 * Supports two visual variants:
 * - `'transition'` — old value → new value rows (based on `TicketStatusHistory`)
 * - `'audit'`      — icon + action description rows (based on `TicketAuditLog`)
 */
const GcHistoryLog: React.FC<GcHistoryLogProps> = ({
  entries,
  loading = false,
  variant = 'audit',
  sectionLabel,
  emptyMessage,
  skeletonCount = 5,
}) => {
  const defaultEmptyMessage =
    variant === 'transition' ? 'No history recorded yet.' : 'No audit entries recorded.';
  const defaultSectionLabel =
    variant === 'transition' ? 'History' : 'Audit Log';

  const label = sectionLabel ?? defaultSectionLabel;
  const empty = emptyMessage ?? defaultEmptyMessage;

  return (
    <Box mt={2}>
      {/* Section divider */}
      <Divider sx={{ mb: 1.5 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          {label} ({loading ? '…' : entries.length})
        </Typography>
      </Divider>

      {/* Loading */}
      {loading && (
        <>
          {variant === 'audit' ? (
            Array.from({ length: skeletonCount }).map((_, i) => (
              <Box key={i} display="flex" gap={1.5} py={1.5}>
                <Skeleton variant="circular" width={18} height={18} sx={{ mt: 0.125, flexShrink: 0 }} />
                <Box flex={1}>
                  <Skeleton variant="text" width="75%" />
                  <Skeleton variant="text" width="40%" />
                </Box>
              </Box>
            ))
          ) : (
            <Box display="flex" justifyContent="center" py={2}>
              <CircularProgress size={20} />
            </Box>
          )}
        </>
      )}

      {/* Empty state */}
      {!loading && entries.length === 0 && (
        <Typography
          variant="body2"
          color="text.secondary"
          textAlign="center"
          py={2}
          fontSize="0.875rem"
        >
          {empty}
        </Typography>
      )}

      {/* Entries */}
      {entries.map((entry, index) => (
        <React.Fragment key={entry.id}>
          {variant === 'transition' ? (
            <TransitionRow entry={entry} />
          ) : (
            <AuditRow entry={entry} />
          )}
          {index < entries.length - 1 && <Divider />}
        </React.Fragment>
      ))}
    </Box>
  );
};

export default GcHistoryLog;
