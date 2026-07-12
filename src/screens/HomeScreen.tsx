import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandLogo } from '@/components/BrandLogo';
import { PrimaryButton } from '@/components/PrimaryButton';
import { strings } from '@/i18n/ptBR';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

type HomeScreenProps = {
  onOpenSchedule: () => void;
};

export function HomeScreen({ onOpenSchedule }: HomeScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <View style={styles.content}>
          <Text style={styles.greeting}>{strings.home.greeting}</Text>
          <Text style={styles.title}>{strings.home.title}</Text>
          <Text style={styles.description}>{strings.home.description}</Text>
          <PrimaryButton label={strings.home.action} onPress={onOpenSchedule} style={styles.button} />
        </View>
        <View style={styles.logoPanel}>
          <View style={styles.pawOne}><Text style={styles.paw}>🐾</Text></View>
          <BrandLogo width={230} />
          <View style={styles.pawTwo}><Text style={styles.paw}>🐾</Text></View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  hero: {
    width: '100%',
    maxWidth: 1040,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 36,
    borderRadius: 30,
    padding: 34,
    backgroundColor: colors.white,
  },
  content: {
    flex: 1,
    minWidth: 280,
    maxWidth: 530,
  },
  greeting: {
    color: colors.pinkVibrant,
    fontFamily: typography.subtitle,
    fontSize: 21,
  },
  title: {
    marginTop: 6,
    color: colors.primary,
    fontFamily: typography.title,
    fontSize: 38,
    lineHeight: 43,
  },
  description: {
    marginTop: 12,
    color: colors.mutedText,
    fontFamily: typography.body,
    fontSize: 16,
    lineHeight: 25,
  },
  button: {
    alignSelf: 'flex-start',
    marginTop: 24,
  },
  logoPanel: {
    width: 310,
    height: 310,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 155,
    backgroundColor: '#f4edf9',
  },
  pawOne: {
    position: 'absolute',
    top: 30,
    right: 32,
    transform: [{ rotate: '18deg' }],
  },
  pawTwo: {
    position: 'absolute',
    bottom: 27,
    left: 40,
    transform: [{ rotate: '-18deg' }],
  },
  paw: {
    fontSize: 26,
  },
});
