import { router } from 'expo-router';
import { Atom, BookA, Calculator, Globe2, Languages, Laptop, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Screen } from '@/components/Screen';
import { SegmentedTabs } from '@/components/SegmentedTabs';
import { TutorCard } from '@/components/TutorCard';
import { useResponsive } from '@/components/useResponsive';
import { SUBJECTS } from '@/data/seed';
import { useSnapshot } from '@/features/store/AppStore';
import { colors, radii, shadow, spacing, type } from '@/theme';

const META: Record<(typeof SUBJECTS)[number], { icon: LucideIcon; tint: string; blurb: string }> = {
  Mathematics: { icon: Calculator, tint: '#6D28D9', blurb: 'Numbers, algebra & geometry' },
  Science: { icon: Atom, tint: '#0F766E', blurb: 'Physics, chemistry & biology' },
  English: { icon: BookA, tint: '#BE185D', blurb: 'Reading, grammar & writing' },
  Tamil: { icon: Languages, tint: '#B45309', blurb: 'Ilakkanam & literature' },
  'Social Studies': { icon: Globe2, tint: '#1D4ED8', blurb: 'History, civics & geography' },
  'Computer Science': { icon: Laptop, tint: '#4C1D95', blurb: 'Coding & digital skills' },
};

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
          {SUBJECTS.map((sub) => {
            const { icon: Icon, tint, blurb } = META[sub];
            const count = s.tutors.filter((t) => t.subjects.includes(sub)).length;
            return (
              <View key={sub} style={{ flexBasis: `${100 / subjectCols}%`, padding: spacing.xs }}>
                <Pressable
                  onPress={() => router.push({ pathname: '/tutors', params: { subject: sub } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${sub}, ${count} tutors`}
                  testID={`explore-subject-${sub.replace(' ', '-')}`}
                  style={({ pressed }) => [styles.subject, pressed && { opacity: 0.85 }]}
                >
                  <View style={[styles.icon, { backgroundColor: `${tint}18` }]}><Icon size={30} color={tint} /></View>
                  <Text style={[type.subheading, { textAlign: 'center' }]}>{sub}</Text>
                  <Text style={[type.caption, { textAlign: 'center' }]}>{blurb}</Text>
                  <Text style={[type.tiny, { color: tint }]}>{count} TUTORS</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={styles.grid}>
          {s.tutors.map((t) => (
            <View key={t.id} style={{ flexBasis: `${100 / columns}%`, padding: spacing.xs }}>
              <TutorCard tutor={t} onPress={() => router.push(`/tutors/${t.id}`)} />
            </View>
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
