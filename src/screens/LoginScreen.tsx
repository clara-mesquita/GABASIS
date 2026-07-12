import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { BrandLogo } from '@/components/BrandLogo';
import { PrimaryButton } from '@/components/PrimaryButton';
import { strings } from '@/i18n/ptBR';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

type LoginScreenProps = {
  onLogin: (username: string, password: string) => Promise<'success' | 'invalid' | 'firebase-error'>;
};

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setSubmitting(true);
    setErrorMessage('');
    const result = await onLogin(username, password);
    setSubmitting(false);

    if (result === 'invalid') {
      setErrorMessage(strings.login.invalidCredentials);
    } else if (result === 'firebase-error') {
      setErrorMessage(strings.login.firebaseSessionError);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={20}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.decorativeCircleLarge} />
          <View style={styles.decorativeCircleSmall} />
          <View style={styles.card}>
            <BrandLogo width={184} style={styles.logo} />
            <Text style={styles.appName}>{strings.appName}</Text>
            <Text style={styles.welcome}>{strings.login.welcome}</Text>
            <Text style={styles.description}>{strings.login.description}</Text>

            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>{strings.login.usernameLabel}</Text>
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={username}
                  onChangeText={setUsername}
                  placeholder={strings.login.usernamePlaceholder}
                  placeholderTextColor={colors.mutedText}
                  returnKeyType="next"
                  style={styles.input}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>{strings.login.passwordLabel}</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={password}
                    onChangeText={setPassword}
                    onSubmitEditing={handleLogin}
                    placeholder={strings.login.passwordPlaceholder}
                    placeholderTextColor={colors.mutedText}
                    returnKeyType="done"
                    secureTextEntry={!passwordVisible}
                    style={styles.passwordInput}
                  />
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setPasswordVisible((currentValue) => !currentValue)}
                    style={({ pressed }) => [styles.visibilityButton, pressed && styles.pressed]}
                  >
                    <Text style={styles.visibilityIcon}>{passwordVisible ? '●' : '◉'}</Text>
                  </Pressable>
                </View>
              </View>

              {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

              <PrimaryButton
                label={submitting ? strings.login.submitting : strings.login.submit}
                loading={submitting}
                onPress={handleLogin}
                style={styles.submitButton}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 24,
  },
  decorativeCircleLarge: {
    position: 'absolute',
    top: -120,
    right: -130,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: '#eee6f8',
  },
  decorativeCircleSmall: {
    position: 'absolute',
    bottom: -60,
    left: -40,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: '#fce1f1',
  },
  card: {
    width: '100%',
    maxWidth: 460,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 30,
    paddingHorizontal: 28,
    paddingVertical: 32,
    backgroundColor: colors.white,
    boxShadow: '0 12px 30px rgba(85, 0, 160, 0.10)',
    elevation: 5,
  },
  logo: {
    marginBottom: -12,
  },
  appName: {
    color: colors.primary,
    fontFamily: typography.title,
    fontSize: 42,
    letterSpacing: 1,
  },
  welcome: {
    marginTop: 8,
    color: colors.pinkVibrant,
    fontFamily: typography.subtitle,
    fontSize: 23,
  },
  description: {
    maxWidth: 340,
    marginTop: 4,
    color: colors.mutedText,
    fontFamily: typography.body,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  form: {
    width: '100%',
    gap: 16,
    marginTop: 26,
  },
  fieldGroup: {
    gap: 7,
  },
  label: {
    color: colors.blueDark,
    fontFamily: typography.bodyBold,
    fontSize: 13,
  },
  input: {
    minHeight: 50,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 15,
    paddingHorizontal: 15,
    color: colors.blueDark,
    backgroundColor: colors.background,
    fontFamily: typography.body,
    fontSize: 15,
  },
  passwordContainer: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: colors.background,
  },
  passwordInput: {
    flex: 1,
    minHeight: 48,
    paddingLeft: 15,
    color: colors.blueDark,
    fontFamily: typography.body,
    fontSize: 15,
  },
  visibilityButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visibilityIcon: {
    color: colors.primary,
    fontSize: 16,
  },
  error: {
    color: colors.danger,
    fontFamily: typography.bodyMedium,
    fontSize: 13,
  },
  submitButton: {
    marginTop: 3,
  },
  pressed: {
    opacity: 0.65,
  },
});
