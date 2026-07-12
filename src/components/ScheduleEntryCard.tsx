import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { strings } from '@/i18n/ptBR';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import type { CalendarDate, ScheduleEntry } from '@/types/schedule';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

type ScheduleEntryCardProps = {
  date: CalendarDate;
  entry?: ScheduleEntry;
  disabled?: boolean;
  onSave: (entry: ScheduleEntry) => Promise<void>;
};

export function ScheduleEntryCard({ date, entry, disabled = false, onSave }: ScheduleEntryCardProps) {
  const [volunteerName, setVolunteerName] = useState(entry?.volunteerName ?? '');
  const [note, setNote] = useState(entry?.note ?? '');
  const [saveState, setSaveState] = useState<SaveState>('idle');

  useEffect(() => {
    setVolunteerName(entry?.volunteerName ?? '');
    setNote(entry?.note ?? '');
    setSaveState('idle');
  }, [entry?.note, entry?.volunteerName]);

  const handleSave = async () => {
    setSaveState('saving');
    try {
      await onSave({ dateKey: date.key, volunteerName, note });
      setSaveState('saved');
    } catch {
      setSaveState('error');
    }
  };

  const saveLabel =
    saveState === 'saving'
      ? strings.schedule.saving
      : saveState === 'saved'
        ? strings.schedule.saved
        : saveState === 'error'
          ? strings.schedule.saveError
          : strings.schedule.save;

  return (
    <View style={styles.card}>
      <View style={styles.dateBadge}>
        <Text style={styles.datePrefix}>{strings.schedule.dayPrefix}</Text>
        <Text style={styles.dateNumber}>{date.day}</Text>
      </View>
      <View style={styles.fields}>
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>{strings.schedule.volunteerLabel}</Text>
          <TextInput
            editable={!disabled}
            value={volunteerName}
            onChangeText={(value) => {
              setVolunteerName(value);
              setSaveState('idle');
            }}
            placeholder={strings.schedule.volunteerPlaceholder}
            placeholderTextColor={colors.mutedText}
            style={styles.input}
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>{strings.schedule.noteLabel}</Text>
          <TextInput
            editable={!disabled}
            value={note}
            onChangeText={(value) => {
              setNote(value);
              setSaveState('idle');
            }}
            placeholder={strings.schedule.notePlaceholder}
            placeholderTextColor={colors.mutedText}
            multiline
            style={[styles.input, styles.noteInput]}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={disabled || saveState === 'saving'}
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveButton,
            saveState === 'saved' && styles.savedButton,
            saveState === 'error' && styles.errorButton,
            (disabled || saveState === 'saving') && styles.disabledButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.saveButtonText}>{saveLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
    backgroundColor: colors.white,
  },
  dateBadge: {
    width: 58,
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#f1e8fa',
  },
  datePrefix: {
    color: colors.pinkVibrant,
    fontFamily: typography.bodyBold,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  dateNumber: {
    color: colors.primary,
    fontFamily: typography.subtitle,
    fontSize: 28,
    lineHeight: 32,
  },
  fields: {
    flex: 1,
    gap: 10,
  },
  fieldGroup: {
    gap: 5,
  },
  fieldLabel: {
    color: colors.blueDark,
    fontFamily: typography.bodyBold,
    fontSize: 11,
  },
  input: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: colors.blueDark,
    backgroundColor: colors.background,
    fontFamily: typography.body,
    fontSize: 13,
  },
  noteInput: {
    minHeight: 58,
    textAlignVertical: 'top',
  },
  saveButton: {
    minHeight: 40,
    alignSelf: 'flex-end',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 18,
    backgroundColor: colors.primary,
  },
  savedButton: {
    backgroundColor: colors.success,
  },
  errorButton: {
    backgroundColor: colors.danger,
  },
  disabledButton: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: colors.white,
    fontFamily: typography.bodyBold,
    fontSize: 12,
  },
  pressed: {
    opacity: 0.82,
  },
});
