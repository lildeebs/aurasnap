/**
 * Phase C: Aura colors by time of day.
 * Cycle through Pink, Orange, Purple, Indigo, Green.
 * Returns 2–3 colors for overlapping blur circles.
 */

import { colors } from '../theme/tokens';

const AURA_COLORS = [
  colors.auraPink,
  colors.auraOrange,
  colors.auraPurple,
  colors.auraIndigo,
  colors.auraGreen,
] as const;

function getHourSegment(h: number): number {
  if (h >= 5 && h < 11) return 0;   // Pink
  if (h >= 11 && h < 14) return 1;    // Orange
  if (h >= 14 && h < 17) return 2;   // Purple
  if (h >= 17 && h < 20) return 3;   // Indigo
  return 4;                           // Green (20–5)
}

/** Returns 2–3 aura colors based on current time of day. */
export function getAuraColorsByTimeOfDay(): readonly string[] {
  const hour = new Date().getHours();
  const primary = getHourSegment(hour);
  const secondary = (primary + 1) % 5;
  const tertiary = (primary + 2) % 5;
  return [
    AURA_COLORS[primary],
    AURA_COLORS[secondary],
    AURA_COLORS[tertiary],
  ];
}
