import { router, useLocalSearchParams } from 'expo-router';
import { CalendarCheck, CheckCircle2, CreditCard, House, ShieldCheck, Video } from 'lucide-react-native';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { DemoBadge, EmptyState, InlineMessage } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { SlotPicker } from '@/components/SlotPicker';
import { useResponsive } from '@/components/useResponsive';
import type { Mode, Slot } from '@/data/types';
import { newId, openSlotsFor } from '@/features/bookings/rules';
import { classBandForGrade, GRADES, parseGrade, type Grade } from '@/features/learn/tamil-nadu';
import { dateKeyOf, formatDate, formatTime } from '@/features/schedule/time';
import { useAppStore } from '@/features/store/AppStore';
import { formatInr, modeLabel } from '@/features/tutors/filter';
import { colors, radii, spacing, type } from '@/theme';
import { PopIn } from '@/components/motion';

export default function BookSession() {
  const { tutorId, slot: preselect, grade: requestedGrade, subject: requestedSubject } = useLocalSearchParams<{ tutorId: string; slot?: string; grade?: string; subject?: string }>();
  const { snapshot: s, book } = useAppStore();
  const { isWide } = useResponsive();
  const tutor = s.tutors.find((t) => t.id === tutorId);
  const slots = useMemo(() => (tutor ? openSlotsFor(s, tutor.id) : []), [s, tutor]);
  const initial = slots.find((x) => x.id === preselect) ?? null;
  const [date, setDate] = useState<string | null>(initial ? dateKeyOf(initial.start) : slots[0] ? dateKeyOf(slots[0].start) : null);
  const [slot, setSlot] = useState<Slot | null>(initial);
  const [mode, setMode] = useState<Mode>(tutor?.modes[0] ?? 'online');
  const [subject, setSubject] = useState<string>(() => tutor?.subjects.find((value) => value === requestedSubject) ?? tutor?.subjects.find((value) => s.profile?.subjects.includes(value)) ?? tutor?.subjects[0] ?? '');
  const tutorGrades = GRADES.filter((value) => tutor?.classes.includes(classBandForGrade(value)));
  const [grade, setGrade] = useState<Grade | undefined>(() => {
    const preferred = parseGrade(requestedGrade) ?? parseGrade(s.profile?.classOrQualification);
    return preferred && tutorGrades.includes(preferred) ? preferred : tutorGrades[0];
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const requestId = useRef(newId('bk'));

  if (!tutor) return <Screen header={<AppHeader title="Book a Session" fallbackHref="/tutors" />}><EmptyState title="Tutor not found" /></Screen>;
  const price = tutor.price[mode] ?? 0;
  const confirmed = confirmedId ? s.bookings.find((b) => b.id === confirmedId) : undefined;

  const pay = async () => {
    if (busy || !slot) return;
    setBusy(true);
    setError(null);
    try {
      await new Promise((r) => setTimeout(r, 700)); // simulated demo payment
      const id = await book({ tutorId: tutor.id, slotId: slot.id, mode, subject, grade }, requestId.current);
      setConfirmedId(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed. Please try again.');
      setSlot(null);
      requestId.current = newId('bk');
    } finally {
      setBusy(false);
    }
  };

  if (confirmed) {
    return (
      <Screen testID="screen-booking-confirmed" maxWidth={620} header={<AppHeader title="Booking" back={false} />}>
        <Card style={styles.success}>
          <PopIn style={styles.successIcon}><CheckCircle2 size={56} color={colors.white} /></PopIn>
          <Text style={[type.display, { textAlign: 'center' }]} testID="session-confirmed">Session Confirmed!</Text>
          <Text style={[type.body, { textAlign: 'center', color: colors.textMuted }]}>Your {confirmed.subject} session with {tutor.name} is booked.</Text>
          <View style={styles.receipt}>
            <Row k="Date" v={formatDate(confirmed.start)} />
            <Row k="Time" v={`${formatTime(confirmed.start)} IST · ${confirmed.durationMin} min`} />
            <Row k="Mode" v={modeLabel(confirmed.mode)} />
            <Row k="Paid" v={`${formatInr(confirmed.priceInr)} (demo)`} />
          </View>
          <Button label="Go to My Bookings" icon={CalendarCheck} onPress={() => router.replace('/bookings')} style={{ alignSelf: 'stretch' }} testID="go-bookings" />
          {confirmed.mode === 'online' ? <Button label="Open demo classroom" icon={Video} variant="secondary" onPress={() => router.replace(`/classroom/${confirmed.id}`)} style={{ alignSelf: 'stretch' }} testID="open-classroom" /> : null}
        </Card>
      </Screen>
    );
  }

  const summary = (
    <Card style={{ gap: spacing.md }}>
      <View style={styles.tutorRow}>
        <Avatar portrait={tutor.portrait} name={tutor.name} size={52} />
        <View style={{ flex: 1 }}>
          <Text style={type.subheading}>{tutor.name}</Text>
          <Text style={type.caption}>{tutor.qualification}</Text>
        </View>
      </View>
      <Text style={type.label}>Subject</Text>
      <View style={styles.wrap}>{tutor.subjects.map((x) => <Chip key={x} label={x} selected={subject === x} onPress={() => setSubject(x)} />)}</View>
      {tutorGrades.length ? (
        <>
          <Text style={type.label}>Learner’s class</Text>
          <View style={styles.wrap}>
            {tutorGrades.map((value) => <Chip key={value} label={`Class ${value}`} selected={grade === value} onPress={() => setGrade(value)} testID={`book-grade-${value}`} />)}
          </View>
        </>
      ) : null}
      <Text style={type.label}>Delivery mode</Text>
      <View style={styles.wrap}>
        {tutor.modes.map((m) => <Chip key={m} label={`${modeLabel(m)} · ${formatInr(tutor.price[m] ?? 0)}`} icon={m === 'online' ? Video : House} selected={mode === m} onPress={() => setMode(m)} testID={`book-mode-${m}`} />)}
      </View>
      <View style={styles.total}>
        <View>
          <Text style={type.caption}>Session fee (60 min)</Text>
          <Text style={type.title} testID="price">{formatInr(price)}</Text>
        </View>
        <DemoBadge label="Demo payment" tone="amber" />
      </View>
      <View style={styles.secure}>
        <ShieldCheck size={16} color={colors.success} />
        <Text style={[type.caption, { flex: 1 }]}>Demo payment — no card or UPI details are collected and no money moves.</Text>
      </View>
      {slot ? <Text style={type.bodyStrong} testID="selected-slot">Selected: {formatDate(slot.start)}, {formatTime(slot.start)} IST</Text> : <Text style={type.caption}>Pick an available time to continue.</Text>}
      {error ? <InlineMessage text={error} /> : null}
    </Card>
  );

  const calendar = (
    <Card>
      <SlotPicker slots={slots} selectedDate={date} selectedSlotId={slot?.id ?? null} onSelectDate={(d) => { setDate(d); setSlot(null); setError(null); }} onSelectSlot={(x) => { setSlot(x); setError(null); }} />
    </Card>
  );

  return (
    <Screen
      testID="screen-book"
      header={<AppHeader title="Book a Session" subtitle={`with ${tutor.name}`} fallbackHref={`/tutors/${tutor.id}`} />}
      footer={<Button label={slot ? `Pay ${formatInr(price)} & Confirm` : 'Pay & Confirm'} icon={CreditCard} onPress={pay} disabled={!slot} loading={busy} testID="pay-confirm" />}
    >
      {isWide ? (
        <View style={styles.wide}><View style={{ flex: 1.2 }}>{calendar}</View><View style={{ flex: 1 }}>{summary}</View></View>
      ) : (
        <>{calendar}{summary}</>
      )}
    </Screen>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <View style={styles.row}><Text style={type.caption}>{k}</Text><Text style={type.bodyStrong}>{v}</Text></View>
  );
}

const styles = StyleSheet.create({
  wide: { flexDirection: 'row', gap: spacing.xl, alignItems: 'flex-start' },
  tutorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  total: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md, borderRadius: radii.lg, backgroundColor: colors.lavender },
  secure: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  success: { alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.xxxl },
  successIcon: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' },
  receipt: { alignSelf: 'stretch', gap: spacing.sm, padding: spacing.lg, borderRadius: radii.lg, backgroundColor: colors.surfaceAlt },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
});
