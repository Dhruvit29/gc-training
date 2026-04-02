import { ColorMode } from './statusBadgeUtils';

export type { ColorMode };

export interface PriorityBadgeColors {
  bg: string;
  text: string;
}

/** Maps each priority key to its light/dark badge colors. */
export type PriorityColorConfig = Record<string, Record<ColorMode, PriorityBadgeColors>>;

/**
 * Default color config covering the standard ticket priorities.
 * Pass a custom `PriorityColorConfig` to `GcPriorityBadge` to override.
 */
export const DEFAULT_PRIORITY_COLORS: PriorityColorConfig = {
  LOW:    { light: { bg: 'rgba(76,175,80,0.12)',  text: '#2e7d32' }, dark: { bg: 'rgba(76,175,80,0.28)',  text: '#a5d6a7' } },
  // #7a5800 gives 5.97:1 on white — passes WCAG AA
  MEDIUM: { light: { bg: 'rgba(255,193,7,0.16)',  text: '#7a5800' }, dark: { bg: 'rgba(255,193,7,0.30)',  text: '#ffe082' } },
  HIGH:   { light: { bg: 'rgba(244,67,54,0.14)',  text: '#c62828' }, dark: { bg: 'rgba(244,67,54,0.28)',  text: '#ef9a9a' } },
  URGENT: { light: { bg: 'rgba(183,28,28,0.18)',  text: '#b71c1c' }, dark: { bg: 'rgba(183,28,28,0.35)',  text: '#ffcdd2' } },
};

const FALLBACK_COLORS: Record<ColorMode, PriorityBadgeColors> = {
  light: { bg: 'rgba(0,0,0,0.08)',        text: '#424242' },
  dark:  { bg: 'rgba(255,255,255,0.12)', text: '#e0e0e0' },
};

/** Returns badge colors for the given priority, falling back gracefully. */
export const getPriorityBadgeColors = (
  priority: string,
  mode: ColorMode,
  colorConfig?: PriorityColorConfig,
): PriorityBadgeColors => {
  const map = colorConfig ?? DEFAULT_PRIORITY_COLORS;
  return map[priority.toUpperCase()]?.[mode] ?? FALLBACK_COLORS[mode];
};
