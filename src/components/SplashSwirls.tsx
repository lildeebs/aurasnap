import React, { useEffect } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Stop, Ellipse } from 'react-native-svg';
import { colors } from '../theme/tokens';

const { width: SW, height: SH } = Dimensions.get('window');
const CX = SW / 2;
const CY = SH / 2;

const AURA_SWIRLS = [
  { cx: CX - 60, cy: CY - 40, rx: SW * 0.42, ry: SH * 0.38, id: 's1', color: colors.auraPink },
  { cx: CX + 50, cy: CY + 30, rx: SW * 0.38, ry: SH * 0.42, id: 's2', color: colors.auraPurple },
  { cx: CX + 20, cy: CY - 60, rx: SW * 0.35, ry: SH * 0.35, id: 's3', color: colors.auraOrange },
  { cx: CX - 40, cy: CY + 50, rx: SW * 0.36, ry: SH * 0.4, id: 's4', color: colors.auraIndigo },
  { cx: CX + 30, cy: CY + 10, rx: SW * 0.32, ry: SH * 0.36, id: 's5', color: colors.auraGreen },
];

export function SplashSwirls() {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.6);
  const rotation = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    });
    scale.value = withTiming(1, {
      duration: 800,
      easing: Easing.out(Easing.cubic),
    });
    rotation.value = withRepeat(
      withTiming(360, { duration: 18000, easing: Easing.linear }),
      -1
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { scale: scale.value },
      { rotate: `${rotation.value % 360}deg` },
    ],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]} pointerEvents="none">
      <Svg width={SW} height={SH} style={styles.svg}>
        <Defs>
          {AURA_SWIRLS.map(({ id, color }) => (
            <RadialGradient key={id} id={id} cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={color} stopOpacity="0.85" />
              <Stop offset="60%" stopColor={color} stopOpacity="0.4" />
              <Stop offset="100%" stopColor={color} stopOpacity="0" />
            </RadialGradient>
          ))}
        </Defs>
        {AURA_SWIRLS.map(({ cx, cy, rx, ry, id }) => (
          <Ellipse
            key={id}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill={`url(#${id})`}
          />
        ))}
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  svg: {
    position: 'absolute',
    width: SW,
    height: SH,
  },
});
