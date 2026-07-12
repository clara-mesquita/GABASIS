import { useState } from 'react';
import { SafeAreaView, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { SideMenu, type AppScreen } from '@/components/SideMenu';
import { colors } from '@/theme/colors';

import { HomeScreen } from './HomeScreen';
import { RouteScheduleScreen } from './RouteScheduleScreen';

type AuthenticatedAppProps = {
  onLogout: () => void;
};

export function AuthenticatedApp({ onLogout }: AuthenticatedAppProps) {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('home');
  const [menuVisible, setMenuVisible] = useState(false);

  const navigate = (screen: AppScreen) => {
    setCurrentScreen(screen);
    setMenuVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader onOpenMenu={() => setMenuVisible(true)} />
      <View style={styles.content}>
        {currentScreen === 'home' ? (
          <HomeScreen onOpenSchedule={() => navigate('route-schedule')} />
        ) : (
          <RouteScheduleScreen />
        )}
      </View>
      <SideMenu
        visible={menuVisible}
        currentScreen={currentScreen}
        onClose={() => setMenuVisible(false)}
        onNavigate={navigate}
        onLogout={onLogout}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    flex: 1,
  },
});
