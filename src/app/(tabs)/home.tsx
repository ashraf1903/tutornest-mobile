import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BarChart3, CalendarCheck, Compass, House, MessageCircle, Search, Sparkles, UserRound, Video } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DemoBadge, SectionTitle } from '@/components/Feedback';
import { Logo } from '@/components/Logo';
import { QuickLink } from '@/components/QuickLink';
import { Screen } from '@/components/Screen';
import { TutorCard } from '@/components/TutorCard';
import { useResponsive } from '@/components/useResponsive';
import type { Booking, Snapshot } from '@/data/types';
import { sortUpcoming } from '@/features/bookings/rules';
import { roleLabel } from '@/features/profile/rules';
import { formatDateTime } from '@/features/schedule/time';
import { useSnapshot } from '@/features/store/AppStore';
import { modeLabel } from '@/features/tutors/filter';
import { colors, gradients, radii, shadow, spacing, type } from '@/theme';

function NextClass({ booking, s }: { booking: Booking | undefined; s: Snapshot }) {
  if (!booking) {
    return (
      <Card style={{ gap: spacing.sm }}>
        <Text style={type.subheading}>No upcoming classes</Text>
        <Text style={type.caption}>Find a tutor and book your next session.</Text>
        <Button label="Find a Tutor" icon={Search} onPress={() => router.push('/tutors')} />
      </Card>
    );
  }
  const tutor = s.tutors.find((t) => t.id === booking.tutorId)!;
  return (
    <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.next} testID="next-class">
      <Text style={[type.tiny, { color: colors.lavenderStrong }]}>NEXT CLASS</Text>
      <View style={styles.nextRow}>
        <Avatar portrait={tutor.portrait} name={tutor.name} size={52} />
        <View style={{ flex: 1 }}>
          <Text style={[type.subheading, { color: colors.white }]}>{booking.subject} with {tutor.name}</Text>
          <Text style={[type.caption, { color: colors.lavender }]}>{formatDateTime(booking.start)} · {modeLabel(booking.mode)}</Text>
        </View>
      </View>
      <View style={styles.nextActions}>
        {booking.mode === 'online' ? <Button label="Join class" icon={Video} variant="secondary" compact onPress={() => router.push(`/classroom/${booking.id}`)} style={{ flex: 1 }} /> : null}
        <Button label="My Bookings" icon={CalendarCheck} variant="secondary" compact onPress={() => router.push('/bookings')} style={{ flex: 1 }} />
      </View>
    </LinearGradient>
  );
}

function TutorDashboard({ s }: { s: Snapshot }) {
  const sessions = [...s.teachingSessions].sort((a, b) => a.start.localeCompare(b.start));
  return (
    <>
      <View style={styles.stats}>
        {[
          ['Students', '12'],
          ['This week', `${sessions.length} sessions`],
          ['Rating', '4.9 ★'],
        ].map(([k, v]) => (
          <Card key={k} style={styles.stat}><Text style={type.caption}>{k}</Text><Text style={type.heading}>{v}</Text></Card>
        ))}
      </View>
      <SectionTitle title="Upcoming teaching sessions" action={<DemoBadge label="Demo data" />} />
      {sessions.map((t) => (
        <Card key={t.id} style={styles.session} testID={`teaching-${t.id}`}>
          <View style={[styles.sessionIcon, { backgroundColor: t.mode === 'online' ? colors.lavender : colors.warningSoft }]}>
            {t.mode === 'online' ? <Video size={22} color={colors.primary} /> : <House size={22} color={colors.warning} />}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={type.subheading}>{t.className} {t.subject}</Text>
            <Text style={type.body}>with {t.studentName}</Text>
            <Text style={type.caption}>{formatDateTime(t.start)} · {modeLabel(t.mode)}</Text>
          </View>
        </Card>
      ))}
      <View style={styles.grid}>
        <QuickLink icon={MessageCircle} label="Messages" caption="Reply to parents" onPress={() => router.push('/messages')} testID="quick-messages" />
        <QuickLink icon={UserRound} label="My Profile" caption="Subjects & qualification" onPress={() => router.push('/profile')} testID="quick-profile" />
      </View>
    </>
  );
}

export default function Home() {
  const s = useSnapshot();
  const { columns } = useResponsive();
  const profile = s.profile!;
  const next = sortUpcoming(s.bookings)[0];
  const isTutor = profile.role === 'tutor';
  const featured = s.tutors.slice(0, columns === 1 ? 2 : columns === 2 ? 2 : 3);

  return (
    <Screen testID="screen-home">
      <View style={styles.top}>
        <Logo size={42} />
        <Pressable onPress={() => router.push('/profile')} accessibilityRole="button" accessibilityLabel="Open profile">
          <Avatar uri={profile.photoUri} portrait={profile.role === 'parent' ? 'parent-anitha' : profile.role === 'student' ? 'student-kavin' : undefined} name={profile.name} size={46} />
        </Pressable>
      </View>

      <View style={{ gap: 2 }}>
        <Text style={type.display} accessibilityRole="header" testID="greeting">Hello, {roleLabel(profile.role)}!</Text>
        <Text style={[type.body, { color: colors.textMuted }]}>
          {isTutor ? `Welcome back, ${profile.name}. Here is your teaching day.` : profile.role === 'student' ? `Hi ${profile.name.split(' ')[0]}, ready to learn today?` : `Welcome back, ${profile.name.split(' ')[0]}. Let’s plan Kavin’s learning.`}
        </Text>
      </View>

      {isTutor ? (
        <TutorDashboard s={s} />
      ) : (
        <>
          <NextClass booking={next} s={s} />
          <SectionTitle title="Quick links" />
          <View style={styles.grid}>
            <QuickLink icon={Search} label="Find a Tutor" caption="Search by subject" onPress={() => router.push('/tutors')} testID="quick-find" />
            <QuickLink icon={CalendarCheck} label={profile.role === 'student' ? 'My Classes' : 'My Bookings'} caption="Upcoming & history" onPress={() => router.push('/bookings')} testID="quick-bookings" />
            <QuickLink icon={MessageCircle} label="Messages" caption="Chat with tutors" onPress={() => router.push('/messages')} testID="quick-messages" />
            <QuickLink icon={BarChart3} label={profile.role === 'student' ? 'My Progress' : 'Progress'} caption="Scores & attendance" onPress={() => router.push('/progress')} testID="quick-progress" />
          </View>
        </>
      )}

      <Pressable onPress={() => router.push('/explore')} accessibilityRole="button" accessibilityLabel="Explore More subjects and tutors" testID="explore-more" style={({ pressed }) => [styles.explore, pressed && { opacity: 0.9 }]}>
        <View style={styles.exploreIcon}><Compass size={26} color={colors.white} /></View>
        <View style={{ flex: 1 }}>
          <Text style={type.subheading}>Explore More</Text>
          <Text style={type.caption}>Subjects, tutors and new ways to keep learning</Text>
        </View>
        <Sparkles size={22} color={colors.primary} />
      </Pressable>

      {!isTutor ? (
        <>
          <SectionTitle title="Top rated tutors" action={<Button label="See all" variant="ghost" compact onPress={() => router.push('/tutors')} />} />
          <View style={styles.cards}>
            {featured.map((t) => (
              <View key={t.id} style={{ flexBasis: `${100 / Math.min(columns, featured.length)}%`, flexGrow: 1, padding: spacing.xs }}>
                <TutorCard tutor={t} onPress={() => router.push(`/tutors/${t.id}`)} />
              </View>
            ))}
          </View>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing.md },
  next: { borderRadius: radii.xxl, padding: spacing.xl, gap: spacing.md, ...shadow.raised },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  nextActions: { flexDirection: 'row', gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  explore: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: radii.xl, backgroundColor: colors.lavender, borderWidth: 1, borderColor: colors.lavenderStrong },
  exploreIcon: { width: 52, height: 52, borderRadius: radii.lg, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  cards: { flexDirection: 'row', flexWrap: 'wrap', margin: -spacing.xs },
  stats: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
  stat: { flex: 1, minWidth: 100, gap: 2, padding: spacing.md },
  session: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sessionIcon: { width: 52, height: 52, borderRadius: radii.lg, alignItems: 'center', justifyContent: 'center' },
});
