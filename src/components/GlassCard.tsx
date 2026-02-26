import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { radius, spacing } from '../theme/tokens';
import { SoftBlobBackground } from './SoftBlobBackground';

type GlassCardProps = {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: number;
};

/**
 * Card with soft blob gradient fill. Rounded 16–20px, airy padding.
 */
export function GlassCard({ children, style, intensity = 25 }: GlassCardProps) {
  return (
    <View style={[styles.wrapper, style]}>
      <SoftBlobBackground />
      <BlurView intensity={intensity} tint="light" style={StyleSheet.absoluteFill} />
      <View style={styles.glass} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    borderRadius: radius.card,
    position: 'relative',
  },
  glass: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  content: {
    padding: spacing.lg,
  },
});
