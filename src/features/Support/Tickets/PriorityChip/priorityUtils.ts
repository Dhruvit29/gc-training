import { TicketPriority } from '../../../../common/types/enums';
import { ColorMode } from '../StatusChip/statusUtils';

export const priorityLabel = (priority?: TicketPriority | null): string => {
  if (!priority) return 'Normal';
  const map: Record<TicketPriority, string> = {
    LOW: 'Low',
    MEDIUM: 'Medium',
    HIGH: 'High',
    URGENT: 'Urgent',
  };
  return map[priority] ?? priority;
};

interface ChipColors { bg: string; text: string }

const PRIORITY_CHIP_COLORS: Record<TicketPriority, Record<ColorMode, ChipColors>> = {
  LOW:    { light: { bg: 'rgba(76,175,80,0.12)',  text: '#2e7d32' }, dark: { bg: 'rgba(76,175,80,0.28)',  text: '#a5d6a7' } },
  // #7a5800 gives 5.97:1 on white — passes WCAG AA (A4)
  MEDIUM: { light: { bg: 'rgba(255,193,7,0.16)',  text: '#7a5800' }, dark: { bg: 'rgba(255,193,7,0.30)',  text: '#ffe082' } },
  HIGH:   { light: { bg: 'rgba(244,67,54,0.14)',  text: '#c62828' }, dark: { bg: 'rgba(244,67,54,0.28)',  text: '#ef9a9a' } },
  URGENT: { light: { bg: 'rgba(183,28,28,0.18)',  text: '#b71c1c' }, dark: { bg: 'rgba(183,28,28,0.35)',  text: '#ffcdd2' } },
};

/** @deprecated Use getPriorityChipColors(priority, theme.palette.mode) instead. */
export const priorityChipColors: Record<TicketPriority, ChipColors> = Object.fromEntries(
  Object.entries(PRIORITY_CHIP_COLORS).map(([k, v]) => [k, v.light])
) as Record<TicketPriority, ChipColors>;

/** Theme-aware chip color lookup. */
export const getPriorityChipColors = (priority: TicketPriority, mode: ColorMode): ChipColors =>
  PRIORITY_CHIP_COLORS[priority]?.[mode] ?? PRIORITY_CHIP_COLORS.MEDIUM[mode];
