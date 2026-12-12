import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Chip } from '@/components/Chip';
import { Screen } from '@/components/Screen';
import { SegmentedTabs } from '@/components/SegmentedTabs';
import { TutorCard } from '@/components/TutorCard';
import { useResponsive } from '@/components/useResponsive';
import { SUBJECT_META as META, subjectLabel } from '@/features/learn/subjects';
import { classBandForGrade, GRADES, GROUPS, parseGrade, practiceTopic, SCHOOL_GROUPS, subjectsForGrade, TEXTBOOKS, type Grade, type Group } from '@/features/learn/tamil-nadu';
import { useSnapshot } from '@/features/store/AppStore';
import { SourceLink } from '@/features/tutor/SourceLink';
import { colors, radii, shadow, spacing, type } from '@/theme';
import { PressableScale, Reveal } from '@/components/motion';


type Tab = 'subjects' | 'tutors';

export default function Explore() {
  const s = useSnapshot();
  const { columns, isTablet } = useResponsive();
  const [tab, setTab] = useState<Tab>('subjects');
  const [grade, setGrade] = useState<Grade>(() => parseGrade(s.profile?.classOrQualification) ?? 8);
  const [group, setGroup] = useState<Group>('computing');
  const subjectCols = columns === 3 ? 3 : isTablet ? 3 : 2;

  return (
    <Screen testID="screen-explore" header={<AppHeader title="Explore More" subtitle="Tamil Nadu State Board" />}>
      <SegmentedTabs<Tab> tabs={[{ value: 'subjects', label: 'Subjects' }, { value: 'tutors', label: 'Tutors' }]} value={tab} onChange={setTab} testIDPrefix="explore-tab" />
      {tab === 'subjects' ? (
        <>
          <View style={styles.selection}>
            <Text style={type.label}>Class {grade}</Text>
            <View style={styles.wrap}>
              {GRADES.map((value) => <Chip key={value} label={`Class ${value}`} selected={value === grade} onPress={() => setGrade(value)} testID={`curriculum-class-${value}`} />)}
            </View>
            {grade >= 11 ? (
              <>
                <Text style={type.label}>Choose a subject group</Text>
                <View style={styles.wrap}>
                  {(Object.keys(GROUPS) as Group[]).map((value) =>
                    <Chip key={value} label={GROUPS[value].label} selected={value === group} onPress={() => setGroup(value)} testID={`curriculum-group-${value}`} />
                  )}
                </View>
                <SourceLink label="Tamil Nadu DGE · Higher secondary groups" url={SCHOOL_GROUPS} />
              </>
            ) : null}
          </View>
          <View style={styles.grid}>
          {subjectsForGrade(grade, group).map((sub, i) => {
            const { icon: Icon, tint, blurb } = META[sub];
            const count = s.tutors.filter((t) => t.subjects.includes(sub) && t.classes.includes(classBandForGrade(grade))).length;
            return (
              <Reveal key={sub} index={i} style={{ flexBasis: `${100 / subjectCols}%`, padding: spacing.xs }}>
                <PressableScale
                  scaleTo={0.96}
                  onPress={() => router.push({ pathname: '/learn/[subject]', params: { subject: sub, grade: String(grade) } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${subjectLabel(sub)}, Class ${grade}`}
                  testID={`explore-subject-${sub.replaceAll(' ', '-')}`}
                  style={styles.subject}
                >
                  <View style={[styles.icon, { backgroundColor: `${tint}18` }]}><Icon size={30} color={tint} /></View>
                  <Text style={[type.subheading, { textAlign: 'center' }]}>{subjectLabel(sub)}</Text>
                  <Text style={[type.caption, { textAlign: 'center' }]}>{practiceTopic(grade, sub)?.[0] ?? blurb}</Text>
                  <Text style={[type.tiny, { color: tint }]}>{count ? `${count} ${count === 1 ? 'tutor' : 'tutors'}` : 'Self-study'}</Text>
                </PressableScale>
              </Reveal>
            );
          })}
          </View>
          <SourceLink label="Tamil Nadu School Education · Textbooks" url={TEXTBOOKS} />
        </>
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
  selection: { gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -spacing.xs },
  subject: { minHeight: 170, alignItems: 'center', justifyContent: 'center', gap: spacing.xs, padding: spacing.md, borderRadius: radii.xl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, ...shadow.card },
  icon: { width: 60, height: 60, borderRadius: radii.lg, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
});
