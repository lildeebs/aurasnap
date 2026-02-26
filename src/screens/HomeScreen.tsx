import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Animated,
  Platform,
  TouchableOpacity,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing, shadow, letterSpacing, radius } from '../theme/tokens';


const HOLD_DURATION_MS = 2000;
const HAPTIC_PULSE_INTERVAL_MS = 500;
const WHITEOUT_DURATION_MS = 500;
const FINGERPRINT_SIZE = 72;
const FINGERPRINT_MARGIN = 40;
const PHRASE_ROTATE_MS = 2500;
const PHRASES = [
  'Feeling your inner vibrations',
  'Tuning into your aura',
  'Reading your frequency',
  'Reflecting your light',
] as const;
const isWeb = Platform.OS === 'web';

type HomeScreenProps = {
  onAligned?: () => void;
};

export function HomeScreen({ onAligned }: HomeScreenProps) {
  const holdProgress = useRef(new Animated.Value(0)).current;
  const whiteoutOpacity = useRef(new Animated.Value(0)).current;
  const holdAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const hapticInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const navigatedRef = useRef(false);
  const [leftHeld, setLeftHeld] = useState(false);
  const [rightHeld, setRightHeld] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);

  const bothHeld = leftHeld && rightHeld;

  useEffect(() => {
    if (!bothHeld) {
      setPhraseIndex(0);
      return;
    }
    const id = setInterval(() => {
      setPhraseIndex((i) => (i + 1) % PHRASES.length);
    }, PHRASE_ROTATE_MS);
    return () => clearInterval(id);
  }, [bothHeld]);

  const runWhiteoutThenNavigate = () => {
    if (navigatedRef.current) return;
    setTransitioning(true);
    whiteoutOpacity.setValue(0);
    const doNavigate = () => {
      if (navigatedRef.current) return;
      navigatedRef.current = true;
      onAligned?.();
    };
    Animated.timing(whiteoutOpacity, {
      toValue: 1,
      duration: WHITEOUT_DURATION_MS,
      useNativeDriver: true,
    }).start(() => doNavigate());
    if (isWeb) {
      setTimeout(doNavigate, WHITEOUT_DURATION_MS + 80);
    }
  };

  useEffect(() => {
    if (!bothHeld) {
      if (holdAnimation.current) {
        holdAnimation.current.stop();
        holdAnimation.current = null;
      }
      if (hapticInterval.current) {
        clearInterval(hapticInterval.current);
        hapticInterval.current = null;
      }
      holdProgress.setValue(0);
      return;
    }
    holdProgress.setValue(0);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      hapticInterval.current = setInterval(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }, HAPTIC_PULSE_INTERVAL_MS);
    }
    const anim = Animated.timing(holdProgress, {
      toValue: 1,
      duration: HOLD_DURATION_MS,
      useNativeDriver: false,
    });
    holdAnimation.current = anim;
    anim.start(({ finished }) => {
      holdAnimation.current = null;
      if (hapticInterval.current) {
        clearInterval(hapticInterval.current);
        hapticInterval.current = null;
      }
      if (finished) {
        setLeftHeld(false);
        setRightHeld(false);
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        runWhiteoutThenNavigate();
      }
    });
    return () => {
      if (holdAnimation.current) holdAnimation.current.stop();
      if (hapticInterval.current) clearInterval(hapticInterval.current);
    };
  }, [bothHeld]);

  const progressWidth = holdProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.screen}>
      <View style={styles.instructionBlock}>
        <Text style={styles.instruction}>
          {bothHeld ? 'Hold…' : 'Hold both to begin'}
        </Text>
        <Text style={styles.subline}>
          {bothHeld ? '2 seconds to center' : 'Place thumbs on both circles'}
        </Text>
      </View>

      <View style={styles.progressBarTrack}>
        <Animated.View style={[styles.progressBarFill, { width: progressWidth }]} />
      </View>

      {bothHeld && (
        <View style={styles.phraseBlock}>
          <Text style={styles.phraseText}>{PHRASES[phraseIndex]}</Text>
        </View>
      )}

      <View style={styles.fingerprintRow} pointerEvents="box-none">
        <View style={styles.fingerprintColumn}>
          <Text style={styles.fingerprintLabel}>Left</Text>
          <Pressable
            onPressIn={() => setLeftHeld(true)}
            onPressOut={() => setLeftHeld(false)}
            style={[styles.fingerprintButton, styles.fingerprintLeft]}
            disabled={transitioning}
          >
            <View style={[styles.fingerprintCircle, leftHeld && styles.fingerprintCircleActive]}>
              <MaterialIcons
                name="fingerprint"
                size={FINGERPRINT_SIZE - 20}
                color={leftHeld ? colors.text : colors.textMuted}
              />
            </View>
          </Pressable>
        </View>
        <View style={styles.fingerprintColumn}>
          <Text style={styles.fingerprintLabel}>Right</Text>
          <Pressable
            onPressIn={() => setRightHeld(true)}
            onPressOut={() => setRightHeld(false)}
            style={[styles.fingerprintButton, styles.fingerprintRight]}
            disabled={transitioning}
          >
            <View style={[styles.fingerprintCircle, rightHeld && styles.fingerprintCircleActive]}>
              <MaterialIcons
                name="fingerprint"
                size={FINGERPRINT_SIZE - 20}
                color={rightHeld ? colors.text : colors.textMuted}
              />
            </View>
          </Pressable>
        </View>
      </View>

      {isWeb && (
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => !transitioning && runWhiteoutThenNavigate()}
          disabled={transitioning}
        >
          <Text style={styles.continueLabel}>Continue →</Text>
        </TouchableOpacity>
      )}

      <Animated.View
        pointerEvents="none"
        style={[styles.whiteout, { opacity: whiteoutOpacity }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxxl,
  },
  instructionBlock: {
    marginBottom: spacing.lg,
  },
  instruction: {
    fontFamily: typography.uiSansBold,
    fontSize: 26,
    color: colors.text,
    letterSpacing: letterSpacing.serifHeadline,
    marginBottom: spacing.sm,
    textAlign: 'left',
  },
  subline: {
    fontFamily: typography.uiSansLight,
    fontSize: 15,
    color: colors.text,
    opacity: 0.85,
    letterSpacing: letterSpacing.sansBody,
    textAlign: 'left',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: colors.secondary,
    borderRadius: 4,
    marginHorizontal: 0,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  phraseBlock: {
    marginBottom: spacing.xxl,
    paddingHorizontal: 0,
  },
  phraseText: {
    fontFamily: typography.uiSansLight,
    fontSize: 14,
    color: colors.text,
    opacity: 0.8,
    letterSpacing: letterSpacing.sansBody,
    textAlign: 'left',
    marginBottom: spacing.xs,
  },
  phraseSub: {
    fontFamily: typography.uiSansLight,
    fontSize: 13,
    color: colors.text,
    opacity: 0.65,
    letterSpacing: letterSpacing.sansBody,
    textAlign: 'left',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 4,
  },
  fingerprintRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingBottom: 56,
    paddingHorizontal: FINGERPRINT_MARGIN,
  },
  fingerprintColumn: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  fingerprintLabel: {
    fontFamily: typography.uiSansLight,
    fontSize: 13,
    color: colors.text,
    opacity: 0.8,
    letterSpacing: letterSpacing.sansBody,
    marginBottom: spacing.sm,
  },
  fingerprintButton: {
    minWidth: FINGERPRINT_SIZE + 24,
    minHeight: FINGERPRINT_SIZE + 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fingerprintLeft: {
    alignSelf: 'center',
  },
  fingerprintRight: {
    alignSelf: 'center',
  },
  fingerprintCircle: {
    width: FINGERPRINT_SIZE + 24,
    height: FINGERPRINT_SIZE + 24,
    borderRadius: (FINGERPRINT_SIZE + 24) / 2,
    backgroundColor: colors.glassmorphicWhite,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.secondary,
    ...shadow.card,
  },
  fingerprintCircleActive: {
    backgroundColor: colors.backgroundWarm,
    borderColor: colors.accent,
  },
  continueButton: {
    alignSelf: 'center',
    marginBottom: spacing.lg,
    minHeight: 44,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  continueLabel: {
    fontFamily: typography.uiSansLight,
    fontSize: 15,
    color: colors.text,
    opacity: 0.9,
    letterSpacing: letterSpacing.sansBody,
    textDecorationLine: 'underline',
  },
  whiteout: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background,
  },
});
