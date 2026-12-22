import { StyleSheet, Text, View } from 'react-native';

import PressableScale from '@/components/pressable-scale';
import Screen from '@/components/screen';
import { useAuth } from '@/lib/auth';
import type { UserRole } from '@/lib/schema';
import { color, font, layout, radius, space } from '@/theme/tokens';

const OPTIONS: { role: UserRole; title: string; body: string }[] = [
  {
    role: 'teacher',
    title: 'I teach',
    body: 'You create rooms, place the object, and drive the lesson.',
  },
  {
    role: 'student',
    title: 'I am in class',
    body: 'You join with the code and see the object in the same place as everyone else.',
  },
];

export default function RoleScreen() {
  const { setRole, session } = useAuth();
  const first = session?.displayName?.split(' ')[0];

  return (
    <Screen contentStyle={styles.body}>
      <View style={styles.header}>
        <Text style={styles.title}>{first ? `Hi, ${first}` : 'Hi'}</Text>
        <Text style={styles.subtitle}>
          How will you use Pivot? This decides what you see in a shared room later.
        </Text>
      </View>

      <View style={styles.options}>
        {OPTIONS.map((option) => (
          <PressableScale
            key={option.role}
            accessibilityRole="button"
            accessibilityLabel={`${option.title}. ${option.body}`}
            onPress={() => setRole(option.role)}
            haptic="medium"
            style={styles.option}>
            <Text style={styles.optionTitle}>{option.title}</Text>
            <Text style={styles.optionBody}>{option.body}</Text>
          </PressableScale>
        ))}
      </View>

      <Text style={styles.footnote}>You can change this later in Account.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: space.screen,
    justifyContent: 'center',
    gap: space.xxl,
  },
  header: {
    gap: space.md,
  },
  title: {
    ...font.pageTitle,
    color: color.textBase,
  },
  subtitle: {
    ...font.body,
    color: color.textBody,
  },
  options: {
    gap: space.md,
  },
  option: {
    minHeight: layout.minTouch * 2,
    borderRadius: radius.card,
    backgroundColor: color.content,
    padding: space.lg,
    gap: space.sm,
    justifyContent: 'center',
  },
  optionTitle: {
    ...font.cardTitle,
    color: color.textBase,
  },
  optionBody: {
    ...font.bodySm,
    color: color.textBody,
  },
  footnote: {
    ...font.meta,
    color: color.textMuted,
    textAlign: 'center',
  },
});
