import { router, useLocalSearchParams } from 'expo-router';
import { Search, SearchX, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { TutorCard } from '@/components/TutorCard';
import { useResponsive } from '@/components/useResponsive';
import { CLASS_BANDS, SUBJECTS } from '@/data/seed';
import type { ClassBand, Mode } from '@/data/types';
import { classBandForGrade, parseGrade } from '@/features/learn/tamil-nadu';
import { useSnapshot } from '@/features/store/AppStore';
import { DEFAULT_FILTERS, filterTutors, hasActiveFilters, type TutorFilters } from '@/features/tutors/filter';
import { colors, spacing, type } from '@/theme';
import { Reveal } from '@/components/motion';

export default function FindTutor() {
  const { subject, grade: requestedGrade } = useLocalSearchParams<{ subject?: string; grade?: string }>();
  const s = useSnapshot();
  const { columns } = useResponsive();
  const grade = parseGrade(requestedGrade);
  const classBand = grade ? classBandForGrade(grade) : 'all';
  const [filters, setFilters] = useState<TutorFilters>({ ...DEFAULT_FILTERS, query: subject ?? '', classBand });

  const [applied, setApplied] = useState({ subject, grade });
  if (subject !== applied.subject || grade !== applied.grade) {
    setApplied({ subject, grade });
    if (subject) setFilters((f) => ({ ...f, query: subject, classBand }));
  }

  const results = useMemo(() => filterTutors(s.tutors, filters), [s.tutors, filters]);
  const active = hasActiveFilters(filters);
  const reset = () => setFilters(DEFAULT_FILTERS);

  return (
    <Screen testID="screen-tutors" header={<AppHeader title="Find a Tutor" subtitle="Search by subject, class and mode" />}>
      <TextField
        icon={Search}
        placeholder="Search subject, e.g. Mathematics"
        value={filters.query}
        onChangeText={(query) => setFilters((f) => ({ ...f, query }))}
        accessibilityLabel="Search by subject or tutor name"
        returnKeyType="search"
        autoCorrect={false}
        testID="tutor-search"
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SUBJECTS.map((sub) => (
          <Chip key={sub} label={sub} selected={filters.query.toLowerCase() === sub.toLowerCase()} onPress={() => setFilters((f) => ({ ...f, query: f.query.toLowerCase() === sub.toLowerCase() ? '' : sub }))} testID={`quick-subject-${sub.replace(' ', '-')}`} />
        ))}
      </ScrollView>

      <View style={styles.filterBlock}>
        <Text style={type.label}>Class</Text>
        <View style={styles.wrap}>
          <Chip label="All classes" selected={filters.classBand === 'all'} onPress={() => setFilters((f) => ({ ...f, classBand: 'all' }))} testID="class-all" />
          {CLASS_BANDS.map((c) => (
            <Chip key={c.value} label={c.label} selected={filters.classBand === c.value} onPress={() => setFilters((f) => ({ ...f, classBand: c.value as ClassBand }))} testID={`class-${c.value}`} />
          ))}
        </View>
        <Text style={type.label}>Mode</Text>
        <View style={styles.wrap}>
          {([['all', 'Any mode'], ['online', 'Online'], ['home', 'Home Visit']] as [Mode | 'all', string][]).map(([v, l]) => (
            <Chip key={v} label={l} selected={filters.mode === v} onPress={() => setFilters((f) => ({ ...f, mode: v }))} testID={`mode-${v}`} />
          ))}
        </View>
      </View>

      <View style={styles.resultsRow}>
        <Text style={type.bodyStrong} accessibilityLiveRegion="polite" testID="result-count">{results.length} tutor{results.length === 1 ? '' : 's'} found</Text>
        {active ? <Button label="Reset filters" icon={X} variant="ghost" compact onPress={reset} testID="reset-filters" /> : null}
      </View>

      {results.length === 0 ? (
        <EmptyState icon={SearchX} title="No tutors match" message="Try another subject, class or mode." action={<Button label="Reset filters" variant="secondary" onPress={reset} testID="empty-reset" />} />
      ) : (
        <View style={styles.grid}>
          {results.map((t, i) => (
            <Reveal key={t.id} index={i} style={{ flexBasis: `${100 / columns}%`, padding: spacing.xs }}>
              <TutorCard tutor={t} onPress={() => router.push({
                pathname: '/tutors/[tutorId]',
                params: { tutorId: t.id, subject: t.subjects.find((name) => name.toLowerCase() === filters.query.trim().toLowerCase()), grade: grade && filters.classBand === classBand ? String(grade) : undefined },
              })} />
            </Reveal>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { gap: spacing.sm, paddingVertical: 2 },
  filterBlock: { gap: spacing.sm, padding: spacing.md, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: colors.border },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  resultsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -spacing.xs },
});
