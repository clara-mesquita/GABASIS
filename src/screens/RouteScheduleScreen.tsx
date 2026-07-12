import { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { MonthSelector } from '@/components/MonthSelector';
import { ScheduleEntryCard } from '@/components/ScheduleEntryCard';
import { SegmentedControl } from '@/components/SegmentedControl';
import { useSchedule } from '@/hooks/useSchedule';
import { strings } from '@/i18n/ptBR';
import { isFirebaseConfigured } from '@/services/firebase';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import type { AnimalType, MonthOption, RouteType } from '@/types/schedule';
import { getDatesByWeekday, getMonthOptions } from '@/utils/calendar';

const routeOptions = [
  { value: 'external', label: strings.schedule.externalRoute },
  { value: 'internal', label: strings.schedule.internalRoute },
] as const;

const animalOptions = [
  { value: 'dogs', label: strings.schedule.dogs },
  { value: 'cats', label: strings.schedule.cats },
] as const;

export function RouteScheduleScreen() {
  const { width } = useWindowDimensions();
  const monthOptions = useMemo(() => getMonthOptions(), []);
  const initialMonth = monthOptions[monthOptions.length - 1] as MonthOption;
  const [selectedMonth, setSelectedMonth] = useState<MonthOption>(initialMonth);
  const [routeType, setRouteType] = useState<RouteType>('external');
  const [animalType, setAnimalType] = useState<AnimalType>('dogs');
  const datesByWeekday = useMemo(() => getDatesByWeekday(selectedMonth), [selectedMonth]);
  const { entries, loadState, saveEntry } = useSchedule(selectedMonth.key, routeType, animalType);
  const useTwoColumns = width >= 900;

  const statusText = isFirebaseConfigured
    ? strings.schedule.connectionReady
    : strings.schedule.connectionMissing;

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <View style={styles.titleBlock}>
            <Text style={styles.title}>{strings.schedule.title}</Text>
            <Text style={styles.description}>{strings.schedule.description}</Text>
          </View>
          <View style={[styles.connectionBadge, !isFirebaseConfigured && styles.connectionBadgeMissing]}>
            <View style={[styles.connectionDot, !isFirebaseConfigured && styles.connectionDotMissing]} />
            <Text style={[styles.connectionText, !isFirebaseConfigured && styles.connectionTextMissing]}>
              {statusText}
            </Text>
          </View>
        </View>

        <View style={styles.filtersCard}>
          <View style={[styles.filterRow, useTwoColumns && styles.filterRowWide]}>
            <View style={styles.filterColumn}>
              <SegmentedControl
                label={strings.schedule.routeLabel}
                options={routeOptions}
                value={routeType}
                onChange={setRouteType}
              />
            </View>
            <View style={styles.filterColumn}>
              <SegmentedControl
                label={strings.schedule.animalLabel}
                options={animalOptions}
                value={animalType}
                onChange={setAnimalType}
              />
            </View>
          </View>
          <MonthSelector options={monthOptions} selectedKey={selectedMonth.key} onChange={setSelectedMonth} />
        </View>

        {loadState === 'loading' ? (
          <View style={styles.messageBox}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.messageText}>{strings.schedule.loading}</Text>
          </View>
        ) : null}

        {loadState === 'error' ? (
          <View style={[styles.messageBox, styles.errorBox]}>
            <Text style={styles.errorText}>{strings.schedule.loadError}</Text>
          </View>
        ) : null}

        {loadState === 'not-configured' ? (
          <View style={[styles.messageBox, styles.warningBox]}>
            <Text style={styles.warningText}>{strings.schedule.firebaseNotConfigured}</Text>
          </View>
        ) : null}

        <View style={styles.weekdayGroups}>
          {strings.weekdays.orderedIndexes.map((weekdayIndex) => {
            const dates = datesByWeekday[weekdayIndex] ?? [];
            return (
              <View key={weekdayIndex} style={styles.weekdaySection}>
                <View style={styles.weekdayHeading}>
                  <Text style={styles.weekdayTitle}>{strings.weekdays.short[weekdayIndex]}</Text>
                  <View style={styles.headingLine} />
                </View>
                <View style={[styles.entriesGrid, useTwoColumns && styles.entriesGridWide]}>
                  {dates.map((date) => (
                    <View key={date.key} style={useTwoColumns ? styles.entryWide : styles.entryFull}>
                      <ScheduleEntryCard
                        date={date}
                        entry={entries[date.key]}
                        disabled={!isFirebaseConfigured || loadState === 'loading'}
                        onSave={saveEntry}
                      />
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    alignItems: 'center',
    padding: 20,
    paddingBottom: 50,
    backgroundColor: colors.background,
  },
  content: {
    width: '100%',
    maxWidth: 1120,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 14,
    marginBottom: 20,
  },
  titleBlock: {
    flex: 1,
    minWidth: 260,
  },
  title: {
    color: colors.primary,
    fontFamily: typography.title,
    fontSize: 34,
  },
  description: {
    maxWidth: 690,
    marginTop: 3,
    color: colors.mutedText,
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 21,
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 18,
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: '#e7f5ee',
  },
  connectionBadgeMissing: {
    backgroundColor: '#fff4d8',
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  connectionDotMissing: {
    backgroundColor: colors.yellowHighlight,
  },
  connectionText: {
    color: colors.success,
    fontFamily: typography.bodyBold,
    fontSize: 11,
  },
  connectionTextMissing: {
    color: '#775f00',
  },
  filtersCard: {
    gap: 18,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 18,
    backgroundColor: colors.white,
  },
  filterRow: {
    gap: 16,
  },
  filterRowWide: {
    flexDirection: 'row',
  },
  filterColumn: {
    flex: 1,
  },
  messageBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 58,
    borderRadius: 16,
    marginTop: 18,
    padding: 14,
    backgroundColor: '#f1e8fa',
  },
  messageText: {
    color: colors.primary,
    fontFamily: typography.bodyMedium,
    fontSize: 13,
  },
  errorBox: {
    backgroundColor: '#fde9ef',
  },
  errorText: {
    color: colors.danger,
    fontFamily: typography.bodyMedium,
    fontSize: 13,
  },
  warningBox: {
    backgroundColor: '#fff4d8',
  },
  warningText: {
    color: '#775f00',
    fontFamily: typography.bodyMedium,
    fontSize: 13,
  },
  weekdayGroups: {
    gap: 26,
    marginTop: 28,
  },
  weekdaySection: {
    gap: 12,
  },
  weekdayHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  weekdayTitle: {
    color: colors.pinkVibrant,
    fontFamily: typography.subtitle,
    fontSize: 22,
  },
  headingLine: {
    flex: 1,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#f4c9e4',
  },
  entriesGrid: {
    gap: 12,
  },
  entriesGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  entryFull: {
    width: '100%',
  },
  entryWide: {
    width: '49%',
    flexGrow: 1,
  },
});
