import { router } from 'expo-router';
import { BarChart3, BookOpen, Compass, GraduationCap, MapPin, Pencil, RotateCcw, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { InlineMessage, SectionTitle } from '@/components/Feedback';
import { QuickLink } from '@/components/QuickLink';
import { Screen } from '@/components/Screen';
import { isLearner, roleLabel } from '@/features/profile/rules';
import { useAppStore } from '@/features/store/AppStore';
import { colors, layout, radii, spacing, type } from '@/theme';

export default function ProfileTab() {
  const { snapshot, resetDemo } = useAppStore();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const p = snapshot.profile;
  if (!p) return null;

  const reset = async () => {
    setBusy(true);
    setError(null);
    try {
      await resetDemo();
      setConfirm(false);
      router.replace('/welcome');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed.');
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen testID="screen-profile" maxWidth={layout.maxForm + 240} header={<AppHeader title="Profile" subtitle="Your TutorNest account" back={false} />}>
      <Card style={styles.card}>
        <Avatar uri={p.photoUri} portrait={p.role === 'parent' ? 'parent-anitha' : p.role === 'student' ? 'student-kavin' : undefined} name={p.name} size={88} />
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Text style={type.title} testID="profile-name">{p.name}</Text>
          <View style={styles.role}><Text style={[type.tiny, { color: colors.white }]}>{roleLabel(p.role).toUpperCase()}</Text></View>
          <View style={styles.line}><GraduationCap size={16} color={colors.textMuted} /><Text style={type.body}>{isLearner(p.role) ? `Class: ${p.classOrQualification}` : p.classOrQualification}</Text></View>
          <View style={styles.line}><BookOpen size={16} color={colors.textMuted} /><Text style={type.body}>{p.subjects.join(', ')}</Text></View>
          <View style={styles.line}><MapPin size={16} color={colors.textMuted} /><Text style={type.body}>{p.location}</Text></View>
        </View>
      </Card>
      <Button label="Edit Profile" icon={Pencil} variant="secondary" onPress={() => router.push({ pathname: '/create-profile', params: { mode: 'edit' } })} testID="edit-profile" />

      <SectionTitle title="More" />
      <View style={styles.grid}>
        {isLearner(p.role) ? <QuickLink icon={BarChart3} label="Learning Progress" caption="Scores & mastery" onPress={() => router.push('/progress')} /> : null}
        <QuickLink icon={Compass} label="Explore More" caption="Subjects & tutors" onPress={() => router.push('/explore')} />
      </View>

      <SectionTitle title="Demo controls" />
      <Card style={{ gap: spacing.md }}>
        <View style={styles.line}><ShieldCheck size={18} color={colors.success} /><Text style={[type.body, { flex: 1 }]}>All data is fictional and stored only on this device. No accounts, payments or servers.</Text></View>
        <Button label="Reset Demo Data" icon={RotateCcw} variant="danger" onPress={() => setConfirm(true)} testID="reset-demo" />
      </Card>
      {error ? <InlineMessage text={error} /> : null}

      <ConfirmDialog
        visible={confirm}
        title="Reset demo data?"
        message="This clears your profile, bookings, reviews and chat changes and restores the original demo so you can replay the presentation."
        confirmLabel="Reset"
        cancelLabel="Cancel"
        destructive
        busy={busy}
        onConfirm={reset}
        onCancel={() => setConfirm(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: spacing.lg, alignItems: 'center', flexWrap: 'wrap' },
  role: { alignSelf: 'flex-start', backgroundColor: colors.primary, borderRadius: radii.pill, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
