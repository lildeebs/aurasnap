/**
 * Soft Aura Gradient UI — design tokens extracted from reference.
 * Ethereal, luminous, wellness-oriented. Use for gradient cards, prompts, and soft UI.
 * See design-reference-soft-aura.md for full spec.
 */

export const softAuraColors = {
  /** Page / screen background */
  backgroundPrimary: '#F8F7F4',
  /** Warm coral/orange gradient */
  gradientWarmCoralStart: '#FFAD90',
  gradientWarmCoralEnd: '#FF7350',
  /** Lavender / periwinkle gradient */
  gradientLavenderStart: '#D0C0ED',
  gradientLavenderEnd: '#9BA9E6',
  /** Muted rose pink */
  gradientRosePink: '#E0A8BB',
  /** Pale golden yellow */
  gradientSoftYellow: '#FFEC8C',
  /** Text */
  textPrimary: '#333333',
  textSecondary: '#888888',
  textInverted: '#FFFFFF',
  /** Accent circles / badges */
  accentCircleBg: '#9BA9E6',
  accentCircleText: '#FFFFFF',
} as const;

export const softAuraTypography = {
  fontWeightHeading: '500' as const,
  fontWeightBody: '400' as const,
  fontWeightCaption: '400' as const,
  fontSizeHeading: 26,
  fontSizeBody: 17,
  fontSizeCaption: 13,
  fontSizeNumberCircle: 15,
  letterSpacing: 0.02,
} as const;

export const softAuraLayout = {
  gridGapX: 24,
  gridGapY: 24,
  cardPaddingVertical: 48,
  cardPaddingHorizontal: 40,
  cardBorderRadius: 10,
  cardShadow: 'none' as const,
} as const;
