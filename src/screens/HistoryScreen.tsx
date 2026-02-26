import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  ScrollView,
  Modal,
  Pressable,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import {
  colors,
  typography,
  spacing,
  shadow,
  letterSpacing,
  radius,
  cardGap,
} from '../theme/tokens';
import { getReadings } from '../services/readingsStorage';
import { groupReadingsByDate, toDateKey } from '../utils/readingCalendar';
import type { Reading } from '../types/reading';

type HistoryScreenProps = {
  userId: string;
  onOpenReading: (reading: Reading) => void;
  onBack: () => void;
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const CELL_SIZE = 44;
const CIRCLE_SIZE = 32;
/** Translucent orange circle for dates that have a reading (design accent) */
const DATE_CIRCLE_ORANGE = 'rgba(232, 113, 74, 0.35)';

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getDaysInMonth(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startPad = first.getDay();
  const days: Date[] = [];
  for (let i = 0; i < startPad; i++) days.push(null as unknown as Date);
  for (let d = 1; d <= last.getDate(); d++) {
    days.push(new Date(year, month, d));
  }
  return days;
}

export function HistoryScreen({ userId, onOpenReading, onBack }: HistoryScreenProps) {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [failedImageIds, setFailedImageIds] = useState<Set<string>>(new Set());

  const loadReadings = useCallback(() => {
    setLoadError(null);
    setLoading(true);
    getReadings(userId)
      .then((list) => {
        setReadings(list);
        setLoading(false);
      })
      .catch(() => {
        setLoadError('Could not load readings.');
        setLoading(false);
      });
  }, [userId]);

  useEffect(() => {
    loadReadings();
  }, [loadReadings]);

  const byDate = useMemo(() => groupReadingsByDate(readings), [readings]);

  /** Months available to pick: previous 3 months (current + 2 past) */
  const availableMonths = useMemo(() => {
    const now = new Date();
    const list: { year: number; month: number }[] = [];
    for (let i = 0; i < 3; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      list.push({ year: d.getFullYear(), month: d.getMonth() });
    }
    return list;
  }, []);

  const initialMonthYear = useMemo(() => availableMonths[0] ?? { year: new Date().getFullYear(), month: new Date().getMonth() }, [availableMonths]);

  const [displayedMonthYear, setDisplayedMonthYear] = useState(initialMonthYear);
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);

  useEffect(() => {
    setDisplayedMonthYear((prev) => {
      const exists = availableMonths.some((m) => m.year === prev.year && m.month === prev.month);
      return exists ? prev : (availableMonths[0] ?? prev);
    });
  }, [availableMonths]);

  const daysInMonth = useMemo(
    () => getDaysInMonth(displayedMonthYear.year, displayedMonthYear.month),
    [displayedMonthYear.year, displayedMonthYear.month]
  );

  const markImageFailed = useCallback((id: string) => {
    setFailedImageIds((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.orbShadow} />
        <Text style={styles.loadingText}>Loading past readings...</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.screen}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>{loadError}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadReadings} activeOpacity={0.8}>
            <Text style={styles.retryLabel}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (readings.length === 0) {
    return (
      <View style={styles.screen}>
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No past readings yet</Text>
          <Text style={styles.emptySub}>Complete a reading to see it here.</Text>
        </View>
      </View>
    );
  }

  // Day view: selected date's readings
  if (selectedDate) {
    const dayReadings = byDate.get(selectedDate) ?? [];
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>
          {new Date(selectedDate + 'T12:00:00').toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </Text>
        <FlatList
          data={dayReadings}
          keyExtractor={(r) => r.id}
          numColumns={2}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.row}
          renderItem={({ item }) => {
            const showPlaceholder = !item.sourceImageRef || failedImageIds.has(item.id);
            return (
              <TouchableOpacity
                style={styles.card}
                onPress={() => onOpenReading(item)}
                activeOpacity={0.85}
              >
                {showPlaceholder ? (
                  <View style={[styles.thumb, styles.thumbPlaceholder]}>
                    <MaterialIcons name="photo-camera" size={40} color={colors.textSubtle} />
                  </View>
                ) : (
                  <Image
                    source={{ uri: item.sourceImageRef }}
                    style={styles.thumb}
                    resizeMode="cover"
                    onError={() => markImageFailed(item.id)}
                  />
                )}
                <Text style={styles.date}>{formatTime(item.createdAt)}</Text>
                <Text style={styles.auraHint} numberOfLines={1}>
                  {item.haloColours.join(', ')}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>
    );
  }

  // Calendar overview: dates with readings show a circle (colour = aura, blend if multiple)
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Past readings</Text>
      <Text style={styles.subtitle}>Tap a date to see that day’s readings</Text>
      <ScrollView style={styles.calendarScroll} contentContainerStyle={styles.calendarWrap}>
        <TouchableOpacity
          style={styles.monthYearRow}
          onPress={() => setMonthPickerOpen(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.monthYear}>
            {new Date(displayedMonthYear.year, displayedMonthYear.month, 1).toLocaleDateString(undefined, {
              month: 'long',
              year: 'numeric',
            })}
          </Text>
          <MaterialIcons name="keyboard-arrow-down" size={22} color={colors.text} style={styles.monthYearChevron} />
        </TouchableOpacity>

        <Modal
          visible={monthPickerOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setMonthPickerOpen(false)}
        >
          <Pressable style={styles.monthPickerOverlay} onPress={() => setMonthPickerOpen(false)}>
            <View style={styles.monthPickerPanel}>
              <Text style={styles.monthPickerTitle}>Choose month</Text>
              <ScrollView style={styles.monthPickerList} keyboardShouldPersistTaps="handled">
                {availableMonths.map(({ year, month }) => {
                  const label = new Date(year, month, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
                  const isSelected = displayedMonthYear.year === year && displayedMonthYear.month === month;
                  return (
                    <TouchableOpacity
                      key={`${year}-${month}`}
                      style={[styles.monthPickerItem, isSelected && styles.monthPickerItemSelected]}
                      onPress={() => {
                        setDisplayedMonthYear({ year, month });
                        setMonthPickerOpen(false);
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.monthPickerItemLabel, isSelected && styles.monthPickerItemLabelSelected]}>
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </Pressable>
        </Modal>

        <View style={styles.weekRow}>
          {WEEKDAYS.map((w) => (
            <View key={w} style={[styles.cell, { width: CELL_SIZE }]}>
              <Text style={styles.weekdayLabel}>{w}</Text>
            </View>
          ))}
        </View>
        <View style={styles.grid}>
          {daysInMonth.map((date, i) => {
            if (!date) {
              return <View key={`pad-${i}`} style={[styles.cell, { width: CELL_SIZE, height: CELL_SIZE }]} />;
            }
            const key = toDateKey(date.getTime());
            const dayReadings = byDate.get(key);
            const hasReadings = dayReadings && dayReadings.length > 0;
            return (
              <TouchableOpacity
                key={key}
                style={[styles.cell, { width: CELL_SIZE, height: CELL_SIZE }]}
                onPress={() => hasReadings && setSelectedDate(key)}
                disabled={!hasReadings}
                activeOpacity={0.8}
              >
                <View style={styles.cellInner}>
                  {hasReadings && (
                    <View
                      style={[
                        styles.circle,
                        {
                          width: CIRCLE_SIZE,
                          height: CIRCLE_SIZE,
                          borderRadius: CIRCLE_SIZE / 2,
                          backgroundColor: DATE_CIRCLE_ORANGE,
                        },
                      ]}
                    />
                  )}
                  <Text
                    style={[styles.dayNum, hasReadings && styles.dayNumWithReading]}
                    numberOfLines={1}
                  >
                    {date.getDate()}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: spacing.xl,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  loadingText: {
    fontFamily: typography.uiSansLight,
    fontSize: 14,
    color: colors.text,
    opacity: 0.9,
    marginTop: spacing.md,
  },
  errorText: {
    fontFamily: typography.uiSans,
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.md,
  },
  retryButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.secondary,
    borderRadius: radius.input,
  },
  retryLabel: {
    fontFamily: typography.uiSansSemi,
    fontSize: 16,
    color: colors.text,
  },
  title: {
    fontFamily: typography.uiSansBold,
    fontSize: 38,
    color: colors.text,
    letterSpacing: letterSpacing.serifHeadline,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  subtitle: {
    fontFamily: typography.uiSansLight,
    fontSize: 18,
    color: colors.text,
    opacity: 0.85,
    marginBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  monthYearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  monthYear: {
    fontFamily: typography.uiSansSemi,
    fontSize: 14,
    color: colors.text,
    letterSpacing: letterSpacing.sansSmall,
  },
  monthYearChevron: {
    marginLeft: spacing.xs,
  },
  monthPickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  monthPickerPanel: {
    width: '100%',
    maxWidth: 320,
    maxHeight: '70%',
    backgroundColor: colors.background,
    borderRadius: radius.card,
    padding: spacing.lg,
    ...shadow.medium,
  },
  monthPickerTitle: {
    fontFamily: typography.uiSansBold,
    fontSize: 16,
    color: colors.text,
    letterSpacing: letterSpacing.sansSmall,
    marginBottom: spacing.md,
  },
  monthPickerList: {
    maxHeight: 280,
  },
  monthPickerItem: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.input,
  },
  monthPickerItemSelected: {
    backgroundColor: colors.glassmorphicWhite,
  },
  monthPickerItemLabel: {
    fontFamily: typography.uiSans,
    fontSize: 16,
    color: colors.text,
    letterSpacing: letterSpacing.sansBody,
  },
  monthPickerItemLabelSelected: {
    fontFamily: typography.uiSansSemi,
  },
  calendarScroll: {
    flex: 1,
  },
  calendarWrap: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  weekdayLabel: {
    fontFamily: typography.uiSansLight,
    fontSize: 11,
    color: colors.text,
    opacity: 0.85,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellInner: {
    alignItems: 'center',
    justifyContent: 'center',
    width: CELL_SIZE,
    height: CELL_SIZE,
  },
  dayNum: {
    fontFamily: typography.uiSansLight,
    fontSize: 12,
    color: colors.text,
    opacity: 0.9,
    position: 'absolute',
  },
  dayNumWithReading: {
    color: colors.accent,
    fontFamily: typography.uiSansSemi,
  },
  circle: {},
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: cardGap,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: cardGap,
  },
  card: {
    width: '48%',
    backgroundColor: colors.glassmorphicWhite,
    borderRadius: radius.gradientCard,
    overflow: 'hidden',
    ...shadow.soft,
  },
  thumb: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: colors.polaroidUndeveloped,
  },
  thumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  date: {
    fontFamily: typography.uiSansLight,
    fontSize: 12,
    color: colors.text,
    opacity: 0.9,
    letterSpacing: letterSpacing.sansSmall,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
  },
  auraHint: {
    fontFamily: typography.uiSansLight,
    fontSize: 11,
    color: colors.text,
    opacity: 0.8,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  emptyTitle: {
    fontFamily: typography.uiSansBold,
    fontSize: 22,
    color: colors.text,
    letterSpacing: letterSpacing.serifHeadline,
    marginBottom: spacing.sm,
  },
  emptySub: {
    fontFamily: typography.uiSansLight,
    fontSize: 16,
    color: colors.text,
    opacity: 0.85,
    letterSpacing: letterSpacing.sansBody,
    textAlign: 'center',
    lineHeight: 24,
  },
});
