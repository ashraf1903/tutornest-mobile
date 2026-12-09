import { router } from 'expo-router';
import { CalendarX2, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Card } from '@/components/Card';
import { DemoBadge, EmptyState, InlineMessage } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { SegmentedTabs } from '@/components/SegmentedTabs';
import { useResponsive } from '@/components/useResponsive';
import type { Booking } from '@/data/types';
import { BookingCard } from '@/features/bookings/BookingCard';
import { RescheduleSheet } from '@/features/bookings/RescheduleSheet';
import { sortHistory, sortUpcoming } from '@/features/bookings/rules';
import { formatDateTime } from '@/features/schedule/time';
import { useAppStore } from '@/features/store/AppStore';
import { modeLabel } from '@/features/tutors/filter';
import { spacing, type } from '@/theme';
import { Reveal } from '@/components/motion';

type Tab = 'upcoming' | 'completed';

export default function Bookings() {
  const { snapshot: s, cancel, complete } = useAppStore();
  const { columns } = useResponsive();
  const [tab, setTab] = useState<Tab>('upcoming');
  const [toCancel, setToCancel] = useState<Booking | null>(null);
  const [toMove, setToMove] = useState<Booking | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const upcoming = useMemo(() => sortUpcoming(s.bookings), [s.bookings]);
  const history = useMemo(() => sortHistory(s.bookings), [s.bookings]);
  const list = tab === 'upcoming' ? upcoming : history;
  const learnerLabel = s.profile?.role === 'student' ? 'My Classes' : 'My Bookings';

  const doCancel = async () => {
    if (!toCancel || busy) return;
    setBusy(toCancel.id);
    try {
      await cancel(toCancel.id);
      setNotice({ tone: 'success', text: `Booking cancelled. The ${formatDateTime(toCancel.start)} slot is free again.` });
    } catch (err) {
      setNotice({ tone: 'error', text: err instanceof Error ? err.message : 'Could not cancel.' });
    } finally {
      setBusy(null);
      setToCancel(null);
    }
  };

  const doComplete = async (b: Booking) => {
    if (busy) return;
    setBusy(b.id);
    try {
      await complete(b.id);
      router.push(`/review/${b.id}`);
    } catch (err) {
      setNotice({ tone: 'error', text: err instanceof Error ? err.message : 'Could not complete.' });
    } finally {
      setBusy(null);
    }
  };

  if (s.profile?.role === 'tutor') {
    const sessions = [...s.teachingSessions].sort((a, b) => a.start.localeCompare(b.start));
    return (
      <Screen testID="screen-bookings" header={<AppHeader title="Teaching Schedule" subtitle="Your upcoming sessions" back={false} />}>
        <DemoBadge label="Demo data" />
        {sessions.map((t) => (
          <Card key={t.id} style={{ gap: spacing.xs }} testID={`schedule-${t.id}`}>
            <Text style={type.subheading}>{t.className} {t.subject} · {t.studentName}</Text>
            <Text style={type.body}>{formatDateTime(t.start)} · {t.durationMin} min</Text>
            <Text style={type.caption}>{modeLabel(t.mode)}</Text>
          </Card>
        ))}
      </Screen>
    );
  }

  return (
    <Screen testID="screen-bookings" header={<AppHeader title={learnerLabel} subtitle="Manage sessions, reschedule or cancel" back={false} />}>
      <SegmentedTabs<Tab>
        tabs={[{ value: 'upcoming', label: 'Upcoming', count: upcoming.length }, { value: 'completed', label: 'Completed', count: history.length }]}
        value={tab}
        onChange={(t) => { setTab(t); setNotice(null); }}
        testIDPrefix="bookings-tab"
      />
      {notice ? <InlineMessage tone={notice.tone} text={notice.text} /> : null}
      {tab === 'completed' && history.length ? <Text style={type.caption}>Completed and cancelled sessions. Open a completed session to leave a review.</Text> : null}
      {list.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title={tab === 'upcoming' ? 'No upcoming sessions' : 'No past sessions yet'}
          message={tab === 'upcoming' ? 'Book a tutor to see your sessions here.' : 'Completed and cancelled sessions appear here.'}
          action={<Button label="Find a Tutor" icon={Search} onPress={() => router.push('/tutors')} />}
        />
      ) : (
        <View style={styles.grid}>
          {list.map((b, i) => {
            const tutor = s.tutors.find((t) => t.id === b.tutorId);
            if (!tutor) return null;
            return (
              <Reveal key={b.id} index={i} style={{ flexBasis: columns > 1 ? '50%' : '100%', padding: spacing.xs }}>
                <BookingCard
                  booking={b}
                  tutor={tutor}
                  review={s.reviews.find((r) => r.bookingId === b.id)}
                  onCancel={() => setToCancel(b)}
                  onReschedule={() => { setNotice(null); setToMove(b); }}
                  onComplete={() => doComplete(b)}
                  completing={busy === b.id}
                />
              </Reveal>
            );
          })}
        </View>
      )}

      <ConfirmDialog
        visible={!!toCancel}
        title="Cancel this booking?"
        message={toCancel ? `Your ${toCancel.subject} session on ${formatDateTime(toCancel.start)} will be cancelled and the slot released. Demo payment — nothing to refund.` : ''}
        confirmLabel="Yes, cancel"
        destructive
        busy={!!busy}
        onConfirm={doCancel}
        onCancel={() => setToCancel(null)}
      />
      <RescheduleSheet booking={toMove} onClose={() => setToMove(null)} onDone={(text) => { setToMove(null); setNotice({ tone: 'success', text }); }} />
    </Screen>
  );
}

const styles = StyleSheet.create({ grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -spacing.xs } });
