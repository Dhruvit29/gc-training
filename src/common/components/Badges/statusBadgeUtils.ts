export type ColorMode = 'light' | 'dark';

export interface BadgeColors {
  bg: string;
  text: string;
}

/** Maps each status key to its light/dark badge colors. */
export type StatusColorConfig = Record<string, Record<ColorMode, BadgeColors>>;

/**
 * Default color config covering the standard ticket statuses.
 * Pass a custom `StatusColorConfig` to `GcStatusBadge` to override.
 */
export const DEFAULT_STATUS_COLORS: StatusColorConfig = {
  NEW:         { light: { bg: 'rgba(33,150,243,0.08)',  text: '#1565c0' }, dark: { bg: 'rgba(33,150,243,0.25)',  text: '#90caf9' } },
  OPEN:        { light: { bg: 'rgba(255,152,0,0.12)',   text: '#bf360c' }, dark: { bg: 'rgba(255,152,0,0.28)',   text: '#ffcc80' } },
  IN_PROGRESS: { light: { bg: 'rgba(63,81,181,0.12)',   text: '#3f51b5' }, dark: { bg: 'rgba(63,81,181,0.30)',   text: '#9fa8da' } },
  DONE:        { light: { bg: 'rgba(76,175,80,0.12)',   text: '#2e7d32' }, dark: { bg: 'rgba(76,175,80,0.28)',   text: '#a5d6a7' } },
  CLOSED:      { light: { bg: 'rgba(96,125,139,0.12)',  text: '#455a64' }, dark: { bg: 'rgba(96,125,139,0.28)',  text: '#b0bec5' } },
  CANCELLED:   { light: { bg: 'rgba(244,67,54,0.12)',   text: '#c62828' }, dark: { bg: 'rgba(244,67,54,0.25)',   text: '#ef9a9a' } },
};

const FALLBACK_COLORS: Record<ColorMode, BadgeColors> = {
  light: { bg: 'rgba(0,0,0,0.08)',        text: '#424242' },
  dark:  { bg: 'rgba(255,255,255,0.12)', text: '#e0e0e0' },
};

/** Returns badge colors for the given status, falling back gracefully. */
export const getBadgeColors = (
  status: string,
  mode: ColorMode,
  colorConfig?: StatusColorConfig,
): BadgeColors => {
  const map = colorConfig ?? DEFAULT_STATUS_COLORS;
  return map[status.toUpperCase()]?.[mode] ?? FALLBACK_COLORS[mode];
};
