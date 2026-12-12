import { useEvent } from 'expo';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView, type VideoPlayer } from 'expo-video';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react-native';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState, InlineMessage } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { useResponsive } from '@/components/useResponsive';
import { lessonForSubject } from '@/data/lessons';
import type { Booking, Profile, Tutor } from '@/data/types';
import { isSubject, subjectLabel } from '@/features/learn/subjects';
import { parseGrade, practiceTopic } from '@/features/learn/tamil-nadu';
import { useAppStore } from '@/features/store/AppStore';
import { SourceLink } from '@/features/tutor/SourceLink';
import { TutorPanel } from '@/features/tutor/TutorPanel';
import { colors, radii, spacing, type } from '@/theme';

function toggleLessonMute(player: VideoPlayer) {
  player.muted = !player.muted;
}

export default function Classroom() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const { snapshot, complete } = useAppStore();
  const booking = snapshot.bookings.find((item) => item.id === bookingId);
  const tutor = booking && snapshot.tutors.find((item) => item.id === booking.tutorId);

  if (!booking || !tutor) return <Screen header={<AppHeader title="Classroom" fallbackHref="/bookings" />}><EmptyState title="Booking not found" /></Screen>;
  if (booking.status !== 'upcoming' || booking.mode !== 'online') {
    return (
      <Screen header={<AppHeader title="Classroom" fallbackHref="/bookings" />}>
        <EmptyState
          title={booking.status === 'completed' ? 'This class has ended' : booking.status === 'cancelled' ? 'This booking was cancelled' : 'Home visit booking'}
          message={booking.mode === 'home' ? 'Home visits happen in person. Mark it completed from booking details.' : 'Open My Bookings to see your sessions.'}
          action={<Button label="My Bookings" onPress={() => router.replace('/bookings')} />}
        />
      </Screen>
    );
  }

  return <DemoClassroom key={booking.id} booking={booking} tutor={tutor} profile={snapshot.profile} onComplete={() => complete(booking.id)} />;
}

function DemoClassroom({ booking, tutor, profile, onComplete }: { booking: Booking; tutor: Tutor; profile: Profile | null; onComplete: () => Promise<void> }) {
  const { isWide } = useResponsive();
  const lesson = lessonForSubject(booking.subject);
  const grade = parseGrade(booking.grade) ?? parseGrade(profile?.classOrQualification);
  const focus = grade && isSubject(booking.subject) ? practiceTopic(grade, booking.subject) : undefined;
  const player = useVideoPlayer(lesson?.video ?? null);
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { muted } = useEvent(player, 'mutedChange', { muted: player.muted });
  const [started, setStarted] = useState(false);
  const [stopSignal, setStopSignal] = useState(0);
  const [ending, setEnding] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playLesson = () => {
    setStopSignal((value) => value + 1);
    if (player.duration > 0 && player.currentTime >= player.duration) player.replay();
    else player.play();
    setStarted(true);
  };

  const togglePlayback = () => {
    if (isPlaying) {
      player.pause();
    } else {
      playLesson();
    }
  };

  const end = async () => {
    if (ending) return;
    setEnding(true);
    try {
      player.pause();
      setStopSignal((value) => value + 1);
      await onComplete();
      router.replace(`/review/${booking.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not end the class.');
      setEnding(false);
      setConfirm(false);
    }
  };

  return (
    <Screen testID="screen-classroom" header={<AppHeader title="Demo classroom" fallbackHref="/bookings" />}>
      <View style={[styles.layout, isWide && styles.wide]}>
        <View style={[styles.lessonColumn, isWide && styles.lessonWide]}>
          {grade && focus ? (
            <Card style={styles.lessonHeading} testID="classroom-practice">
              <Text style={type.label}>Class {grade} practice</Text>
              <Text style={type.subheading}>{focus[0]}</Text>
              <Button label="Open class topic" compact variant="secondary" onPress={() => router.push({ pathname: '/learn/[subject]', params: { subject: booking.subject, grade: String(grade) } })} />
            </Card>
          ) : null}
          <Card style={styles.lessonCard}>
            <View style={styles.lessonHeading}>
              <Text style={styles.subject}>{subjectLabel(booking.subject)}{grade ? ` · Class ${grade}` : ''}</Text>
              <Text style={type.heading} testID="lesson-title">{lesson?.title ?? 'Recorded lesson'}</Text>
              {lesson ? <Text style={type.caption}>Recorded lesson · {lesson.language} narration{focus ? ' · Subject refresher' : ''}</Text> : null}
            </View>
            {lesson ? (
              <>
                <View style={styles.stage} testID="lesson-stage">
                  <VideoView player={player} style={[StyleSheet.absoluteFill, styles.media]} contentFit="contain" nativeControls={false} accessibilityLabel={`${booking.subject} lesson video`} />
                  {!started ? <Image source={lesson.poster} resizeMode="contain" style={[StyleSheet.absoluteFill, styles.media]} accessible={false} /> : null}
                </View>
                {status === 'error' ? (
                  <InlineMessage text="The lesson video couldn’t load. You can still ask the tutor about this subject." />
                ) : (
                  <View style={styles.toolbar}>
                    <Button
                      label={isPlaying ? 'Pause lesson' : 'Play lesson'}
                      icon={isPlaying ? Pause : Play}
                      onPress={togglePlayback}
                      testID="toggle-lesson"
                      compact
                    />
                    <Button
                      label={muted ? 'Unmute' : 'Mute'}
                      icon={muted ? VolumeX : Volume2}
                      onPress={() => toggleLessonMute(player)}
                      variant="secondary"
                      testID="video-sound"
                      compact
                    />
                  </View>
                )}
                <SourceLink {...lesson.source} testID="lesson-source" />
              </>
            ) : (
              <Text style={type.body}>A recorded lesson isn’t available for this subject yet. You can still ask the tutor a question.</Text>
            )}
          </Card>
        </View>
        <View style={[styles.tutorColumn, isWide && styles.tutorWide]}>
          <TutorPanel
            subject={booking.subject}
            tutorName={tutor.name}
            tutorPortrait={tutor.portrait}
            learnerPortrait={profile?.role === 'student' ? 'student-kavin' : 'parent-anitha'}
            learnerPhoto={profile?.photoUri ?? null}
            onInteraction={() => player.pause()}
            stopSignal={stopSignal}
          />
          {error ? <InlineMessage text={error} /> : null}
          <Button label="Finish class" variant="secondary" onPress={() => setConfirm(true)} loading={ending} testID="end-call" />
        </View>
      </View>
      <ConfirmDialog
        visible={confirm}
        title="End this class?"
        message="The session will be marked completed and you can rate the tutor."
        confirmLabel="End class"
        cancelLabel="Stay"
        destructive
        busy={ending}
        onConfirm={end}
        onCancel={() => setConfirm(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  layout: { gap: spacing.lg },
  wide: { flexDirection: 'row', alignItems: 'flex-start' },
  lessonColumn: { gap: spacing.md },
  lessonWide: { flex: 3, minWidth: 0 },
  tutorColumn: { gap: spacing.md },
  tutorWide: { flex: 2, minWidth: 0 },
  lessonCard: { gap: spacing.md },
  lessonHeading: { gap: spacing.xs },
  subject: { ...type.label, color: colors.primaryDeep },
  stage: { width: '100%', aspectRatio: 16 / 9, overflow: 'hidden', borderRadius: radii.lg, backgroundColor: colors.surfaceAlt },
  media: { width: '100%', height: '100%' },
  toolbar: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs },
});
