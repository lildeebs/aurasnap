/**
 * AuraSnap Design DNA — Soft Aura Gradient UI
 * Warm off-white background, radial/blob gradients, bold quotes, light captions.
 * Text on plain = muted lavender; text on gradient cards = white.
 */

export const colors = {
  /** Primary background — warm off-white / cream */
  background: '#F0EDE8',
  backgroundWarm: '#EBE8E3',
  secondary: '#E5E2DD',
  secondaryDark: '#D8D5D0',
  /** Card surfaces — soft gradient fills use gradient palette below */
  glassmorphicWhite: 'rgba(255, 255, 255, 0.85)',
  glassWarm: 'rgba(240, 237, 232, 0.95)',
  surface: 'rgba(255, 255, 255, 0.5)',
  /** Text on plain backgrounds — muted lavender/periwinkle */
  text: '#8A8DC0',
  textMuted: '#8A8DC0',
  textSubtle: 'rgba(138, 141, 192, 0.7)',
  /** Text on gradient cards — white */
  textOnGradient: '#FFFFFF',
  /** Text on reading cards (blue/orange gradient) — dark for legibility */
  readingCardText: '#2C2C2E',
  readingCardTextMuted: '#5A5A65',
  glass: 'rgba(255, 255, 255, 0.12)',
  grainOverlay: 'rgba(128, 128, 128, 0.04)',
  /** Primary CTA — coral-orange from gradient palette */
  accent: '#E8714A',
  accentDark: '#D94F3D',
  /** Gradient palette — radial/blob cards */
  gradientCoralOrange: '#E8714A',
  gradientSoftRed: '#D94F3D',
  gradientWarmYellow: '#F0A500',
  gradientLavender: '#9B9EC8',
  gradientPeriwinkle: '#7B7FB5',
  gradientBlushPink: '#E8A0A0',
  /** Legacy / orb (kept for compatibility) */
  orbPeach: '#E8A0A0',
  orbPeachMid: '#E8714A',
  orbSkyBlue: '#7B7FB5',
  orbSkyBlueDark: '#9B9EC8',
  orbHighlight: '#E8A0A0',
  orbMid: '#E8714A',
  orbShadow: '#7B7FB5',
  polaroidFrame: '#FFFFFF',
  polaroidUndeveloped: '#9B9B9B',
  textPrimaryLilac: '#8A8DC0',
  /** Badge circles — white circle, number in circle */
  badgeCircleBg: '#FFFFFF',
  badgeCircleText: '#8A8DC0',
  /** Vibrant aura overlay (polaroid) — keep saturated for overlay */
  auraPink: 'rgba(255, 105, 180, 0.92)',
  auraOrange: 'rgba(255, 140, 0, 0.92)',
  auraPurple: 'rgba(155, 89, 182, 0.92)',
  auraIndigo: 'rgba(94, 53, 177, 0.92)',
  auraGreen: 'rgba(67, 160, 71, 0.92)',
  auraYellow: 'rgba(255, 193, 7, 0.92)',
  auraBlue: 'rgba(33, 150, 243, 0.92)',
  auraWhite: 'rgba(224, 247, 250, 0.92)',
} as const;

/** No hard shadows — very soft or none for airy cards */
export const shadow = {
  soft: {
    shadowColor: '#8A8DC0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  medium: {
    shadowColor: '#8A8DC0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  },
  polaroid: {
    shadowColor: '#8A8DC0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 4,
  },
  card: {
    shadowColor: '#8A8DC0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 14,
    elevation: 2,
  },
} as const;

/** Bold sans for main quotes (700–800); light for captions (300); typewriter for polaroid */
export const typography = {
  headerSerif: 'PlayfairDisplay_400Regular',
  headerSerifBold: 'PlayfairDisplay_700Bold',
  dataMono: 'Courier',
  typewriter: 'Courier New',
  uiSans: 'Inter_400Regular',
  uiSansLight: 'Inter_300Light',
  uiSansMedium: 'Inter_500Medium',
  uiSansSemi: 'Inter_600SemiBold',
  uiSansBold: 'Inter_700Bold',
  uiSansExtraBold: 'Inter_800ExtraBold',
} as const;

/** Letter-spacing for premium feel */
export const letterSpacing = {
  serifTitle: 0.5,
  serifHeadline: 0.3,
  sansBody: 0.2,
  sansSmall: 0.4,
  /** Typewriter / polaroid caption — slight spread for mechanical look */
  typewriter: 0.8,
} as const;

/** Generous padding — airy cards */
export const spacing = {
  xs: 6,
  sm: 12,
  md: 20,
  lg: 28,
  xl: 36,
  xxl: 56,
  xxxl: 72,
} as const;

/** Rounded corners 16–20px for cards */
export const radius = {
  input: 14,
  card: 18,
  button: 16,
  orb: 9999,
  gradientCard: 18,
} as const;

/** Card gap for grid layouts */
export const cardGap = 24 as const;
