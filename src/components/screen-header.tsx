import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import Avatar from '@/components/avatar';
import PressableScale from '@/components/pressable-scale';
import { useAuth } from '@/lib/auth';
import { color, font, layout, space } from '@/theme/tokens';

type Props = {
  title: string;
};

/** Titulo a la izquierda, cuenta arriba a la derecha. El perfil no va en la barra. */
export default function ScreenHeader({ title }: Props) {
  const router = useRouter();
  const { session } = useAuth();

  return (
    <View style={styles.titleRow}>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Cuenta"
        onPress={() => router.push('/account')}
        style={styles.account}>
        <Avatar photoURL={session?.photoURL} name={session?.displayName} size={40} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: layout.minTouch,
  },
  title: {
    ...font.pageTitle,
    color: color.white,
    flex: 1,
    paddingRight: space.md,
  },
  account: {
    width: layout.minTouch,
    height: layout.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
