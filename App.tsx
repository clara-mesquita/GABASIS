import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  Baloo2_700Bold,
  Baloo2_800ExtraBold,
  useFonts as useBalooFonts,
} from '@expo-google-fonts/baloo-2';
import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_700Bold,
  useFonts as useMontserratFonts,
} from '@expo-google-fonts/montserrat';

import { AuthenticatedApp } from '@/screens/AuthenticatedApp';
import { LoginScreen } from '@/screens/LoginScreen';
import { connectFirebaseSession, disconnectFirebaseSession } from '@/services/firebase';
import { validateLocalCredentials } from '@/services/localAuth';
import { colors } from '@/theme/colors';

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [balooLoaded] = useBalooFonts({ Baloo2_700Bold, Baloo2_800ExtraBold });
  const [montserratLoaded] = useMontserratFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_700Bold,
  });

  if (!balooLoaded || !montserratLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const handleLogin = async (username: string, password: string) => {
    if (!validateLocalCredentials(username, password)) {
      return 'invalid' as const;
    }

    try {
      await connectFirebaseSession();
      setAuthenticated(true);
      return 'success' as const;
    } catch {
      return 'firebase-error' as const;
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    void disconnectFirebaseSession();
  };

  return (
    <>
      <StatusBar style="dark" />
      {authenticated ? <AuthenticatedApp onLogout={handleLogout} /> : <LoginScreen onLogin={handleLogin} />}
    </>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
});
