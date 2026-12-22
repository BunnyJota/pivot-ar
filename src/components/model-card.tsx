import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import PressableScale from '@/components/pressable-scale';
import { color, font, radius, space } from '@/theme/tokens';

type Props = {
  title: string;
  author: string;
  thumbnail: number | { uri: string } | null;
  onPress: () => void;
};

export default function ModelCard({ title, author, thumbnail, onPress }: Props) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${author}`}
      onPress={onPress}
      containerStyle={styles.container}
      style={styles.card}>
      <View style={styles.media}>
        {thumbnail ? (
          <Image source={thumbnail} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <View style={styles.placeholder} />
        )}
      </View>
      <View style={styles.meta}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          {author}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: color.content,
  },
  media: {
    aspectRatio: 1,
    backgroundColor: color.subContent,
  },
  placeholder: {
    flex: 1,
    backgroundColor: color.subContent,
  },
  meta: {
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    gap: space.xs,
    minHeight: 64,
  },
  title: {
    ...font.cardTitle,
    color: color.white,
  },
  author: {
    ...font.meta,
    color: color.textBody,
  },
});
