import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme/tokens';

/**
 * 5% digital noise/grain over aura-related gradients (Design DNA).
 * Replace with a real grain texture image for production.
 */
export function GrainOverlay({ style }: { style?: object }) {
  return (
    <View
      pointerEvents="none"
      style={[styles.grain, style]}
    />
  );
}

const styles = StyleSheet.create({
  grain: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.grainOverlay,
    opacity: 1,
  },
});
