import { router, useLocalSearchParams } from 'expo-router';
import { CheckCircle2, House, Send, Star } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState, InlineMessage } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { StarRating } from '@/components/StarRating';
import { TextField } from '@/components/TextField';
import { formatDateTime } from '@/features/schedule/time';
import { useAppStore } from '@/features/store/AppStore';
import { colors, spacing, type } from '@/theme';
import { PopIn } from '@/components/motion';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

export default function Review() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const { snapshot: s, review } = useAppStore();
  const booking = s.bookings.find((b) => b.id === bookingId);
  const tutor = booking ? s.tutors.find((t) => t.id === booking.tutorId) : undefined;
  const existing = booking ? s.reviews.find((r) => r.bookingId === booking.id) : undefined;
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!booking || !tutor) return <Screen header={<AppHeader title="Rate & Review" fallbackHref="/bookings" />}><EmptyState title="Booking not found" /></Screen>;
  if (booking.status !== 'completed') {
    return <Screen header={<AppHeader title="Rate & Review" fallbackHref="/bookings" />}><EmptyState title="Session not completed yet" message="You can review a tutor after the session ends." action={<Button label="My Bookings" onPress={() => router.replace('/bookings')} />} /></Screen>;
  }

  const submit = async () => {
    if (busy || existing) return;
    if (rating < 1) {
      setError('Please tap a star to rate the session.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await review({ bookingId: booking.id, rating, text });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit review.');
    } finally {
      setBusy(false);
    }
  };

  const done = submitted || !!existing;

  return (
    <Screen testID="screen-review" maxWidth={620} header={<AppHeader title="Rate & Review" fallbackHref="/bookings" />}>
      <Card style={styles.card}>
        <PopIn style={styles.success}><CheckCircle2 size={52} color={colors.white} /></PopIn>
        <Text style={[type.display, styles.center]} testID="session-completed">Session Completed!</Text>
        <View style={styles.tutor}>
          <Avatar portrait={tutor.portrait} name={tutor.name} size={44} />
          <View>
            <Text style={type.subheading}>{booking.subject} with {tutor.name}</Text>
            <Text style={type.caption}>{formatDateTime(booking.start)}</Text>
          </View>
        </View>

        {done ? (
          <View style={{ gap: spacing.md, alignSelf: 'stretch' }} testID="review-done">
            <InlineMessage tone="success" text={submitted ? 'Thank you! Your review is now on the tutor’s profile.' : 'You have already reviewed this session.'} />
            <StarRating value={existing?.rating ?? rating} size={28} />
            <Button label={`See ${tutor.name.split(' ')[0]}’s reviews`} icon={Star} onPress={() => router.replace({ pathname: '/tutors/[tutorId]', params: { tutorId: tutor.id, tab: 'reviews' } })} testID="view-reviews" />
            <Button label="Back to Home" icon={House} variant="secondary" onPress={() => router.replace('/home')} />
          </View>
        ) : (
          <View style={{ gap: spacing.md, alignSelf: 'stretch' }}>
            <Text style={[type.heading, styles.center]}>How was your session?</Text>
            <StarRating value={rating} onChange={(n) => { setRating(n); setError(null); }} size={40} />
            <Text style={[type.bodyStrong, styles.center, { color: colors.primary, minHeight: 22 }]}>{LABELS[rating]}</Text>
            <TextField label="Write a review" placeholder="Share what went well (optional)" value={text} onChangeText={setText} multiline maxLength={500} hint={`${text.length}/500`} testID="review-text" />
            {error ? <InlineMessage text={error} /> : null}
            <Button label="Submit" icon={Send} onPress={submit} loading={busy} testID="submit-review" />
          </View>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.xxl },
  success: { width: 92, height: 92, borderRadius: 46, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  tutor: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
