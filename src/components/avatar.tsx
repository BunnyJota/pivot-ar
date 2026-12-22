import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { color, fontFamily } from '@/theme/tokens';

type Props = {
  photoURL?: string | null;
  name?: string | null;
  size?: number;
};

export default function Avatar({ photoURL, name, size = 40 }: Props) {
  const initial = (name ?? '?').trim().charAt(0).toUpperCase() || '?';

  if (photoURL) {
    return (
      <Image
        source={{ uri: photoURL }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
        contentFit="cover"
        accessibilityIgnoresInvertColors
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius: size / 2 },
      ]}>
      <Text
        style={{
          fontFamily: fontFamily.semibold,
          fontSize: Math.round(size * 0.42),
          color: color.textBase,
          lineHeight: Math.round(size * 0.5),
        }}>
        {initial}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: color.subContent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
