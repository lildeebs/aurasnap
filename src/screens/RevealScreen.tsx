import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  Animated,
  Platform,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Accelerometer } from 'expo-sensors';
import { colors, typography, spacing, shadow } from '../theme/tokens';
import { GrainOverlay } from '../components/GrainOverlay';
import { AuraOverlay } from '../components/AuraOverlay';
import { getAuraColorsByTimeOfDay } from '../utils/auraByTime';

const POLAROID_WIDTH = Math.min(Dimensions.get('window').width - 48, 320);
const POLAROID_IMAGE_SIZE = POLAROID_WIDTH - 32;
const SHAKE_THRESHOLD = 1.15;
const REVEAL_INCREMENT = 0.03;
const SHAKE_COOLDOWN_MS = 120;

type RevealScreenProps = {
  photoUri: string;
  onDone?: () => void;
};

export function RevealScreen({ photoUri, onDone }: RevealScreenProps) {
  const revealOpacity = useRef(new Animated.Value(0)).current;
  const [revealProgress, setRevealProgress] = useState(0);
  const lastShakeTime = useRef(0);
  const progressRef = useRef(0);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    Accelerometer.setUpdateInterval(100);
    const sub = Accelerometer.addListener((data) => {
      const { x, y, z } = data;
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();
      if (magnitude > SHAKE_THRESHOLD && now - lastShakeTime.current > SHAKE_COOLDOWN_MS) {
        lastShakeTime.current = now;
        progressRef.current = Math.min(1, progressRef.current + REVEAL_INCREMENT);
        setRevealProgress(progressRef.current);
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    Animated.timing(revealOpacity, {
      toValue: revealProgress,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [revealProgress, revealOpacity]);

  const tapToReveal = () => {
    progressRef.current = Math.min(1, progressRef.current + 0.25);
    setRevealProgress(progressRef.current);
  };

  const auraColors = getAuraColorsByTimeOfDay();

  return (
    <View style={styles.screen}>
      <View style={styles.polaroidWrapper}>
        <View style={styles.polaroidFrame}>
          <View style={styles.polaroidImageContainer}>
            <View style={styles.undeveloped} />
            <Animated.View
              style={[
                styles.photoLayer,
                { opacity: revealOpacity },
              ]}
            >
              <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" />
            </Animated.View>
            <AuraOverlay
              colors={auraColors}
              width={POLAROID_IMAGE_SIZE}
              height={POLAROID_IMAGE_SIZE}
            />
            <GrainOverlay style={styles.grain} />
          </View>
          {(Platform.OS === 'web' || revealProgress < 1) && (
            <TouchableOpacity
              style={styles.tapArea}
              onPress={tapToReveal}
              activeOpacity={1}
            />
          )}
        </View>
      </View>
      <Text style={styles.hint}>
        {revealProgress >= 1
          ? 'Your polaroid is ready.'
          : Platform.OS === 'web'
            ? 'Tap the polaroid to reveal'
            : 'Shake to reveal'}
      </Text>
      {onDone && revealProgress >= 1 && (
        <TouchableOpacity style={styles.doneButton} onPress={onDone}>
          <Text style={styles.doneLabel}>Done</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  polaroidWrapper: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  polaroidFrame: {
    width: POLAROID_WIDTH,
    backgroundColor: colors.polaroidFrame,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 48,
    borderRadius: 4,
    ...shadow.polaroid,
    position: 'relative',
  },
  polaroidImageContainer: {
    width: POLAROID_IMAGE_SIZE,
    height: POLAROID_IMAGE_SIZE,
    backgroundColor: colors.polaroidUndeveloped,
    overflow: 'hidden',
    position: 'relative',
  },
  undeveloped: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.polaroidUndeveloped,
  },
  photoLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  grain: {
    borderRadius: 0,
  },
  tapArea: {
    ...StyleSheet.absoluteFillObject,
  },
  hint: {
    fontFamily: typography.uiSans,
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  doneButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.orbShadow,
    borderRadius: 8,
  },
  doneLabel: {
    fontFamily: typography.uiSansSemi,
    fontSize: 16,
    color: colors.background,
  },
});
