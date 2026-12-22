import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import ActionButton from '@/components/action-button';
import Avatar from '@/components/avatar';
import { canManageCatalog, useAuth } from '@/lib/auth';
import { color, font, layout, radius, space } from '@/theme/tokens';

export default function AccountPanel() {
  const router = useRouter();
  const { session, setRole, signOut } = useAuth();
  const isTeacher = session?.role === 'teacher';

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.identity}>
        <Avatar photoURL={session?.photoURL} name={session?.displayName} size={72} />
        <View style={styles.identityText}>
          <Text style={styles.name}>{session?.displayName ?? 'No session'}</Text>
          <Text style={styles.email}>{session?.email ?? 'No email linked'}</Text>
        </View>
      </View>

      {session?.isLocal ? (
        <Text style={styles.notice}>
          Local session on this device. Google photo and sync need Firebase
          (google-services.json).
        </Text>
      ) : null}

      <View style={styles.list}>
        <Row
          label="Role"
          value={isTeacher ? 'I teach' : 'I am in class'}
          action={isTeacher ? 'Switch to student' : 'Switch to teacher'}
          onPress={() => setRole(isTeacher ? 'student' : 'teacher')}
        />
        {canManageCatalog(session) ? (
          <Row
            label="Catalog"
            value="Upload 3D models"
            action="Open panel"
            onPress={() => router.push('/admin')}
          />
        ) : null}
        <Row
          label="Terms"
          value="How you may use Pivot"
          action="View"
          onPress={() => router.push('/terms')}
        />
        <Row
          label="Privacy"
          value="Camera data and ARCore"
          action="View"
          onPress={() => router.push('/privacy')}
        />
      </View>

      <ActionButton label="Sign out" onPress={signOut} variant="secondary" />
    </ScrollView>
  );
}

function Row({
  label,
  value,
  action,
  onPress,
}: {
  label: string;
  value: string;
  action: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${value}. ${action}`}
      onPress={onPress}
      style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
      <Text style={styles.rowAction}>{action}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: space.screen,
    paddingBottom: space.xxl,
    gap: space.xl,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: 88,
  },
  identityText: {
    flex: 1,
    gap: space.xs,
  },
  name: {
    ...font.pageTitle,
    color: color.textBase,
  },
  email: {
    ...font.bodySm,
    color: color.textBody,
  },
  notice: {
    ...font.bodySm,
    color: color.textBody,
    backgroundColor: color.content,
    borderRadius: radius.card,
    padding: space.lg,
  },
  list: {
    backgroundColor: color.content,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  row: {
    minHeight: layout.minTouch + space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: color.background,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    ...font.meta,
    color: color.textBody,
  },
  rowValue: {
    ...font.bodySm,
    color: color.textBase,
  },
  rowAction: {
    ...font.meta,
    color: color.primary,
  },
});
