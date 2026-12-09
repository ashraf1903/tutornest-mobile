import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Screen } from '@/components/Screen';
import { SegmentedTabs } from '@/components/SegmentedTabs';
import { TutorCard } from '@/components/TutorCard';
import { useResponsive } from '@/components/useResponsive';
import { SUBJECTS } from '@/data/seed';
import { SUBJECT_META as META } from '@/features/learn/subjects';
import { useSnapshot } from '@/features/store/AppStore';
import { colors, radii, shadow, spacing, type } from '@/theme';
import { PressableScale, Reveal } from '@/components/motion';


type Tab = 'subjects' | 'tutors';

export default function Explore() {
  const s = useSnapshot();
  const { columns, isTablet } = useResponsive();
  const [tab, setTab] = useState<Tab>('subjects');
  const subjectCols = columns === 3 ? 3 : isTablet ? 3 : 2;

  return (
    <Screen testID="screen-explore" header={<AppHeader title="Explore More" subtitle="Keep learning with new subjects and tutors" />}>
      <SegmentedTabs<Tab> tabs={[{ value: 'subjects', label: 'Subjects' }, { value: 'tutors', label: 'Tutors' }]} value={tab} onChange={setTab} testIDPrefix="explore-tab" />
      {tab === 'subjects' ? (
        <View style={styles.grid}>
          {SUBJECTS.map((sub, i) => {
            const { icon: Icon, tint, blurb } = META[sub];
            const count = s.tutors.filter((t) => t.subjects.includes(sub)).length;
            return (
              <Reveal key={sub} index={i} style={{ flexBasis: `${100 / subjectCols}%`, padding: spacing.xs }}>
                <PressableScale
                  scaleTo={0.96}
                  onPress={() => router.push({ pathname: '/learn/[subject]', params: { subject: sub } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${sub}: learn from Wikipedia, ${count} tutors`}
                  testID={`explore-subject-${sub.replace(' ', '-')}`}
                  style={styles.subject}
                >
                  <View style={[styles.icon, { backgroundColor: `${tint}18` }]}><Icon size={30} color={tint} /></View>
                  <Text style={[type.subheading, { textAlign: 'center' }]}>{sub}</Text>
                  <Text style={[type.caption, { textAlign: 'center' }]}>{blurb}</Text>
                  <Text style={[type.tiny, { color: tint }]}>{count} TUTORS</Text>
                </PressableScale>
              </Reveal>
            );
          })}
        </View>
      ) : (
        <View style={styles.grid}>
          {s.tutors.map((t, i) => (
            <Reveal key={t.id} index={i} style={{ flexBasis: `${100 / columns}%`, padding: spacing.xs }}>
              <TutorCard tutor={t} onPress={() => router.push(`/tutors/${t.id}`)} />
            </Reveal>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -spacing.xs },
  subject: { minHeight: 170, alignItems: 'center', justifyContent: 'center', gap: spacing.xs, padding: spacing.md, borderRadius: radii.xl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, ...shadow.card },
  icon: { width: 60, height: 60, borderRadius: radii.lg, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
});
