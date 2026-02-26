/**
 * Calendar grouping and per-date aura colour for past readings (FR-009, User Story 3).
 * Single reading per date: circle = primary halo colour; multiple same day: blend/average.
 */

import { AURA_NAME_TO_HEX } from './auraColorMap';
import type { AuraColorName } from '../types/reading';
import type { Reading } from '../types/reading';

export function toDateKey(createdAt: number): string {
  const d = new Date(createdAt);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Group readings by calendar date (YYYY-MM-DD). Order within each day: newest first. */
export function groupReadingsByDate(readings: Reading[]): Map<string, Reading[]> {
  const map = new Map<string, Reading[]>();
  const sorted = [...readings].sort((a, b) => b.createdAt - a.createdAt);
  for (const r of sorted) {
    const key = toDateKey(r.createdAt);
    const list = map.get(key) ?? [];
    list.push(r);
    map.set(key, list);
  }
  return map;
}

/** Primary halo colour for a reading (first in haloColours) as rgba/hex string. */
export function getPrimaryAuraHex(reading: Reading): string {
  const name: AuraColorName | undefined = reading.haloColours[0];
  if (!name) return 'rgba(155, 89, 182, 0.92)'; // fallback purple
  return AURA_NAME_TO_HEX[name] ?? 'rgba(155, 89, 182, 0.92)';
}

const RGBA_RE = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*[\d.]+)?\s*\)/;
const HEX_RE = /^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/;

function parseRgb(color: string): { r: number; g: number; b: number } | null {
  const rgba = color.match(RGBA_RE);
  if (rgba) {
    return { r: parseInt(rgba[1], 10), g: parseInt(rgba[2], 10), b: parseInt(rgba[3], 10) };
  }
  const hex = color.match(HEX_RE);
  if (hex) {
    return {
      r: parseInt(hex[1], 16),
      g: parseInt(hex[2], 16),
      b: parseInt(hex[3], 16),
    };
  }
  return null;
}

/** Average multiple rgba/hex colours into one rgba string (for calendar date circle). */
export function blendAuraColors(colors: string[]): string {
  if (colors.length === 0) return 'rgba(155, 89, 182, 0.92)';
  if (colors.length === 1) return colors[0];
  const parsed = colors.map(parseRgb).filter((p): p is { r: number; g: number; b: number } => p != null);
  if (parsed.length === 0) return 'rgba(155, 89, 182, 0.92)';
  const n = parsed.length;
  const r = Math.round(parsed.reduce((s, p) => s + p.r, 0) / n);
  const g = Math.round(parsed.reduce((s, p) => s + p.g, 0) / n);
  const b = Math.round(parsed.reduce((s, p) => s + p.b, 0) / n);
  return `rgba(${r},${g},${b},0.92)`;
}

/** Circle colour for a calendar date: single reading = primary halo; multiple = blend. */
export function getCircleColorForDate(readings: Reading[]): string {
  if (readings.length === 0) return 'rgba(155, 89, 182, 0.92)';
  if (readings.length === 1) return getPrimaryAuraHex(readings[0]);
  const primaries = readings.map(getPrimaryAuraHex);
  return blendAuraColors(primaries);
}
