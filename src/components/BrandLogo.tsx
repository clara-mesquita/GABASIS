import { View, type StyleProp, type ViewStyle } from 'react-native';

import GabaLogo from '../../assets/GABA_logo.svg';

type BrandLogoProps = {
  width?: number;
  style?: StyleProp<ViewStyle>;
};

export function BrandLogo({ width = 144, style }: BrandLogoProps) {
  return (
    <View style={[{ width, aspectRatio: 1448 / 1086 }, style]}>
      <GabaLogo width="100%" height="100%" accessibilityRole="image" />
    </View>
  );
}
