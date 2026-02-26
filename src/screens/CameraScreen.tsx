import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  Linking,
  AppState,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { colors, typography, spacing, radius, shadow, letterSpacing } from '../theme/tokens';

const COUNTDOWN_DURATION_MS = 1000;
const FLASH_DURATION_MS = 200;
const NAV_AFTER_FLASH_MS = 250;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const FRAME_MAX = 320;
const FRAME_MIN = 240;
const SQUARE_FRAME_SIZE = Math.min(
  FRAME_MAX,
  Math.max(FRAME_MIN, Math.min(SCREEN_WIDTH, SCREEN_HEIGHT) * 0.78)
);

const PLACEHOLDER_IMAGE_URI =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

type CameraScreenProps = {
  onCapture: (uri: string) => void;
};

export function CameraScreen({ onCapture }: CameraScreenProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [requestingPermission, setRequestingPermission] = useState(false);
  const [permissionJustGranted, setPermissionJustGranted] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [flashVisible, setFlashVisible] = useState(false);
  const [layoutSize, setLayoutSize] = useState<{ width: number; height: number } | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const countdownTimeouts = useRef<ReturnType<typeof setTimeout>[]>([]);

  const handleRequestPermission = useCallback(async () => {
    if (requestingPermission) return;
    setRequestingPermission(true);
    try {
      const result = await requestPermission();
      if (result?.granted) {
        setPermissionJustGranted(true);
      }
    } finally {
      setRequestingPermission(false);
    }
  }, [requestPermission, requestingPermission]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setPermissionJustGranted((p) => p);
      }
    });
    return () => sub.remove();
  }, []);

  const countdownScale = useSharedValue(0.8);
  const countdownOpacity = useSharedValue(1);
  const flashOpacity = useSharedValue(0);

  const countdownAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: countdownScale.value }],
    opacity: countdownOpacity.value,
  }));

  const flashAnimatedStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
  }));

  const runFlash = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setFlashVisible(true);
    flashOpacity.value = 0;
    flashOpacity.value = withSequence(
      withTiming(1, { duration: FLASH_DURATION_MS / 2 }),
      withTiming(0, { duration: FLASH_DURATION_MS / 2 })
    );
  }, [flashOpacity]);

  const triggerPulse = useCallback(() => {
    countdownScale.value = 0.8;
    countdownOpacity.value = 1;
    countdownScale.value = withTiming(1.2, { duration: COUNTDOWN_DURATION_MS });
    countdownOpacity.value = withTiming(0, { duration: COUNTDOWN_DURATION_MS });
  }, [countdownScale, countdownOpacity]);

  const capturePhoto = useCallback(async (): Promise<string> => {
    if (Platform.OS === 'web') {
      return PLACEHOLDER_IMAGE_URI;
    }
    try {
      const camera = cameraRef.current;
      if (!camera?.takePictureAsync) return PLACEHOLDER_IMAGE_URI;
      const photo = await camera.takePictureAsync({
        quality: 0.9,
        skipProcessing: false,
      });
      if (photo?.uri) return photo.uri;
    } catch (_e) {
      // fallthrough to placeholder
    }
    return PLACEHOLDER_IMAGE_URI;
  }, []);

  useEffect(() => {
    if (countdownValue === null) return;
    triggerPulse();
  }, [countdownValue, triggerPulse]);

  useEffect(() => {
    return () => {
      countdownTimeouts.current.forEach(clearTimeout);
      countdownTimeouts.current = [];
    };
  }, []);

  const startCountdown = useCallback(() => {
    if (capturing || countdownValue !== null) return;
    if (Platform.OS !== 'web' && !cameraReady) return;
    setCapturing(true);
    setCountdownValue(3);

    const t1 = setTimeout(() => setCountdownValue(2), COUNTDOWN_DURATION_MS);
    const t2 = setTimeout(() => setCountdownValue(1), COUNTDOWN_DURATION_MS * 2);
    const t3 = setTimeout(async () => {
      setCountdownValue(null);
      const uri = await capturePhoto();
      if (Platform.OS === 'web') {
        onCapture(uri);
      } else {
        runFlash();
        setTimeout(() => onCapture(uri), NAV_AFTER_FLASH_MS);
      }
    }, COUNTDOWN_DURATION_MS * 3);

    countdownTimeouts.current = [t1, t2, t3];
  }, [capturing, countdownValue, cameraReady, capturePhoto, runFlash, onCapture]);

  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.orbShadow} />
      </View>
    );
  }

  const hasCameraAccess = permission.granted || permissionJustGranted;

  // On web: always show camera UI (mock viewfinder + Capture) so Phase B → Phase C works
  if (!hasCameraAccess && Platform.OS !== 'web') {
    const canAskAgain = permission.canAskAgain !== false;
    return (
      <View style={styles.centered}>
        <Text style={styles.permissionText}>Camera access is needed for polaroids.</Text>
        {canAskAgain ? (
          <TouchableOpacity
            style={[styles.button, requestingPermission && styles.buttonDisabled]}
            onPress={handleRequestPermission}
            disabled={requestingPermission}
            activeOpacity={0.8}
          >
            {requestingPermission ? (
              <ActivityIndicator size="small" color={colors.background} />
            ) : (
              <Text style={styles.buttonText}>Allow camera</Text>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.button}
            onPress={() => Linking.openSettings()}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Open Settings</Text>
          </TouchableOpacity>
        )}
        {!canAskAgain && (
          <Text style={styles.permissionHint}>Enable Camera for AuraSnap in Settings.</Text>
        )}
      </View>
    );
  }

  const content = (
    <>
      {Platform.OS === 'web' ? (
        <View style={styles.camera}>
          <View style={[StyleSheet.absoluteFill, styles.cameraPlaceholder]}>
            <Text style={styles.placeholderLabel}>Align in frame</Text>
            <Text style={styles.placeholderSub}>Camera on device</Text>
          </View>
        </View>
      ) : (
        <View
          style={styles.cameraWrapper}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            if (width > 0 && height > 0) setLayoutSize({ width, height });
          }}
        >
          {layoutSize && (
            <CameraView
              ref={cameraRef}
              style={[styles.camera, { width: layoutSize.width, height: layoutSize.height }]}
              facing="front"
              onCameraReady={() => setCameraReady(true)}
            />
          )}
        </View>
      )}

      {/* Overlays as siblings (CameraView does not support children on iOS) */}
      <View style={styles.squareFrame} pointerEvents="none">
        <View style={[styles.squareFrameInner, { width: SQUARE_FRAME_SIZE, height: SQUARE_FRAME_SIZE }]} />
      </View>

      {countdownValue !== null && (
        <View style={styles.countdownOverlay} pointerEvents="none">
          <View style={styles.countdownBackdrop} />
          <Animated.View style={[styles.countdownNumberWrap, countdownAnimatedStyle]}>
            <Text style={styles.countdownNumber}>{countdownValue}</Text>
          </Animated.View>
        </View>
      )}

      {flashVisible && (
        <Animated.View style={[styles.flash, flashAnimatedStyle]} pointerEvents="none" />
      )}

      <View style={styles.captureRow}>
        <Text style={styles.viewfinderHint} numberOfLines={1}>
          {countdownValue !== null
            ? 'Get ready…'
            : Platform.OS !== 'web' && !cameraReady
              ? 'Starting camera…'
              : 'Align yourself in the frame'}
        </Text>
        <TouchableOpacity
          style={[
            styles.captureButton,
            (capturing || countdownValue !== null || (Platform.OS !== 'web' && !cameraReady)) &&
              styles.captureButtonDisabled,
          ]}
          onPress={startCountdown}
          disabled={
            capturing ||
            countdownValue !== null ||
            (Platform.OS !== 'web' && !cameraReady)
          }
          activeOpacity={0.85}
        >
          <Text style={styles.captureLabel}>
            {countdownValue !== null
              ? String(countdownValue)
              : Platform.OS !== 'web' && !cameraReady
                ? 'Ready…'
                : capturing
                  ? '…'
                  : 'Capture'}
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.screenInner}>{content}</View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    position: 'relative',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  screenInner: {
    flex: 1,
    position: 'relative',
    minHeight: 1,
  },
  cameraWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  camera: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  cameraPlaceholder: {
    backgroundColor: colors.polaroidUndeveloped,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderLabel: {
    fontFamily: typography.uiSansBold,
    fontSize: 18,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  placeholderSub: {
    fontFamily: typography.uiSansLight,
    fontSize: 12,
    color: colors.text,
    opacity: 0.8,
  },
  squareFrame: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    elevation: 2,
  },
  squareFrameInner: {
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.85)',
    borderRadius: 4,
    backgroundColor: 'transparent',
    ...shadow.soft,
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 10,
  },
  countdownBackdrop: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  countdownNumberWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownNumber: {
    fontFamily: typography.headerSerif,
    fontSize: 112,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 16,
  },
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
    zIndex: 15,
    elevation: 15,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  permissionText: {
    fontFamily: typography.uiSans,
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  button: {
    minHeight: 52,
    minWidth: 200,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.accent,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.8,
  },
  buttonText: {
    fontFamily: typography.uiSansBold,
    fontSize: 16,
    color: colors.textOnGradient,
  },
  permissionHint: {
    fontFamily: typography.uiSansLight,
    fontSize: 13,
    color: colors.text,
    opacity: 0.85,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  viewfinderHint: {
    fontFamily: typography.uiSansLight,
    fontSize: 16,
    color: 'rgba(255,255,255,0.92)',
    letterSpacing: letterSpacing.sansBody,
    textAlign: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  captureRow: {
    position: 'absolute',
    bottom: spacing.xxl + (Platform.OS === 'web' ? 0 : 24),
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    zIndex: 5,
    elevation: 5,
  },
  captureButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    minWidth: 180,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.polaroidFrame,
    borderRadius: radius.button,
    ...shadow.soft,
  },
  captureButtonDisabled: { opacity: 0.8 },
  captureLabel: {
    fontFamily: typography.uiSansBold,
    fontSize: 18,
    letterSpacing: letterSpacing.sansSmall,
    color: colors.text,
  },
});
