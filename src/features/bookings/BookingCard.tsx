import { router } from 'expo-router';
import { CalendarClock, CheckCircle2, ChevronDown, ChevronUp, House, Star, Video, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DemoBadge } from '@/components/Feedback';
import { StatusPill } from '@/components/StatusPill';
import type { Booking, Review, Tutor } from '@/data/types';
import { formatDate, formatTime } from '@/features/schedule/time';
import { formatInr, modeLabel } from '@/features/tutors/filter';
import { colors, radii, spacing, type } from '@/theme';

interface Props {
  booking: Booking;
  tutor: Tutor;
  review?: Review;
  onReschedule?: () => void;
  onCancel?: () => void;
  onComplete?: () => void;
  completing?: boolean;
}

export function BookingCard({ booking, tutor, review, onReschedule, onCancel, onComplete, completing }: Props) {
  const [open, setOpen] = useState(false);
  const upcoming = booking.status === 'upcoming';
  const ModeIcon = booking.mode === 'online' ? Video : House;
  return (
    <Card style={styles.card} testID={`booking-${booking.id}`}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityLabel={`${tutor.name}, ${booking.subject}, ${formatDate(booking.start)} at ${formatTime(booking.start)}. ${open ? 'Hide' : 'Show'} details`} style={styles.top}>
        <Avatar portrait={tutor.portrait} name={tutor.name} size={56} />
        <View style={styles.info}>
          <Text style={type.subheading} numberOfLines={1}>{tutor.name}</Text>
          <Text style={[type.caption, { color: colors.primary }]}>{booking.subject} · {tutor.qualification}</Text>
          <View style={styles.when}>
            <CalendarClock size={15} color={colors.textMuted} />
            <Text style={type.bodyStrong}>{formatDate(booking.start)}</Text>
          </View>
          <Text style={type.body}>{formatTime(booking.start)} IST · {booking.durationMin} min</Text>
        </View>
        <View style={styles.side}>
          <StatusPill status={booking.status} />
          {open ? <ChevronUp size={20} color={colors.textSubtle} /> : <ChevronDown size={20} color={colors.textSubtle} />}
        </View>
      </Pressable>

      <View style={styles.modeRow}>
        <View style={styles.modePill}><ModeIcon size={15} color={colors.primaryDeep} /><Text style={[type.tiny, { color: colors.primaryDeep }]}>{modeLabel(booking.mode).toUpperCase()}</Text></View>
        <Text style={type.label}>{formatInr(booking.priceInr)}</Text>
      </View>

      {open ? (
        <Animated.View entering={FadeInDown.duration(260).reduceMotion(ReduceMotion.System)} style={styles.details} testID={`booking-details-${booking.id}`}>
          <Text style={type.caption}>Booking ID: {booking.id}</Text>
          <Text style={type.caption}>Delivery: {booking.mode === 'online' ? 'Demo classroom (in app)' : `Home visit · tutor travels ${tutor.distanceKm} km`}</Text>
          <Text style={type.caption}>Payment: {formatInr(booking.priceInr)} · Demo payment (no money moved)</Text>
          {upcoming && booking.mode === 'home' && onComplete ? (
            <View style={{ gap: spacing.sm }}>
              <DemoBadge label="Demo action" tone="amber" />
              <Button label="Mark home visit completed" icon={CheckCircle2} variant="secondary" onPress={onComplete} loading={completing} testID={`complete-${booking.id}`} />
            </View>
          ) : null}
        </Animated.View>
      ) : null}

      {upcoming ? (
        <View style={styles.actions}>
          {booking.mode === 'online' ? (
            <Button label="Join class" icon={Video} onPress={() => router.push(`/classroom/${booking.id}`)} style={styles.full} testID={`join-${booking.id}`} />
          ) : null}
          <Button label="Reschedule" icon={CalendarClock} variant="secondary" onPress={onReschedule} compact style={styles.flex} testID={`reschedule-${booking.id}`} />
          <Button label="Cancel" icon={X} variant="secondary" onPress={onCancel} compact style={[styles.flex, styles.cancel]} testID={`cancel-${booking.id}`} />
        </View>
      ) : booking.status === 'completed' ? (
        review ? (
          <View style={styles.reviewed} accessibilityLabel={`You rated this session ${review.rating} stars`}>
            <Star size={16} color={colors.star} fill={colors.star} />
            <Text style={type.bodyStrong}>You rated {review.rating}/5</Text>
          </View>
        ) : (
          <Button label="Leave a review" icon={Star} variant="secondary" onPress={() => router.push(`/review/${booking.id}`)} testID={`review-${booking.id}`} />
        )
      ) : (
        <Text style={[type.caption, { color: colors.danger }]}>Cancelled — the time slot was released.</Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  top: { flexDirection: 'row', gap: spacing.md },
  info: { flex: 1, gap: 2 },
  when: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.xs },
  side: { alignItems: 'flex-end', justifyContent: 'space-between' },
  modeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modePill: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center', backgroundColor: colors.lavender, paddingHorizontal: spacing.sm, paddingVertical: 5, borderRadius: radii.pill },
  details: { gap: spacing.xs, padding: spacing.md, backgroundColor: colors.surfaceAlt, borderRadius: radii.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  flex: { flexGrow: 1, flexBasis: 120 },
  full: { flexBasis: '100%' },
  cancel: { backgroundColor: colors.dangerSoft, borderColor: '#FECACA' },
  reviewed: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
