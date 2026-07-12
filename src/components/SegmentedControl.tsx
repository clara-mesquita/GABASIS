import { Pressable, StyleSheet, Text, View } from 'react-native';

import { strings } from '@/i18n/ptBR';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

type Option<T extends string> = {
  value: T;
  label: string;
};

type SegmentedControlProps<T extends string> = {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ label, options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.options}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${option.label}, ${selected ? strings.accessibility.selected : ''}`}
              key={option.value}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => [
                styles.option,
                selected && styles.selectedOption,
                pressed && styles.pressedOption,
              ]}
            >
              <Text style={[styles.optionText, selected && styles.selectedOptionText]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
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
  options: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.lilacLight,
    borderRadius: 14,
    paddingHorizontal: 10,
    backgroundColor: colors.white,
  },
  selectedOption: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  pressedOption: {
    opacity: 0.82,
  },
  optionText: {
    color: colors.primary,
    fontFamily: typography.bodyBold,
    fontSize: 13,
    textAlign: 'center',
  },
  selectedOptionText: {
    color: colors.white,
  },
});
