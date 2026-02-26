import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';

type AuraOverlayProps = {
  colors: readonly string[];
  width: number;
  height: number;
};

/**
 * Aura overlay: soft gradient glow around headspace and person in focus.
 * Dispersed effect, not overpowering — centre stays clear, colours gently radiate.
 */
export function AuraOverlay({ colors: auraColors, width, height }: AuraOverlayProps) {
  const colors = auraColors.slice(0, 3);
  // Centers around upper‑centre (face/head) so glow sits around the person
  const centers: [string, string][] = [
    ['50%', '40%'],
    ['42%', '48%'],
    ['58%', '46%'],
  ];

  return (
    <View style={[StyleSheet.absoluteFill, { width, height }]} pointerEvents="none">
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          {colors.map((color, i) => {
            const [cx, cy] = centers[i] ?? centers[0];
            const id = `auraGlow-${i}`;
            return (
              <RadialGradient
                key={id}
                id={id}
                cx={cx}
                cy={cy}
                r="100%"
                fx={cx}
                fy={cy}
                gradientUnits="objectBoundingBox"
              >
                <Stop offset="0%" stopColor={color} stopOpacity={0} />
                <Stop offset="20%" stopColor={color} stopOpacity={0.06} />
                <Stop offset="40%" stopColor={color} stopOpacity={0.18} />
                <Stop offset="58%" stopColor={color} stopOpacity={0.26} />
                <Stop offset="75%" stopColor={color} stopOpacity={0.14} />
                <Stop offset="100%" stopColor={color} stopOpacity={0} />
              </RadialGradient>
            );
          })}
        </Defs>
        {colors.map((_, i) => (
          <Rect
            key={i}
            x={0}
            y={0}
            width={width}
            height={height}
            fill={`url(#auraGlow-${i})`}
          />
        ))}
      </Svg>
    </View>
  );
}

