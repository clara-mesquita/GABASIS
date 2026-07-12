import { Modal, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { strings } from '@/i18n/ptBR';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { BrandLogo } from './BrandLogo';

export type AppScreen = 'home' | 'route-schedule';

type SideMenuProps = {
  visible: boolean;
  currentScreen: AppScreen;
  onClose: () => void;
  onNavigate: (screen: AppScreen) => void;
  onLogout: () => void;
};

const menuItems: ReadonlyArray<{ screen: AppScreen; label: string; icon: string }> = [
  { screen: 'home', label: strings.navigation.home, icon: '⌂' },
  { screen: 'route-schedule', label: strings.navigation.routeSchedule, icon: '🐾' },
];

export function SideMenu({ visible, currentScreen, onClose, onNavigate, onLogout }: SideMenuProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <SafeAreaView style={styles.drawer}>
          <View style={styles.brandBlock}>
            <BrandLogo width={118} />
            <Text style={styles.appName}>{strings.appName}</Text>
          </View>
          <View style={styles.menuItems}>
            {menuItems.map((item) => {
              const selected = item.screen === currentScreen;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={item.screen}
                  onPress={() => onNavigate(item.screen)}
                  style={({ pressed }) => [
                    styles.menuItem,
                    selected && styles.selectedMenuItem,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.menuItemIcon}>{item.icon}</Text>
                  <Text style={[styles.menuItemLabel, selected && styles.selectedMenuItemLabel]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={onLogout}
            style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
          >
            <Text style={styles.logoutLabel}>{strings.navigation.logout}</Text>
          </Pressable>
        </SafeAreaView>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={strings.navigation.closeMenu}
          onPress={onClose}
          style={styles.backdrop}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.overlay,
  },
  drawer: {
    width: 292,
    maxWidth: '82%',
    padding: 20,
    backgroundColor: colors.white,
  },
  backdrop: {
    flex: 1,
  },
  brandBlock: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  appName: {
    marginTop: -6,
    color: colors.primary,
    fontFamily: typography.title,
    fontSize: 28,
  },
  menuItems: {
    flex: 1,
    gap: 8,
    paddingTop: 20,
  },
  menuItem: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 15,
    paddingHorizontal: 15,
  },
  selectedMenuItem: {
    backgroundColor: '#f1e8fa',
  },
  menuItemIcon: {
    width: 24,
    color: colors.pinkVibrant,
    fontSize: 20,
    textAlign: 'center',
  },
  menuItemLabel: {
    color: colors.blueDark,
    fontFamily: typography.bodyBold,
    fontSize: 15,
  },
  selectedMenuItemLabel: {
    color: colors.primary,
  },
  logoutButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.pinkVibrant,
    borderRadius: 14,
  },
  logoutLabel: {
    color: colors.pinkVibrant,
    fontFamily: typography.bodyBold,
    fontSize: 14,
  },
  pressed: {
    opacity: 0.72,
  },
});
