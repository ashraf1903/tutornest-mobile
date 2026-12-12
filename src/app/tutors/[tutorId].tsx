import { router, useLocalSearchParams } from 'expo-router';
import { Award, CalendarPlus, Clock, Globe, House, Languages, MapPin, MessageCircle, Video } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DemoBadge, EmptyState } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { SegmentedTabs } from '@/components/SegmentedTabs';
import { StarRating } from '@/components/StarRating';
import { RatingLine } from '@/components/TutorCard';
import { useResponsive } from '@/components/useResponsive';
import { openSlotsFor } from '@/features/bookings/rules';
import { dateKeyOf, formatShortDate, formatTime } from '@/features/schedule/time';
import { useSnapshot } from '@/features/store/AppStore';
import { formatInr, modeLabel } from '@/features/tutors/filter';
import { colors, radii, spacing, type } from '@/theme';

type Tab = 'about' | 'reviews' | 'slots';

export default function TutorDetails() {
  const { tutorId, tab: initialTab, grade, subject } = useLocalSearchParams<{ tutorId: string; tab?: string; grade?: string; subject?: string }>();
  const s = useSnapshot();
  const { isWide } = useResponsive();
  const [tab, setTab] = useState<Tab>(initialTab === 'reviews' || initialTab === 'slots' ? initialTab : 'about');
  const tutor = s.tutors.find((t) => t.id === tutorId);
  const reviews = useMemo(() => s.reviews.filter((r) => r.tutorId === tutorId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [s.reviews, tutorId]);
  const slots = useMemo(() => (tutor ? openSlotsFor(s, tutor.id).slice(0, 24) : []), [s, tutor]);
  const thread = s.threads.find((t) => t.tutorId === tutorId);

  if (!tutor) {
    return <Screen header={<AppHeader title="Tutor" fallbackHref="/tutors" />}><EmptyState title="Tutor not found" /></Screen>;
  }

  const grouped = slots.reduce<Record<string, typeof slots>>((acc, sl) => {
    const k = dateKeyOf(sl.start);
    (acc[k] ||= []).push(sl);
    return acc;
  }, {});

  const profileCard = (
    <Card style={styles.hero}>
      <Avatar portrait={tutor.portrait} name={tutor.name} size={112} />
      <Text style={[type.title, { textAlign: 'center' }]} testID="tutor-name">{tutor.name}</Text>
      <Text style={[type.bodyStrong, { color: colors.primary }]}>{tutor.subjects.join(' · ')}</Text>
      <RatingLine tutor={tutor} size="lg" />
      <View style={styles.facts}>
        <View style={styles.fact}><Award size={16} color={colors.primary} /><Text style={type.label}>{tutor.qualification}</Text></View>
        <View style={styles.fact}><MapPin size={16} color={colors.primary} /><Text style={type.label}>{tutor.distanceKm} km away</Text></View>
      </View>
      <View style={styles.facts}>
        {tutor.modes.map((m) => (
          <View key={m} style={styles.mode}>
            {m === 'online' ? <Video size={16} color={colors.primaryDeep} /> : <House size={16} color={colors.primaryDeep} />}
            <Text style={[type.label, { color: colors.primaryDeep }]}>{modeLabel(m)} · {formatInr(tutor.price[m] ?? 0)}</Text>
          </View>
        ))}
      </View>
      <DemoBadge label="Seeded demo profile" />
    </Card>
  );

  const content = (
    <View style={{ gap: spacing.lg, flex: 1 }}>
      <SegmentedTabs<Tab> tabs={[{ value: 'about', label: 'About' }, { value: 'reviews', label: 'Reviews', count: reviews.length }, { value: 'slots', label: 'Slots' }]} value={tab} onChange={setTab} testIDPrefix="detail-tab" />
      {tab === 'about' ? (
        <Card style={{ gap: spacing.md }} testID="about-panel">
          <Text style={type.heading}>About {tutor.name.split(' ')[0]}</Text>
          <Text style={type.body}>{tutor.about}</Text>
          <View style={styles.aboutLine}><Clock size={16} color={colors.textMuted} /><Text style={type.body}>{tutor.experienceYears} years of teaching experience</Text></View>
          <View style={styles.aboutLine}><Globe size={16} color={colors.textMuted} /><Text style={type.body}>Classes {tutor.classes.join(', ')}</Text></View>
          <View style={styles.aboutLine}><Languages size={16} color={colors.textMuted} /><Text style={type.body}>{tutor.languages.join(', ')}</Text></View>
        </Card>
      ) : null}
      {tab === 'reviews' ? (
        <View style={{ gap: spacing.md }} testID="reviews-panel">
          <Text style={type.caption}>Showing {reviews.length} recent of {tutor.reviewCount} reviews</Text>
          {reviews.map((r) => (
            <Card key={r.id} style={{ gap: spacing.xs }} testID={`review-card-${r.id}`}>
              <View style={styles.reviewTop}><Text style={type.subheading}>{r.author}</Text><StarRating value={r.rating} size={15} /></View>
              {r.text ? <Text style={type.body}>{r.text}</Text> : null}
              <Text style={type.caption}>{formatShortDate(r.createdAt)}{r.bookingId ? ' · Verified TutorNest session' : ''}</Text>
            </Card>
          ))}
        </View>
      ) : null}
      {tab === 'slots' ? (
        <View style={{ gap: spacing.md }} testID="slots-panel">
          {Object.keys(grouped).length === 0 ? <EmptyState title="No open slots" message="Check back soon." /> : null}
          {Object.entries(grouped).slice(0, 6).map(([day, list]) => (
            <Card key={day} style={{ gap: spacing.sm }}>
              <Text style={type.subheading}>{formatShortDate(list[0].start)}</Text>
              <View style={styles.slotRow}>
                {list.map((sl) => (
                  <Pressable key={sl.id} onPress={() => router.push({ pathname: '/book/[tutorId]', params: { tutorId: tutor.id, slot: sl.id, grade, subject } })} accessibilityRole="button" accessibilityLabel={`Book ${formatShortDate(sl.start)} at ${formatTime(sl.start)}`} style={styles.slot}>
                    <Text style={[type.label, { color: colors.primaryDeep }]}>{formatTime(sl.start)}</Text>
                  </Pressable>
                ))}
              </View>
            </Card>
          ))}
        </View>
      ) : null}
    </View>
  );

  return (
    <Screen
      testID="screen-tutor-details"
      header={<AppHeader title="Tutor Profile" subtitle="Details & reviews" fallbackHref="/tutors" />}
      footer={
        <View style={styles.footer}>
          {thread ? <Button label="Chat" icon={MessageCircle} variant="secondary" onPress={() => router.push(`/chat/${thread.id}`)} style={{ flex: 1 }} /> : null}
          <Button label="Book Session" icon={CalendarPlus} onPress={() => router.push({ pathname: '/book/[tutorId]', params: { tutorId: tutor.id, grade, subject } })} style={{ flex: 2 }} testID="book-session" />
        </View>
      }
    >
      {isWide ? (
        <View style={styles.wide}>
          <View style={{ width: 360 }}>{profileCard}</View>
          {content}
        </View>
      ) : (
        <>
          {profileCard}
          {content}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wide: { flexDirection: 'row', gap: spacing.xl, alignItems: 'flex-start' },
  hero: { alignItems: 'center', gap: spacing.sm },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  fact: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.surfaceAlt },
  mode: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.lavender },
  aboutLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  slotRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  slot: { minHeight: 44, minWidth: 92, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, backgroundColor: colors.lavender, borderWidth: 1, borderColor: colors.lavenderStrong, paddingHorizontal: spacing.md },
  footer: { flexDirection: 'row', gap: spacing.md },
});
