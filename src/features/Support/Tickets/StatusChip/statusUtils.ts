import { TicketStatus } from '../../../../common/types/enums';

export const allStatuses: { value: TicketStatus; label: string }[] = [
  { value: 'NEW', label: 'New' },
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'DONE', label: 'Done' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export const statusLabel = (status?: TicketStatus | null): string => {
  if (!status) return 'Unknown';
  return allStatuses.find((s) => s.value === status)?.label || status;
};

export type ColorMode = 'light' | 'dark';
interface ChipColors { bg: string; text: string }
interface AccordionColors { bg: string; headerBg: string; border: string }

const STATUS_CHIP_COLORS: Record<TicketStatus, Record<ColorMode, ChipColors>> = {
  NEW:         { light: { bg: 'rgba(33,150,243,0.08)',  text: '#1565c0' }, dark: { bg: 'rgba(33,150,243,0.25)',  text: '#90caf9' } },
  // #bf360c gives 5.47:1 on white — passes WCAG AA (A4)
  OPEN:        { light: { bg: 'rgba(255,152,0,0.12)',   text: '#bf360c' }, dark: { bg: 'rgba(255,152,0,0.28)',   text: '#ffcc80' } },
  IN_PROGRESS: { light: { bg: 'rgba(63,81,181,0.12)',   text: '#3f51b5' }, dark: { bg: 'rgba(63,81,181,0.30)',   text: '#9fa8da' } },
  DONE:        { light: { bg: 'rgba(76,175,80,0.12)',   text: '#2e7d32' }, dark: { bg: 'rgba(76,175,80,0.28)',   text: '#a5d6a7' } },
  CLOSED:      { light: { bg: 'rgba(96,125,139,0.12)',  text: '#455a64' }, dark: { bg: 'rgba(96,125,139,0.28)', text: '#b0bec5' } },
  CANCELLED:   { light: { bg: 'rgba(244,67,54,0.12)',   text: '#c62828' }, dark: { bg: 'rgba(244,67,54,0.25)',   text: '#ef9a9a' } },
};

/** @deprecated Use getStatusChipColors(status, theme.palette.mode) instead. */
export const statusChipColors: Record<TicketStatus, ChipColors> = Object.fromEntries(
  Object.entries(STATUS_CHIP_COLORS).map(([k, v]) => [k, v.light])
) as Record<TicketStatus, ChipColors>;

/** Theme-aware chip color lookup. */
export const getStatusChipColors = (status: TicketStatus, mode: ColorMode): ChipColors =>
  STATUS_CHIP_COLORS[status]?.[mode] ?? STATUS_CHIP_COLORS.NEW[mode];

/** Theme-aware accordion background / border colors. */
export const getStatusColors = (status: TicketStatus | string, mode: ColorMode = 'light'): AccordionColors => {
  const normalized = (status || '').toString().toUpperCase();
  // In dark mode, increase the opacity of tinted backgrounds so they remain visible.
  const s = mode === 'dark' ? 3 : 1;

  switch (normalized) {
    case 'NEW':
      return { bg: `rgba(33,150,243,${0.04 * s})`,  headerBg: `rgba(33,150,243,${0.12 * s})`,  border: 'rgba(33,150,243,0.35)' };
    case 'OPEN':
    case 'IN_PROGRESS':
      return { bg: `rgba(255,193,7,${0.04 * s})`,   headerBg: `rgba(255,193,7,${0.16 * s})`,   border: 'rgba(255,193,7,0.35)' };
    case 'DONE':
      return { bg: `rgba(76,175,80,${0.04 * s})`,   headerBg: `rgba(76,175,80,${0.18 * s})`,   border: 'rgba(76,175,80,0.35)' };
    case 'CLOSED':
      return { bg: `rgba(96,125,139,${0.04 * s})`,  headerBg: `rgba(96,125,139,${0.16 * s})`,  border: 'rgba(96,125,139,0.35)' };
    case 'CANCELLED':
      return { bg: `rgba(244,67,54,${0.04 * s})`,   headerBg: `rgba(244,67,54,${0.18 * s})`,   border: 'rgba(244,67,54,0.35)' };
    default:
      return { bg: 'inherit', headerBg: `rgba(38,97,156,${0.10 * s})`, border: 'rgba(38,97,156,0.2)' };
  }
};
