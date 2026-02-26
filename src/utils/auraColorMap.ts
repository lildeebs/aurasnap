import { colors } from '../theme/tokens';
import type { AuraColorName } from '../types/reading';

export const AURA_NAME_TO_HEX: Record<AuraColorName, string> = {
  Pink: colors.auraPink,
  Orange: colors.auraOrange,
  Purple: colors.auraPurple,
  Indigo: colors.auraIndigo,
  Green: colors.auraGreen,
  Yellow: colors.auraYellow,
  Blue: colors.auraBlue,
  White: colors.auraWhite,
};

/** Softer alpha (0.58) so polaroid overlay is a dispersed glow, not overpowering. */
export const AURA_VARIANTS: Record<AuraColorName, string[]> = {
  Pink: [
    'rgba(255, 105, 180, 0.58)',
    'rgba(255, 182, 193, 0.58)',
    'rgba(233, 30, 99, 0.58)',
  ],
  Orange: [
    'rgba(255, 140, 0, 0.58)',
    'rgba(255, 167, 38, 0.58)',
    'rgba(239, 108, 0, 0.58)',
  ],
  Purple: [
    'rgba(155, 89, 182, 0.58)',
    'rgba(142, 68, 173, 0.58)',
    'rgba(186, 104, 200, 0.58)',
  ],
  Indigo: [
    'rgba(94, 53, 177, 0.58)',
    'rgba(69, 39, 160, 0.58)',
    'rgba(126, 87, 194, 0.58)',
  ],
  Green: [
    'rgba(67, 160, 71, 0.58)',
    'rgba(102, 187, 106, 0.58)',
    'rgba(46, 125, 50, 0.58)',
  ],
  Yellow: [
    'rgba(255, 193, 7, 0.58)',
    'rgba(255, 235, 59, 0.58)',
    'rgba(251, 192, 45, 0.58)',
  ],
  Blue: [
    'rgba(33, 150, 243, 0.58)',
    'rgba(3, 169, 244, 0.58)',
    'rgba(25, 118, 210, 0.58)',
  ],
  White: [
    'rgba(224, 247, 250, 0.58)',
    'rgba(236, 254, 255, 0.56)',
    'rgba(207, 216, 220, 0.58)',
  ],
};

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/**
 * Returns 3 hex/rgba values for the polaroid overlay, one per halo colour,
 * with a variant chosen per slot so each reading gets a distinct look.
 */
export function getAuraHexForReading(
  readingId: string,
  userId: string,
  haloColours: AuraColorName[]
): string[] {
  const out: string[] = [];
  const names = haloColours.slice(0, 3);
  for (let i = 0; i < names.length; i++) {
    const name = names[i];
    const variants = AURA_VARIANTS[name] ?? AURA_NAME_TO_HEX[name] ? [AURA_NAME_TO_HEX[name]] : [colors.auraPink];
    const seed = hashString(readingId + userId + String(i));
    const idx = seed % variants.length;
    out.push(variants[idx] ?? variants[0]);
  }
  return out;
}

export function haloNamesToHex(names: AuraColorName[]): string[] {
  return names.map((n) => AURA_NAME_TO_HEX[n] ?? colors.auraPink);
}
