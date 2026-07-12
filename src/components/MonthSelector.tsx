import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { strings } from '@/i18n/ptBR';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import type { MonthOption } from '@/types/schedule';

type MonthSelectorProps = {
  options: MonthOption[];
  selectedKey: string;
  onChange: (month: MonthOption) => void;
};

export function MonthSelector({ options, selectedKey, onChange }: MonthSelectorProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{strings.schedule.monthLabel}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        accessibilityLabel={strings.accessibility.selectMonth}
      >
        {options.map((option) => {
          const selected = option.key === selectedKey;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={option.key}
              onPress={() => onChange(option)}
              style={({ pressed }) => [styles.month, selected && styles.selectedMonth, pressed && styles.pressed]}
            >
              <Text style={[styles.monthText, selected && styles.selectedMonthText]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 9,
  },
  label: {
    color: colors.blueDark,
    fontFamily: typography.bodyBold,
    fontSize: 14,
  },
  scrollContent: {
    gap: 8,
    paddingRight: 8,
  },
  month: {
    minHeight: 42,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.lilacLight,
    borderRadius: 21,
    paddingHorizontal: 17,
    backgroundColor: colors.white,
  },
  selectedMonth: {
    borderColor: colors.pinkVibrant,
    backgroundColor: colors.pinkVibrant,
  },
  monthText: {
    color: colors.primary,
    fontFamily: typography.bodyBold,
    fontSize: 13,
  },
  selectedMonthText: {
    color: colors.white,
  },
  pressed: {
    opacity: 0.82,
  },
});
