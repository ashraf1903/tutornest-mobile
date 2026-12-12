import { router } from 'expo-router';
import { BarChart3, CalendarCheck, Check, Clock, Compass, CreditCard, Flame, GraduationCap, House, IndianRupee, MessageCircle, Repeat, Search, Sparkles, Star, Timer, UserRound, Users, Video, X } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOut, LinearTransition, ReduceMotion } from 'react-native-reanimated';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { DemoBadge } from '@/components/Feedback';
import { Logo } from '@/components/Logo';
import { GrowBar, PressableScale, Reveal } from '@/components/motion';
import { QuickLink } from '@/components/QuickLink';
import { Screen } from '@/components/Screen';
import { TutorCard } from '@/components/TutorCard';
import { useResponsive } from '@/components/useResponsive';
import type { Snapshot } from '@/data/types';
import { nextBookedClass } from '@/features/bookings/rules';
import { HeroStat, RoleHero, ScoreRing } from '@/features/dashboard/RoleHero';
import { ActivityFeed, BadgeGrid, CheckList, homeworkItems, MiniBars, Panel, StatTile, SubjectBars } from '@/features/dashboard/widgets';
import { roleLabel } from '@/features/profile/rules';
import { formatDateTime, formatShortDate, formatTime } from '@/features/schedule/time';
import { useAppStore } from '@/features/store/AppStore';
import { formatInr, modeLabel } from '@/features/tutors/filter';
import { colors, radii, spacing, type } from '@/theme';

function NextClass({ s, index }: { s: Snapshot; index: number }) {
  const booking = nextBookedClass(s.bookings);
  const tutor = booking && s.tutors.find((t) => t.id === booking.tutorId);
  if (!booking || !tutor) {
    return (
      <Panel title="Next class" index={index} testID="next-class">
        <Text style={type.caption}>Book a class to see your next session here.</Text>
        <View style={styles.row}>
          <Button label="Subjects" icon={Compass} compact onPress={() => router.push('/explore')} style={{ flex: 1 }} />
          <Button label="My Bookings" icon={CalendarCheck} variant="secondary" compact onPress={() => router.push('/bookings')} style={{ flex: 1 }} />
        </View>
      </Panel>
    );
  }
  return (
    <Panel title="Next class" index={index} testID="next-class" action={<Text style={[type.label, { color: colors.primary }]}>{formatShortDate(booking.start)}</Text>}>
      <View style={styles.row}>
        <Avatar portrait={tutor.portrait} name={tutor.name} size={52} online />
        <View style={{ flex: 1 }}>
          <Text style={type.subheading}>{booking.subject} with {tutor.name}</Text>
          <Text style={type.caption}>{formatDateTime(booking.start)} · {modeLabel(booking.mode)}</Text>
        </View>
      </View>
      <View style={styles.row}>
        {booking.mode === 'online' ? <Button label="Join class" icon={Video} compact onPress={() => router.push(`/classroom/${booking.id}`)} style={{ flex: 1 }} /> : null}
        <Button label="My Bookings" icon={CalendarCheck} variant="secondary" compact onPress={() => router.push('/bookings')} style={{ flex: 1 }} />
      </View>
    </Panel>
  );
}

function ExploreBanner({ index }: { index: number }) {
  return (
    <Reveal index={index}>
      <PressableScale onPress={() => router.push('/explore')} accessibilityRole="button" accessibilityLabel="Explore More subjects and tutors" testID="explore-more" style={styles.explore} scaleTo={0.98}>
        <View style={styles.exploreIcon}><Compass size={26} color={colors.white} /></View>
        <View style={{ flex: 1 }}>
          <Text style={type.subheading}>Explore More</Text>
          <Text style={type.caption}>Subjects from Wikipedia, tutors and new ways to keep learning</Text>
        </View>
        <Sparkles size={22} color={colors.primary} />
      </PressableScale>
    </Reveal>
  );
}

function Columns({ main, side }: { main: ReactNode; side: ReactNode }) {
  const { isWide } = useResponsive();
  if (!isWide) return <>{main}{side}</>;
  return (
    <View style={styles.columns}>
      <View style={styles.mainCol}>{main}</View>
      <View style={styles.sideCol}>{side}</View>
    </View>
  );
}

function ParentDashboard({ s }: { s: Snapshot }) {
  const { toggleHomework } = useAppStore();
  const L = s.dashboard.learner;
  const due = s.dashboard.homework.filter((h) => !h.done).length;
  const attendance = Math.round((s.progress.attendance.attended / s.progress.attendance.total) * 100);
  const { columns } = useResponsive();
  const featured = s.tutors.slice(0, columns >= 2 ? 2 : 2);
  return (
    <Columns
      main={
        <>
          <RoleHero eyebrow="Your child" title={`${L.childName} · ${L.childClass}`} subtitle={`Doing great — up ${s.progress.performanceScore - s.progress.weekly[0].score} points in ${s.progress.weekly.length} weeks`} right={<ScoreRing value={s.progress.performanceScore} label="Performance" />} testID="child-hero">
            <View style={styles.heroStats}>
              <HeroStat label="Attendance" value={`${attendance}%`} />
              <HeroStat label="Homework due" value={`${due}`} />
              <HeroStat label="Study streak" value={`${L.streakDays} days`} />
            </View>
          </RoleHero>
          <NextClass s={s} index={1} />
          <View style={styles.stats}>
            <StatTile icon={CalendarCheck} label="Classes this month" basis={120} value={L.classesThisMonth} index={2} testID="stat-classes" />
            <StatTile icon={Timer} label="Hours learned" basis={120} value={L.hoursThisMonth} decimals={1} tint="#0F766E" index={3} />
            <StatTile icon={IndianRupee} label="Spent (demo)" basis={120} value={L.spendThisMonthInr} prefix="₹" tint={colors.warning} index={4} />
            <StatTile icon={Star} label="Avg tutor rating" basis={120} value={4.8} decimals={1} tint={colors.star} index={5} />
          </View>
          <Reveal index={6}>
            <View style={styles.grid}>
              <QuickLink icon={Search} label="Find a Tutor" caption="Search by subject" onPress={() => router.push('/tutors')} testID="quick-find" />
              <QuickLink icon={CalendarCheck} label="My Bookings" caption="Upcoming & history" onPress={() => router.push('/bookings')} testID="quick-bookings" />
              <QuickLink icon={MessageCircle} label="Messages" caption="Chat with tutors" onPress={() => router.push('/messages')} testID="quick-messages" />
              <QuickLink icon={BarChart3} label="Progress" caption="Scores & attendance" onPress={() => router.push('/progress')} testID="quick-progress" />
            </View>
          </Reveal>
          <Panel title="Study time this week" index={7} action={<Text style={type.caption}>{L.weeklyMinutes.reduce((a, d) => a + d.minutes, 0)} min</Text>}>
            <MiniBars data={L.weeklyMinutes.map((d) => ({ label: d.label, value: d.minutes }))} format={(n) => `${n}m`} testID="weekly-minutes" />
          </Panel>
          <Panel title="Homework" index={8} action={<Text style={type.caption}>{due} due</Text>} testID="homework-panel">
            <CheckList items={homeworkItems(s.dashboard.homework)} onToggle={(id) => void toggleHomework(id)} testIDPrefix="homework" />
          </Panel>
        </>
      }
      side={
        <>
          <Panel title="Subject scores" index={3}>
            <SubjectBars items={L.subjectScores} />
          </Panel>
          <Panel title="Recent activity" index={4} testID="activity-feed">
            <ActivityFeed items={s.dashboard.activity} />
          </Panel>
          <ExploreBanner index={5} />
          <Panel title="Top rated tutors" index={6} action={<Button label="See all" variant="ghost" compact onPress={() => router.push('/tutors')} />}>
            {featured.map((t) => <TutorCard key={t.id} tutor={t} onPress={() => router.push(`/tutors/${t.id}`)} />)}
          </Panel>
        </>
      }
    />
  );
}

function StudentDashboard({ s }: { s: Snapshot }) {
  const { toggleHomework, toggleGoal } = useAppStore();
  const L = s.dashboard.learner;
  const goalsDone = L.goals.filter((g) => g.done).length;
  return (
    <Columns
      main={
        <>
          <RoleHero eyebrow={`Level ${L.level}`} title={`${L.xp.toLocaleString('en-IN')} XP`} subtitle={`${(L.nextLevelXp - L.xp).toLocaleString('en-IN')} XP to level ${L.level + 1}`} right={<View style={styles.flame}><Flame size={30} color={colors.white} /><Text style={[type.heading, { color: colors.white }]}>{L.streakDays}</Text><Text style={[type.tiny, { color: colors.lavender }]}>DAY STREAK</Text></View>} testID="student-hero">
            <GrowBar percent={(L.xp / L.nextLevelXp) * 100} color={colors.white} track="rgba(255,255,255,0.25)" height={12} delay={200} testID="xp-bar" />
          </RoleHero>
          <Panel title="Today’s goals" index={1} action={<Text style={type.caption}>{goalsDone}/{L.goals.length} done</Text>} testID="goals-panel">
            <GrowBar percent={(goalsDone / L.goals.length) * 100} color={colors.success} />
            <CheckList items={L.goals.map((g) => ({ id: g.id, title: g.label, done: g.done }))} onToggle={(id) => void toggleGoal(id)} testIDPrefix="goal" />
          </Panel>
          <NextClass s={s} index={2} />
          <Reveal index={3}>
            <View style={styles.grid}>
              <QuickLink icon={Search} label="Find a Tutor" caption="Search by subject" onPress={() => router.push('/tutors')} testID="quick-find" />
              <QuickLink icon={CalendarCheck} label="My Classes" caption="Upcoming & history" onPress={() => router.push('/bookings')} testID="quick-bookings" />
              <QuickLink icon={MessageCircle} label="Messages" caption="Chat with tutors" onPress={() => router.push('/messages')} testID="quick-messages" />
              <QuickLink icon={BarChart3} label="My Progress" caption="Scores & mastery" onPress={() => router.push('/progress')} testID="quick-progress" />
            </View>
          </Reveal>
          <Panel title="Homework" index={4} testID="homework-panel">
            <CheckList items={homeworkItems(s.dashboard.homework)} onToggle={(id) => void toggleHomework(id)} testIDPrefix="homework" />
          </Panel>
        </>
      }
      side={
        <>
          <Panel title="Badges" index={2} action={<Text style={type.caption}>{L.badges.filter((b) => b.earned).length}/{L.badges.length} earned</Text>} testID="badges-panel">
            <BadgeGrid badges={L.badges} />
          </Panel>
          <Panel title="Study minutes" index={3}>
            <MiniBars data={L.weeklyMinutes.map((d) => ({ label: d.label, value: d.minutes }))} format={(n) => `${n}m`} />
          </Panel>
          <Panel title="My subjects" index={4}>
            <SubjectBars items={L.subjectScores} />
          </Panel>
          <ExploreBanner index={5} />
        </>
      }
    />
  );
}

function TutorDashboard({ s }: { s: Snapshot }) {
  const { respondRequest } = useAppStore();
  const T = s.dashboard.tutor;
  const pending = s.dashboard.requests.filter((r) => r.status === 'pending');
  const sessions = [...s.teachingSessions].sort((a, b) => a.start.localeCompare(b.start));
  const [busy, setBusy] = useState<string | null>(null);
  const respond = async (id: string, accept: boolean) => {
    if (busy) return;
    setBusy(id);
    try {
      await respondRequest(id, accept);
    } finally {
      setBusy(null);
    }
  };
  return (
    <Columns
      main={
        <>
          <RoleHero eyebrow="Earnings this month · demo" title={formatInr(T.earningsThisMonthInr)} subtitle={`${formatInr(T.pendingPayoutInr)} payout pending`} right={<View style={styles.flame}><Star size={28} color={colors.white} fill={colors.white} /><Text style={[type.heading, { color: colors.white }]}>{T.rating.toFixed(1)}</Text><Text style={[type.tiny, { color: colors.lavender }]}>RATING</Text></View>} testID="tutor-hero">
            <View style={styles.heroStats}>
              <HeroStat label="Sessions" value={`${T.sessionsThisMonth}`} />
              <HeroStat label="Hours" value={`${T.hoursThisMonth}`} />
              <HeroStat label="Students" value={`${T.students.length}`} />
            </View>
          </RoleHero>
          <View style={styles.stats}>
            <StatTile icon={Clock} label="Response rate" basis={100} value={T.responseRate} suffix="%" index={1} />
            <StatTile icon={Repeat} label="Repeat students" basis={100} value={T.repeatStudentRate} suffix="%" tint="#0F766E" index={2} />
            <StatTile icon={CreditCard} label="Pending payout" basis={100} value={T.pendingPayoutInr} prefix="₹" tint={colors.warning} index={3} />
          </View>
          <Panel title="Booking requests" index={4} action={<DemoBadge label={`${pending.length} new`} tone="amber" />} testID="requests-panel">
            {pending.length === 0 ? <Text style={type.caption}>No new requests. You’re all caught up!</Text> : null}
            {pending.map((r) => (
              <Animated.View key={r.id} exiting={FadeOut.duration(220).reduceMotion(ReduceMotion.System)} layout={LinearTransition.springify().damping(18)} style={styles.request} testID={`request-${r.id}`}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={type.subheading}>{r.studentName} · {r.className} {r.subject}</Text>
                  <Text style={type.caption}>{formatDateTime(r.start)} · {modeLabel(r.mode)} · {formatInr(r.priceInr)}</Text>
                  <Text style={type.caption}>Requested by {r.parentName}</Text>
                </View>
                <View style={styles.requestActions}>
                  <Pressable onPress={() => void respond(r.id, false)} accessibilityRole="button" accessibilityLabel={`Decline ${r.studentName}`} style={[styles.roundBtn, styles.decline]} testID={`decline-${r.id}`}><X size={18} color={colors.danger} /></Pressable>
                  <Pressable onPress={() => void respond(r.id, true)} accessibilityRole="button" accessibilityLabel={`Accept ${r.studentName}`} style={[styles.roundBtn, styles.accept]} testID={`accept-${r.id}`}><Check size={18} color={colors.white} /></Pressable>
                </View>
              </Animated.View>
            ))}
          </Panel>
          <Panel title="Upcoming teaching sessions" index={5} action={<DemoBadge label="Demo data" />}>
            {sessions.map((t, i) => (
              <Reveal key={t.id} index={i}>
                <View style={styles.session} testID={`teaching-${t.id}`}>
                  <View style={[styles.sessionIcon, { backgroundColor: t.mode === 'online' ? colors.lavender : colors.warningSoft }]}>
                    {t.mode === 'online' ? <Video size={20} color={colors.primary} /> : <House size={20} color={colors.warning} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={type.subheading}>{t.className} {t.subject} · {t.studentName}</Text>
                    <Text style={type.caption}>{formatShortDate(t.start)} · {formatTime(t.start)} · {modeLabel(t.mode)}</Text>
                  </View>
                </View>
              </Reveal>
            ))}
          </Panel>
        </>
      }
      side={
        <>
          <Panel title="Weekly earnings" index={2}>
            <MiniBars data={T.weeklyEarnings.map((w) => ({ label: w.label, value: w.amount }))} format={(n) => `₹${Math.round(n / 100) / 10}k`} />
          </Panel>
          <Panel title="My students" index={3} testID="students-panel">
            {T.students.map((st, i) => (
              <View key={st.id} style={{ gap: spacing.xs }}>
                <View style={styles.rowBetween}>
                  <Text style={type.bodyStrong}>{st.name}</Text>
                  <Text style={type.caption}>{st.className} · {st.subject}</Text>
                </View>
                <GrowBar percent={st.progress} delay={i * 90} />
                <Text style={type.tiny}>{st.progress}% progress · {st.sessions} sessions</Text>
              </View>
            ))}
          </Panel>
          <Reveal index={4}>
            <View style={styles.grid}>
              <QuickLink icon={MessageCircle} label="Messages" caption="Reply to parents" onPress={() => router.push('/messages')} testID="quick-messages" />
              <QuickLink icon={UserRound} label="My Profile" caption="Subjects & qualification" onPress={() => router.push('/profile')} testID="quick-profile" />
              <QuickLink icon={CalendarCheck} label="Schedule" caption="All sessions" onPress={() => router.push('/bookings')} testID="quick-schedule" />
              <QuickLink icon={Users} label="Find tutors" caption="See other profiles" onPress={() => router.push('/tutors')} />
            </View>
          </Reveal>
          <ExploreBanner index={5} />
        </>
      }
    />
  );
}

export default function Home() {
  const { snapshot: s } = useAppStore();
  const profile = s.profile!;
  const role = profile.role;
  const firstName = profile.name.split(' ')[0];
  const subtitle = role === 'tutor' ? `Welcome back, ${profile.name}. Here’s your teaching day.` : role === 'student' ? `Hi ${firstName}, ready to learn today?` : `Welcome back, ${firstName}. Here’s how ${s.dashboard.learner.childName} is doing.`;

  return (
    <Screen testID="screen-home">
      <Reveal index={0} from="up">
        <View style={styles.top}>
          <Logo size={42} />
          <Pressable onPress={() => router.push('/profile')} accessibilityRole="button" accessibilityLabel="Open profile">
            <Avatar uri={profile.photoUri} portrait={role === 'parent' ? 'parent-anitha' : role === 'student' ? 'student-kavin' : undefined} name={profile.name} size={46} />
          </Pressable>
        </View>
      </Reveal>
      <Reveal index={0}>
        <View style={{ gap: 2 }}>
          <View style={styles.greetRow}>
            <Text style={type.display} accessibilityRole="header" testID="greeting">Hello, {roleLabel(role)}!</Text>
            <View style={styles.rolePill}>{role === 'tutor' ? <GraduationCap size={14} color={colors.primaryDeep} /> : role === 'student' ? <Flame size={14} color={colors.primaryDeep} /> : <Users size={14} color={colors.primaryDeep} />}<Text style={[type.tiny, { color: colors.primaryDeep }]}>{roleLabel(role).toUpperCase()} DASHBOARD</Text></View>
          </View>
          <Text style={[type.body, { color: colors.textMuted }]}>{subtitle}</Text>
        </View>
      </Reveal>
      {role === 'tutor' ? <TutorDashboard s={s} /> : role === 'student' ? <StudentDashboard s={s} /> : <ParentDashboard s={s} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing.md },
  greetRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  rolePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radii.pill, backgroundColor: colors.lavender },
  columns: { flexDirection: 'row', gap: spacing.xl, alignItems: 'flex-start' },
  mainCol: { flex: 1.6, gap: spacing.lg },
  sideCol: { flex: 1, gap: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
  heroStats: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  explore: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: radii.xl, backgroundColor: colors.lavender, borderWidth: 1, borderColor: colors.lavenderStrong },
  exploreIcon: { width: 52, height: 52, borderRadius: radii.lg, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  flame: { alignItems: 'center', justifyContent: 'center', width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(255,255,255,0.16)' },
  request: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radii.lg, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border },
  requestActions: { flexDirection: 'row', gap: spacing.sm },
  roundBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  decline: { backgroundColor: colors.dangerSoft },
  accept: { backgroundColor: colors.success },
  session: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sessionIcon: { width: 44, height: 44, borderRadius: radii.lg, alignItems: 'center', justifyContent: 'center' },
});
