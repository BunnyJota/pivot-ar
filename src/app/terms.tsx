import { ScrollView, StyleSheet, Text } from 'react-native';

import Screen from '@/components/screen';
import Subnav from '@/components/subnav';
import { color, font, space } from '@/theme/tokens';

export default function TermsScreen() {
  return (
    <Screen>
      <Subnav title="Terms" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Using Pivot</Text>
        <Text style={styles.body}>
          Pivot is an educational AR app for classrooms. You need a Google account when the school
          build is connected to Firebase. On this development build you can continue locally; that
          session stays on this phone and does not sync.
        </Text>
        <Text style={styles.heading}>Camera and classroom space</Text>
        <Text style={styles.body}>
          The camera is used to place 3D objects in the room. Cloud Anchors may send a description
          of surfaces to Google so the class can share one physical position. Details live in the
          Privacy Policy. Do not use Pivot to record or identify students.
        </Text>
        <Text style={styles.heading}>Content</Text>
        <Text style={styles.body}>
          Sample models in the Library are placeholders until real classroom packs are uploaded.
          They are labeled as samples and are not licensed marketplace assets.
        </Text>
        <Text style={styles.heading}>Accounts</Text>
        <Text style={styles.body}>
          Teachers and students each have their own account. Shared classroom sessions belong to a
          later stage. Closing the app does not delete a local session; sign out from Account if
          this phone is shared.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: space.screen,
    paddingBottom: space.xxxl,
    gap: space.lg,
  },
  title: {
    ...font.pageTitle,
    color: color.textBase,
  },
  heading: {
    ...font.cardTitle,
    color: color.textBase,
    marginTop: space.sm,
  },
  body: {
    ...font.body,
    color: color.textBody,
  },
});
