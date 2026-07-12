import { Pressable, StyleSheet, Text, View } from 'react-native';

import { strings } from '@/i18n/ptBR';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { BrandLogo } from './BrandLogo';

type AppHeaderProps = {
  onOpenMenu: () => void;
};

export function AppHeader({ onOpenMenu }: AppHeaderProps) {
  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={strings.navigation.openMenu}
        onPress={onOpenMenu}
        style={({ pressed }) => [styles.menuButton, pressed && styles.pressed]}
      >
        <Text style={styles.menuIcon}>☰</Text>
      </Pressable>
      <View style={styles.brand}>
        <BrandLogo width={61} />
        <Text style={styles.title}>{strings.appName}</Text>
      </View>
      <View style={styles.balance} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 18,
    backgroundColor: colors.white,
  },
  menuButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#f1e8fa',
  },
  menuIcon: {
    color: colors.primary,
    fontSize: 24,
    lineHeight: 27,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: colors.primary,
    fontFamily: typography.title,
    fontSize: 24,
  },
  balance: {
    width: 44,
  },
  pressed: {
    opacity: 0.75,
  },
});
