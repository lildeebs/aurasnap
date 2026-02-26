import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { radius, spacing } from '../theme/tokens';
import { SoftBlobBackground } from './SoftBlobBackground';

type GradientCardProps = {
  /** Optional 2–4 colours for blob palette; defaults to theme gradient palette */
  colors?: readonly string[];
  children?: React.ReactNode;
  style?: ViewStyle;
};

/**
 * Card with radial/blob soft gradient background. Rounded 16–20px, no hard shadow.
 */
export function GradientCard({ colors: colorList, children, style }: GradientCardProps) {
  return (
    <View style={[styles.wrapper, style]}>
      <SoftBlobBackground colorList={colorList} />
      {children != null ? <View style={styles.content}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    borderRadius: radius.gradientCard,
    minHeight: 56,
    position: 'relative',
  },
  content: {
    padding: spacing.lg,
  },
});
