import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  Animated,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { colors, typography, spacing, shadow, radius, letterSpacing } from '../theme/tokens';
import { GrainOverlay } from '../components/GrainOverlay';
import { AuraOverlay } from '../components/AuraOverlay';
import { SoftBlobBackground } from '../components/SoftBlobBackground';
import { getAuraColorsByTimeOfDay } from '../utils/auraByTime';
import { getAuraHexForReading } from '../utils/auraColorMap';
import { getCrystalImageUrl } from '../utils/crystalImage';
import type { Reading, CrystalRecommendation, AuraColorName } from '../types/reading';

function formatPolaroidDate(ts: number): string {
  const d = new Date(ts);
  const day = d.getDate();
  const month = d.toLocaleString('en-GB', { month: 'short' });
  const year = d.getFullYear();
  const hour = d.getHours();
  const min = d.getMinutes();
  return `${day} ${month} ${year} • ${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
}

const AURA_DISPLAY_NAMES: Record<AuraColorName, string> = {
  Pink: 'Soft Rose',
  Orange: 'Warm Glow',
  Purple: 'Deep Calm',
  Indigo: 'Grounded',
  Green: 'Fresh Luck',
  Yellow: 'Bright Joy',
  Blue: 'Clear Flow',
  White: 'Inspired Light',
};

function StarsRow({ value, styles }: { value: number; styles: { starsText: object } }) {
  const full = '★';
  const empty = '☆';
  return (
    <Text style={styles.starsText}>
      {full.repeat(value)}{empty.repeat(5 - value)}
    </Text>
  );
}

const getPolaroidSize = () => ({ width: 320, imageSize: 288 });
const POLAROID_IMAGE_SIZE = getPolaroidSize().imageSize;

type ResultScreenProps = {
  photoUri?: string;
  reading?: Reading | null;
  onDone?: () => void;
};

const DEFAULT_AURA_COLORS = [colors.auraPink, colors.auraOrange, colors.auraPurple];

export function ResultScreen({ photoUri, reading, onDone }: ResultScreenProps) {
  const revealOpacity = useRef(new Animated.Value(0)).current;
  const [revealProgress, setRevealProgress] = useState(0);
  const [fullCardExpanded, setFullCardExpanded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [ready, setReady] = useState(false);
  const progressRef = useRef(0);
  const displayUri = reading?.sourceImageRef ?? (typeof photoUri === 'string' && photoUri.length > 0 ? photoUri : null);

  const auraColors: readonly string[] = reading
    ? getAuraHexForReading(reading.id, reading.userId, reading.haloColours)
    : (() => {
        try {
          return getAuraColorsByTimeOfDay();
        } catch {
          return DEFAULT_AURA_COLORS;
        }
      })();

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 0);
    return () => clearTimeout(t);
  }, []);

  // Auto-reveal result on web after 2s so "Tap to reveal" is visible first
  useEffect(() => {
    if (!reading) return;
    const id = setTimeout(() => {
      progressRef.current = 1;
      setRevealProgress(1);
    }, 2000);
    return () => clearTimeout(id);
  }, [reading?.id]);

  useEffect(() => {
    Animated.timing(revealOpacity, {
      toValue: revealProgress,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [revealProgress, revealOpacity]);

  const tapToReveal = () => {
    progressRef.current = Math.min(1, progressRef.current + 0.25);
    setRevealProgress(progressRef.current);
  };

  if (!ready) {
    return (
      <View style={styles.screen}>
        <Text style={styles.loadingText}>Loading result...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.screen} showsVerticalScrollIndicator={false}>
      <View style={styles.polaroidWrapper}>
        <View style={styles.polaroidFrame}>
          <View style={styles.polaroidImageContainer}>
            <View style={styles.undeveloped} />
            {/* Square + cover: centre of photo (typically face) in frame */}
            <Animated.View style={[styles.photoLayer, { opacity: revealOpacity }]}>
              {displayUri && !imageError ? (
                <Image
                  source={{ uri: displayUri }}
                  style={styles.photo}
                  resizeMode="cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <View style={[styles.photo, styles.photoFallback]} />
              )}
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: revealOpacity }]}>
              <AuraOverlay
                colors={auraColors}
                width={POLAROID_IMAGE_SIZE}
                height={POLAROID_IMAGE_SIZE}
              />
            </Animated.View>
            <GrainOverlay style={styles.grain} />
          </View>
          <TouchableOpacity style={styles.tapArea} onPress={tapToReveal} activeOpacity={1} />
          {reading && revealProgress >= 1 && (
            <Text style={styles.polaroidCaption}>
              {formatPolaroidDate(reading.createdAt)}
            </Text>
          )}
        </View>
      </View>
      <Text style={[styles.hint, revealProgress < 1 && styles.hintTap]}>
        {revealProgress >= 1 ? 'Your polaroid is ready.' : 'Tap the polaroid to reveal'}
      </Text>
      {reading && revealProgress >= 1 && (
        <>
          <View style={styles.sneakPreviewCard}>
            <SoftBlobBackground variant="reading" />
            <Text style={styles.auraCardLabel}>YOUR AURA</Text>
            <Text style={styles.auraCardName}>
              {AURA_DISPLAY_NAMES[reading.haloColours[0]] ?? 'Soft Rose'}
            </Text>
            <Text style={styles.auraCardDescription}>{reading.auraDescription}</Text>
            {reading.crystals.length > 0 && (
              <>
                <Text style={styles.crystalMatchLine}>
                  Crystal match — {reading.crystals[0].name} • {reading.crystals[0].shortDescription}
                </Text>
                <View style={styles.starScoring}>
                  <View style={styles.starRow}>
                    <Text style={styles.starLabel}>Love</Text>
                    <StarsRow value={reading.crystals[0].love} styles={styles} />
                  </View>
                  <View style={styles.starRow}>
                    <Text style={styles.starLabel}>Wealth</Text>
                    <StarsRow value={reading.crystals[0].wealth} styles={styles} />
                  </View>
                  <View style={styles.starRow}>
                    <Text style={styles.starLabel}>Career</Text>
                    <StarsRow value={reading.crystals[0].career} styles={styles} />
                  </View>
                  <View style={styles.starRow}>
                    <Text style={styles.starLabel}>Protection</Text>
                    <StarsRow value={reading.crystals[0].protection} styles={styles} />
                  </View>
                  <View style={styles.starRow}>
                    <Text style={styles.starLabel}>Intuition</Text>
                    <StarsRow value={reading.crystals[0].intuitionSpirit} styles={styles} />
                  </View>
                  <View style={styles.starRow}>
                    <Text style={styles.starLabel}>Clarity</Text>
                    <StarsRow value={reading.crystals[0].clarityFocus} styles={styles} />
                  </View>
                </View>
              </>
            )}
          </View>

          <TouchableOpacity
            style={styles.readMoreButton}
            onPress={() => setFullCardExpanded((v) => !v)}
            activeOpacity={1}
          >
            <Text style={styles.readMoreLabel}>
              {fullCardExpanded ? 'Show less' : 'Read more'}
            </Text>
          </TouchableOpacity>

          {fullCardExpanded && (
            <View style={styles.fullCard}>
              <SoftBlobBackground variant="reading" />
              <Text style={styles.fullCardExplanation}>
                {reading.fullExplanation ?? reading.auraDescription}
              </Text>
              {reading.crystals.length > 0 && (
                <View style={styles.crystalSection}>
                  <Text style={styles.fullCardSectionTitle}>Your crystal match</Text>
                  {reading.crystals.map((c: CrystalRecommendation, i: number) => (
                    <View key={i} style={styles.crystalBlock}>
                      <Image
                        source={{ uri: getCrystalImageUrl(c.name) }}
                        style={styles.crystalImage}
                        resizeMode="cover"
                      />
                      <View style={styles.crystalBlockText}>
                        <Text style={styles.crystalBlockName}>{c.name}</Text>
                        <Text style={styles.crystalBlockVibe}>{c.shortDescription}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </>
      )}
      {onDone && (
        <TouchableOpacity
          style={[styles.doneButton, revealProgress < 1 && styles.doneButtonSecondary]}
          onPress={onDone}
        >
          <Text style={styles.doneLabel}>
            {revealProgress >= 1 ? 'Done' : 'Back'}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  screen: {
    minHeight: 300,
    width: '100%',
    backgroundColor: colors.background,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  loadingText: {
    fontFamily: typography.uiSansLight,
    fontSize: 16,
    color: colors.text,
    opacity: 0.9,
  },
  polaroidWrapper: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  polaroidFrame: {
    width: getPolaroidSize().width,
    backgroundColor: colors.polaroidFrame,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 52,
    borderRadius: radius.card,
    position: 'relative',
    ...shadow.polaroid,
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
  photoFallback: {
    backgroundColor: colors.polaroidUndeveloped,
  },
  grain: {
    borderRadius: 0,
  },
  tapArea: {
    ...StyleSheet.absoluteFillObject,
    cursor: 'pointer',
  },
  polaroidCaption: {
    fontFamily: typography.typewriter,
    fontSize: 12,
    letterSpacing: letterSpacing.typewriter,
    color: colors.text,
    marginTop: 12,
    textAlign: 'center',
  },
  hint: {
    fontFamily: typography.uiSansLight,
    fontSize: 15,
    color: colors.text,
    opacity: 0.85,
    letterSpacing: letterSpacing.sansBody,
    marginBottom: spacing.md,
  },
  hintTap: {
    color: colors.accent,
    fontSize: 16,
    fontFamily: typography.uiSansSemi,
  },
  doneButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.accent,
    borderRadius: radius.button,
    ...shadow.soft,
  },
  doneButtonSecondary: {
    opacity: 0.9,
  },
  doneLabel: {
    fontFamily: typography.uiSansBold,
    fontSize: 17,
    letterSpacing: letterSpacing.sansSmall,
    color: colors.textOnGradient,
  },
  sneakPreviewCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    position: 'relative',
    ...shadow.soft,
  },
  readMoreButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    alignSelf: 'center',
  },
  readMoreLabel: {
    fontFamily: typography.uiSansSemi,
    fontSize: 15,
    letterSpacing: letterSpacing.sansSmall,
    color: colors.accent,
  },
  fullCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    position: 'relative',
    ...shadow.soft,
  },
  fullCardExplanation: {
    fontFamily: typography.uiSans,
    fontSize: 15,
    color: colors.readingCardText,
    letterSpacing: letterSpacing.sansBody,
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  crystalSection: {
    marginTop: spacing.sm,
  },
  fullCardSectionTitle: {
    fontFamily: typography.uiSansBold,
    fontSize: 18,
    color: colors.readingCardText,
    letterSpacing: letterSpacing.serifHeadline,
    marginBottom: spacing.md,
  },
  crystalBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  crystalImage: {
    width: 80,
    height: 80,
    borderRadius: radius.card,
    marginRight: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  crystalBlockText: {
    flex: 1,
  },
  crystalBlockName: {
    fontFamily: typography.uiSansBold,
    fontSize: 17,
    color: colors.readingCardText,
    letterSpacing: letterSpacing.serifHeadline,
    marginBottom: spacing.xs,
  },
  crystalBlockVibe: {
    fontFamily: typography.uiSansLight,
    fontSize: 13,
    color: colors.readingCardTextMuted,
    letterSpacing: letterSpacing.sansBody,
    lineHeight: 20,
  },
  auraCardLabel: {
    fontFamily: typography.uiSansLight,
    fontSize: 11,
    color: colors.readingCardTextMuted,
    letterSpacing: 1.2,
    marginBottom: spacing.xs,
  },
  auraCardName: {
    fontFamily: typography.uiSansBold,
    fontSize: 24,
    color: colors.readingCardText,
    letterSpacing: letterSpacing.serifHeadline,
    marginBottom: spacing.md,
  },
  auraCardDescription: {
    fontFamily: typography.uiSans,
    fontSize: 15,
    color: colors.readingCardText,
    letterSpacing: letterSpacing.sansBody,
    lineHeight: 24,
    marginBottom: spacing.md,
  },
  crystalMatchLine: {
    fontFamily: typography.uiSansLight,
    fontSize: 13,
    color: colors.readingCardTextMuted,
    letterSpacing: letterSpacing.sansBody,
    marginBottom: spacing.lg,
  },
  starScoring: {
    gap: spacing.sm,
  },
  starRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  starLabel: {
    fontFamily: typography.uiSansLight,
    fontSize: 13,
    color: colors.readingCardTextMuted,
    marginRight: spacing.sm,
  },
  starsText: {
    fontFamily: typography.uiSans,
    fontSize: 14,
    color: colors.readingCardText,
  },
});
