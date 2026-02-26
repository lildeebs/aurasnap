import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors } from '../theme/tokens';

/** Soft, desaturated palette matching screenshot: peach/coral + lavender/grey blobs */
const SOFT_PEACH = 'rgba(239, 215, 206, 0.52)';
const SOFT_LAVENDER = 'rgba(210, 208, 219, 0.48)';
const SOFT_CENTER = 'rgba(255, 250, 245, 0.4)';

/** Reading card: clear blue + peachy orange gradient (screenshot style) */
const READING_BLUE = 'rgba(140, 175, 220, 0.65)';
const READING_ORANGE = 'rgba(235, 180, 150, 0.62)';
const READING_BLEND = 'rgba(200, 185, 220, 0.45)';

const BLOB_COLORS_LEGACY = [
  colors.gradientCoralOrange,
  colors.gradientBlushPink,
  colors.gradientLavender,
  colors.gradientPeriwinkle,
] as const;

/** Hex to rgba with alpha (0–1) */
function hexToRgba(hex: string, alpha: number): string {
  const n = hex.replace('#', '');
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

type SoftBlobBackgroundProps = {
  style?: ViewStyle;
  /** Use legacy 4-blob coral/pink/lavender set */
  colorList?: readonly string[];
  /** Reading card: blue + orange gradient hues (screenshot style) */
  variant?: 'default' | 'reading';
};

/**
 * Card background: large, overlapping soft blobs. Default: peach + lavender.
 * variant="reading": blue + orange gradient hues for reading/aura cards.
 */
export function SoftBlobBackground({ style, colorList, variant = 'default' }: SoftBlobBackgroundProps) {
  const useLegacy = (colorList?.length ?? 0) >= 2;

  if (useLegacy) {
    const list = colorList!;
    return (
      <View style={[styles.container, style]}>
        <View style={[styles.blobLegacy, styles.legacy1, { backgroundColor: hexToRgba(list[0] ?? BLOB_COLORS_LEGACY[0], 0.2) }]} />
        <View style={[styles.blobLegacy, styles.legacy2, { backgroundColor: hexToRgba(list[1] ?? BLOB_COLORS_LEGACY[1], 0.18) }]} />
        <View style={[styles.blobLegacy, styles.legacy3, { backgroundColor: hexToRgba(list[2] ?? BLOB_COLORS_LEGACY[2], 0.16) }]} />
        <View style={[styles.blobLegacy, styles.legacy4, { backgroundColor: hexToRgba(list[3] ?? BLOB_COLORS_LEGACY[3], 0.14) }]} />
      </View>
    );
  }

  if (variant === 'reading') {
    return (
      <View style={[styles.container, styles.containerReading, style]}>
        <View style={[styles.blob, styles.blobReadingBlue]} />
        <View style={[styles.blob, styles.blobReadingOrange]} />
        <View style={[styles.blob, styles.blobReadingBlend]} />
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.blob, styles.blobPeach]} />
      <View style={[styles.blob, styles.blobLavender]} />
      <View style={[styles.blob, styles.blobCenter]} />
    </View>
  );
}

const BLOB_SIZE = 340;
const BLOB_SIZE_SM = 260;

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: 'rgba(248, 245, 238, 0.4)',
  },
  blob: {
    position: 'absolute',
    borderRadius: 9999,
  },
  blobPeach: {
    width: BLOB_SIZE,
    height: BLOB_SIZE,
    top: -100,
    right: -90,
    backgroundColor: SOFT_PEACH,
  },
  blobLavender: {
    width: BLOB_SIZE,
    height: BLOB_SIZE,
    bottom: -110,
    left: -90,
    backgroundColor: SOFT_LAVENDER,
  },
  blobCenter: {
    width: BLOB_SIZE_SM,
    height: BLOB_SIZE_SM,
    top: '50%',
    left: '50%',
    marginTop: -BLOB_SIZE_SM / 2,
    marginLeft: -BLOB_SIZE_SM / 2,
    backgroundColor: SOFT_CENTER,
  },
  containerReading: {
    backgroundColor: 'rgba(250, 248, 252, 0.5)',
  },
  blobReadingBlue: {
    width: BLOB_SIZE,
    height: BLOB_SIZE,
    top: -100,
    left: -60,
    backgroundColor: READING_BLUE,
  },
  blobReadingOrange: {
    width: BLOB_SIZE,
    height: BLOB_SIZE,
    bottom: -80,
    right: -60,
    backgroundColor: READING_ORANGE,
  },
  blobReadingBlend: {
    width: BLOB_SIZE_SM,
    height: BLOB_SIZE_SM,
    top: '50%',
    left: '50%',
    marginTop: -BLOB_SIZE_SM / 2,
    marginLeft: -BLOB_SIZE_SM / 2,
    backgroundColor: READING_BLEND,
  },
  blobLegacy: {
    position: 'absolute',
    borderRadius: 9999,
    width: 280,
    height: 280,
  },
  legacy1: { top: -80, left: -60 },
  legacy2: { top: -40, right: -100 },
  legacy3: { bottom: -120, left: -80 },
  legacy4: { bottom: -60, right: -40 },
});
