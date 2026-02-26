import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { colors, typography, spacing, radius, shadow, letterSpacing } from '../theme/tokens';

const { height: WINDOW_HEIGHT } = Dimensions.get('window');
const BOTTOM_GRADIENT_HEIGHT = Math.max(WINDOW_HEIGHT * 0.18, 140);

type CaptureChoiceScreenProps = {
  onTakeSelfie: () => void;
  onUpload: (uri: string) => void;
  onPastReadings?: () => void;
};

export function CaptureChoiceScreen({
  onTakeSelfie,
  onUpload,
  onPastReadings,
}: CaptureChoiceScreenProps) {
  const handleUpload = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Photo access',
          'Allow AuraSnap to access your photos to upload an image.'
        );
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      onUpload(result.assets[0].uri);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.content, { paddingBottom: BOTTOM_GRADIENT_HEIGHT + spacing.xl }]}>
        <Text style={styles.heroTitle}>Capture your energy</Text>
        <Text style={styles.subHeroTitle}>
          Take or upload a photo of yourself to get your digital aura reading on a polaroid.
        </Text>

        <View style={styles.spacer} />

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            onPress={onTakeSelfie}
            activeOpacity={0.88}
          >
            <MaterialIcons name="camera-alt" size={24} color={colors.textOnGradient} />
            <Text style={styles.buttonPrimaryLabel}>Take photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={handleUpload}
            activeOpacity={0.88}
          >
            <MaterialIcons name="photo-library" size={24} color={colors.text} />
            <Text style={styles.buttonSecondaryLabel}>Upload photo</Text>
          </TouchableOpacity>

          {onPastReadings && (
            <TouchableOpacity
              style={styles.pastButton}
              onPress={onPastReadings}
              activeOpacity={0.8}
            >
              <Text style={styles.pastLabel}>Past readings</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={[styles.gradientBand, { height: BOTTOM_GRADIENT_HEIGHT }]} pointerEvents="none">
        <LinearGradient
          colors={[
            colors.gradientCoralOrange,
            colors.gradientBlushPink,
            colors.gradientWarmYellow,
            colors.background,
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingTop: spacing.xxxl + 8,
    paddingLeft: spacing.xxl,
    paddingRight: spacing.xxl,
  },
  heroTitle: {
    fontFamily: typography.uiSansBold,
    fontSize: 28,
    color: colors.text,
    letterSpacing: letterSpacing.serifHeadline,
    marginBottom: spacing.sm,
    textAlign: 'left',
  },
  subHeroTitle: {
    fontFamily: typography.uiSansLight,
    fontSize: 16,
    color: colors.text,
    opacity: 0.9,
    letterSpacing: letterSpacing.sansBody,
    lineHeight: 24,
    textAlign: 'left',
    paddingRight: spacing.xl,
  },
  spacer: {
    flex: 1,
  },
  actions: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
    flexDirection: 'column',
    gap: spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    minHeight: 52,
    borderRadius: radius.button,
  },
  buttonPrimary: {
    backgroundColor: colors.accent,
    ...shadow.soft,
  },
  buttonPrimaryLabel: {
    fontFamily: typography.uiSansBold,
    fontSize: 17,
    color: colors.textOnGradient,
    letterSpacing: letterSpacing.sansSmall,
  },
  buttonSecondary: {
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.text,
  },
  buttonSecondaryLabel: {
    fontFamily: typography.uiSansSemi,
    fontSize: 17,
    color: colors.text,
    letterSpacing: letterSpacing.sansSmall,
  },
  pastButton: {
    minHeight: 44,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  pastLabel: {
    fontFamily: typography.uiSansLight,
    fontSize: 15,
    color: colors.text,
    opacity: 0.8,
    letterSpacing: letterSpacing.sansBody,
    textDecorationLine: 'underline',
  },
  gradientBand: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
});
