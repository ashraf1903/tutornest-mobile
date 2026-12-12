import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { BookOpen, RefreshCw, Search, SearchX, Users } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState, InlineMessage, SectionTitle } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { useResponsive } from '@/components/useResponsive';
import { isSubject, subjectLabel, SUBJECT_META } from '@/features/learn/subjects';
import { classBandForGrade, parseGrade, practiceTopic, TEXTBOOKS } from '@/features/learn/tamil-nadu';
import { loadArticle, searchBoth, sentences, SourceUnavailableError, type WikiSearchHit, type WikiSummary } from '@/features/learn/wikipedia';
import { useSnapshot } from '@/features/store/AppStore';
import { SourceLink } from '@/features/tutor/SourceLink';
import { colors, radii, spacing, type } from '@/theme';
import { Reveal, Skeleton } from '@/components/motion';

type Load<T> = { state: 'idle' } | { state: 'loading' } | { state: 'error'; message: string } | { state: 'done'; data: T };

const errorText = (err: unknown) => (err instanceof SourceUnavailableError ? err.message : 'Something went wrong while loading from Wikipedia.');

function ArticleCard({ load, onRetry, testID }: { load: Load<WikiSummary>; onRetry: () => void; testID: string }) {
  if (load.state === 'idle') return null;
  if (load.state === 'loading') {
    return (
      <Card style={{ gap: spacing.sm }} testID={`${testID}-loading`} accessibilityLabel="Loading from Wikipedia">
        <View style={styles.articleHead}>
          <Skeleton width={64} height={64} radius={radii.md} />
          <View style={{ flex: 1, gap: spacing.sm }}><Skeleton width="60%" height={18} /><Skeleton width="40%" height={12} /></View>
        </View>
        <Skeleton height={12} /><Skeleton height={12} /><Skeleton width="80%" height={12} />
        <Text style={type.caption}>Loading from Wikipedia…</Text>
      </Card>
    );
  }
  if (load.state === 'error') {
    return (
      <Card style={{ gap: spacing.md }} testID={`${testID}-error`}>
        <InlineMessage text={load.message} />
        <Button label="Try again" icon={RefreshCw} variant="secondary" onPress={onRetry} testID={`${testID}-retry`} />
      </Card>
    );
  }
  const a = load.data;
  const summary = sentences(a.extract).slice(0, 4).join(' ');
  return (
    <Reveal><Card style={{ gap: spacing.md }} testID={testID}>
      <View style={styles.articleHead}>
        {a.thumbnail ? <Image source={{ uri: a.thumbnail }} style={styles.thumb} contentFit="cover" accessibilityLabel={`${a.title} illustration`} /> : null}
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={type.heading} testID={`${testID}-title`}>{a.title}</Text>
          {a.description ? <Text style={type.caption}>{a.description}</Text> : null}
        </View>
      </View>
      <Text style={type.body} testID={`${testID}-summary`}>{summary}</Text>
      <SourceLink label={`${a.lang === 'simple' ? 'Simple English Wikipedia' : 'Wikipedia'} · ${a.title}`} url={a.url} testID={`${testID}-source`} />
    </Card></Reveal>
  );
}

export default function LearnSubject() {
  const { subject, grade: requestedGrade } = useLocalSearchParams<{ subject: string; grade?: string }>();
  const { isWide } = useResponsive();
  const snapshot = useSnapshot();
  const grade = parseGrade(requestedGrade) ?? parseGrade(snapshot.profile?.classOrQualification) ?? 8;
  const gradeTopic = isSubject(subject) ? practiceTopic(grade, subject) : undefined;
  const hasTutor = snapshot.tutors.some((tutor) => tutor.subjects.includes(subject) && tutor.classes.includes(classBandForGrade(grade)));
  const meta = isSubject(subject) ? SUBJECT_META[subject] : null;
  const [overview, setOverview] = useState<Load<WikiSummary>>({ state: 'loading' });
  const [topic, setTopic] = useState<Load<WikiSummary>>({ state: 'idle' });
  const [topicTitle, setTopicTitle] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Load<WikiSearchHit[]>>({ state: 'idle' });
  const [searched, setSearched] = useState('');

  const loadOverview = useCallback(() => {
    if (!meta) return;
    setOverview({ state: 'loading' });
    loadArticle(meta.article).then(
      (data) => setOverview({ state: 'done', data }),
      (err) => setOverview({ state: 'error', message: errorText(err) }),
    );
  }, [meta]);

  useEffect(() => {
    if (!meta) return;
    let cancelled = false;
    loadArticle(meta.article).then(
      (data) => !cancelled && setOverview({ state: 'done', data }),
      (err) => !cancelled && setOverview({ state: 'error', message: errorText(err) }),
    );
    return () => {
      cancelled = true;
    };
  }, [meta]);

  const openTopic = useCallback((title: string) => {
    setTopicTitle(title);
    setTopic({ state: 'loading' });
    loadArticle(title).then(
      (data) => setTopic({ state: 'done', data }),
      (err) => setTopic({ state: 'error', message: errorText(err) }),
    );
  }, []);

  const runSearch = useCallback(() => {
    const q = query.trim();
    if (!q) return;
    setSearched(q);
    setResults({ state: 'loading' });
    searchBoth(q).then(
      (data) => setResults({ state: 'done', data }),
      (err) => setResults({ state: 'error', message: errorText(err) }),
    );
  }, [query]);

  if (!meta || !isSubject(subject)) {
    return <Screen header={<AppHeader title="Learn" fallbackHref="/explore" />}><EmptyState title="Subject not found" action={<Button label="Explore More" onPress={() => router.replace('/explore')} />} /></Screen>;
  }
  const Icon = meta.icon;

  const left = (
    <View style={[{ gap: spacing.lg }, isWide && { flex: 1 }]}>
      {gradeTopic ? (
        <>
          <SectionTitle title={`Class ${grade} practice`} />
          <Card style={{ gap: spacing.sm }} testID="curriculum-practice">
            <Text style={type.subheading}>{gradeTopic[0]}</Text>
            {gradeTopic[2] ? <Text style={type.body}>{gradeTopic[2]}</Text> : null}
            <Button label="Read about this topic" icon={BookOpen} variant="secondary" compact onPress={() => openTopic(gradeTopic[1])} testID={`topic-${gradeTopic[1].replace(/[^A-Za-z]/g, '')}`} />
            <SourceLink label="Tamil Nadu School Education · Textbooks" url={TEXTBOOKS} />
          </Card>
          <ArticleCard load={topic} onRetry={() => topicTitle && openTopic(topicTitle)} testID="topic" />
        </>
      ) : null}
      <SectionTitle title="Overview" />
      <ArticleCard load={overview} onRetry={loadOverview} testID="overview" />
      {!gradeTopic ? (
        <>
          {meta.topics.length > 0 ? <SectionTitle title="Start with a topic" /> : null}
          <View style={styles.wrap}>
            {meta.topics.map((t) => <Chip key={t} label={t.replace(/ \(.*\)$/, '')} selected={topicTitle === t} onPress={() => openTopic(t)} testID={`topic-${t.replace(/[^A-Za-z]/g, '')}`} />)}
          </View>
          <ArticleCard load={topic} onRetry={() => topicTitle && openTopic(topicTitle)} testID="topic" />
        </>
      ) : null}
    </View>
  );

  const right = (
    <View style={[{ gap: spacing.lg }, isWide && { flex: 1 }]}>
      <SectionTitle title={`Search ${subject}`} />
      <View style={styles.searchRow}>
        <View style={{ flex: 1 }}>
          <TextField icon={Search} placeholder="e.g. prime numbers" value={query} onChangeText={setQuery} onSubmitEditing={runSearch} returnKeyType="search" accessibilityLabel={`Search ${subject} topics`} testID="learn-search" />
        </View>
        <Button label="Search" onPress={runSearch} disabled={!query.trim()} testID="learn-search-go" compact />
      </View>
      {results.state === 'loading' ? <View style={styles.center} testID="results-loading"><ActivityIndicator color={colors.primary} /><Text style={type.caption}>Searching Wikipedia…</Text></View> : null}
      {results.state === 'error' ? (
        <View style={{ gap: spacing.sm }} testID="results-error">
          <InlineMessage text={results.message} />
          <Button label="Try again" icon={RefreshCw} variant="secondary" onPress={runSearch} />
        </View>
      ) : null}
      {results.state === 'done' && results.data.length === 0 ? <EmptyState icon={SearchX} title={`No articles found for “${searched}”`} message="Check the spelling or try a simpler word." /> : null}
      {results.state === 'done'
        ? results.data.map((r, i) => (
            <Reveal key={`${r.lang}-${r.key}`} index={i}><Pressable onPress={() => openTopic(r.title)} accessibilityRole="button" accessibilityLabel={`Open ${r.title}`} style={({ pressed }) => [styles.result, pressed && { opacity: 0.85 }]} testID="search-result">
              <BookOpen size={18} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={type.subheading}>{r.title}</Text>
                <Text style={type.caption} numberOfLines={2}>{r.description ?? r.excerpt}</Text>
              </View>
            </Pressable></Reveal>
          ))
        : null}
      {hasTutor ? <Button label={`Find ${subjectLabel(subject)} tutors`} icon={Users} variant="secondary" onPress={() => router.push({ pathname: '/tutors', params: { subject, grade: String(grade) } })} testID="find-subject-tutors" /> : null}
      <Text style={type.caption}>Learning content comes from Wikipedia and Simple English Wikipedia (CC BY-SA 4.0). Always check the source link.</Text>
    </View>
  );

  return (
    <Screen testID="screen-learn" header={<AppHeader title={subjectLabel(subject)} subtitle={`Class ${grade} · Tamil Nadu State Board`} fallbackHref="/explore" right={<View style={[styles.icon, { backgroundColor: `${meta.tint}18` }]}><Icon size={24} color={meta.tint} /></View>} />}>
      {isWide ? <View style={styles.wide}>{left}{right}</View> : <>{left}{right}</>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wide: { flexDirection: 'row', gap: spacing.xl, alignItems: 'flex-start' },
  center: { alignItems: 'center', gap: spacing.sm, padding: spacing.lg },
  articleHead: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  thumb: { width: 64, height: 64, borderRadius: radii.md, backgroundColor: colors.lavender },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  searchRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  result: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radii.lg, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, minHeight: 56 },
  icon: { width: 44, height: 44, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
});
