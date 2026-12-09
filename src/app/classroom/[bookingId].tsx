import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView, type VideoPlayer } from 'expo-video';
import { Mic, MicOff, Pause, PhoneOff, Play, Video as VideoIcon, VideoOff, Volume2, VolumeX, type LucideIcon } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DemoBadge, EmptyState, InlineMessage } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { useResponsive } from '@/components/useResponsive';
import { lessonVideo } from '@/data/portraits';
import { formatDateTime } from '@/features/schedule/time';
import { useAppStore } from '@/features/store/AppStore';
import { TutorPanel } from '@/features/tutor/TutorPanel';
import { colors, radii, shadow, spacing, type } from '@/theme';

function setPlayerMuted(p: VideoPlayer, muted: boolean) {
  p.muted = muted;
}

function Control({ on, onPress, label, onIcon: OnIcon, offIcon: OffIcon, testID }: { on: boolean; onPress: () => void; label: string; onIcon: LucideIcon; offIcon: LucideIcon; testID: string }) {
  const Icon = on ? OnIcon : OffIcon;
  return (
    <Pressable onPress={onPress} accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={label} testID={testID} style={styles.ctrlWrap}>
      <View style={[styles.ctrl, !on && styles.ctrlOff]}><Icon size={26} color={on ? colors.primaryDeep : colors.white} /></View>
      <Text style={type.tiny}>{label === 'Lesson' ? (on ? 'Pause lesson' : 'Play lesson') : `${label} ${on ? 'on' : 'off'}`}</Text>
    </Pressable>
  );
}

export default function Classroom() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const { snapshot: s, complete } = useAppStore();
  const { isWide } = useResponsive();
  const booking = s.bookings.find((b) => b.id === bookingId);
  const tutor = booking ? s.tutors.find((t) => t.id === booking.tutorId) : undefined;
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [ending, setEnding] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const live = booking?.status === 'upcoming' && booking.mode === 'online';

  const [lessonPlaying, setLessonPlaying] = useState(true);
  const [videoSound, setVideoSound] = useState(false);
  const [stopSignal, setStopSignal] = useState(0);
  const player = useVideoPlayer(lessonVideo, (p) => {
    p.loop = true;
    p.muted = true;
  });

  // Start once the view is attached (web ignores play() before the <video> element exists).
  useEffect(() => {
    if (!lessonPlaying) return;
    const sub = player.addListener('statusChange', ({ status }) => {
      if (status === 'readyToPlay') player.play();
    });
    const t = setTimeout(() => player.play(), 250);
    return () => {
      sub.remove();
      clearTimeout(t);
    };
  }, [player, lessonPlaying]);

  /** Browsers only allow audio after a tap, so the lesson starts muted with a clear sound button. */
  const toggleVideoSound = () => {
    const on = !videoSound;
    setPlayerMuted(player, !on);
    if (on && !lessonPlaying) {
      player.play();
      setLessonPlaying(true);
    }
    setVideoSound(on);
  };

  /** Pause the lesson video when the live tutor starts talking, so two voices never overlap. */
  const onTutorStart = () => {
    player.pause();
    setPlayerMuted(player, true);
    setVideoSound(false);
    setLessonPlaying(false);
  };

  const toggleLesson = () => {
    if (lessonPlaying) player.pause();
    else player.play();
    setLessonPlaying((v) => !v);
  };

  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setSeconds((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [live]);

  if (!booking || !tutor) return <Screen header={<AppHeader title="Classroom" fallbackHref="/bookings" />}><EmptyState title="Booking not found" /></Screen>;
  if (!live) {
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

  const end = async () => {
    if (ending) return;
    setEnding(true);
    try {
      player.pause();
      setStopSignal((n) => n + 1);
      await complete(booking.id);
      setConfirm(false);
      router.replace(`/review/${booking.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not end the class.');
      setEnding(false);
      setConfirm(false);
    }
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  const me = s.profile;

  const stage = (
    <View style={styles.stage} testID="lesson-stage">
      <VideoView player={player} style={styles.video} contentFit="contain" nativeControls={false} accessibilityLabel={`Lesson video: ${booking.subject} with ${tutor.name}`} />
      <Pressable onPress={toggleVideoSound} accessibilityRole="button" accessibilityLabel={videoSound ? 'Mute lesson sound' : 'Turn on lesson sound'} testID="video-sound" style={[styles.soundBtn, !videoSound && styles.soundBtnOff]}>
        {videoSound ? <Volume2 size={18} color={colors.white} /> : <VolumeX size={18} color={colors.white} />}
        <Text style={[type.tiny, { color: colors.white }]}>{videoSound ? 'Sound on' : 'Tap for sound'}</Text>
      </Pressable>
      <View style={styles.liveTag}><View style={styles.liveDot} /><Text style={[type.tiny, { color: colors.white }]}>LIVE · {mm}:{ss}</Text></View>
      <View style={styles.tutorTag}><Avatar portrait={tutor.portrait} name={tutor.name} size={28} /><Text style={[type.tiny, { color: colors.white }]}>{tutor.name}</Text></View>
      <View style={styles.preview} testID="participant-preview">
        {cam ? (
          <Avatar uri={me?.photoUri} portrait={me?.role === 'student' ? 'student-kavin' : 'parent-anitha'} name={me?.name ?? 'You'} size={52} />
        ) : (
          <VideoOff size={28} color={colors.lavender} />
        )}
        <Text style={[type.tiny, { color: colors.white }]}>You {mic ? '' : '· muted'}</Text>
      </View>
    </View>
  );

  const panel = (
    <View style={{ gap: spacing.md }}>
      <View style={styles.infoRow}>
        <View style={{ flex: 1 }}>
          <Text style={type.heading}>{booking.subject} · Adding Fractions</Text>
          <Text style={type.caption}>{formatDateTime(booking.start)}</Text>
        </View>
        <DemoBadge label="Demo classroom" tone="amber" />
      </View>
      <Text style={[type.caption]}>Bundled lesson video with simulated call controls. Live multi-device calls are a future integration.</Text>
      <TutorPanel
        tutorName={tutor.name}
        tutorPortrait={tutor.portrait}
        learnerPortrait={me?.role === 'student' ? 'student-kavin' : 'parent-anitha'}
        learnerPhoto={me?.photoUri ?? null}
        onStart={onTutorStart}
        stopSignal={stopSignal}
      />
      <View style={styles.controls}>
        <Control on={mic} onPress={() => setMic((v) => !v)} label="Mic" onIcon={Mic} offIcon={MicOff} testID="toggle-mic" />
        <Control on={cam} onPress={() => setCam((v) => !v)} label="Camera" onIcon={VideoIcon} offIcon={VideoOff} testID="toggle-camera" />
        <Control on={lessonPlaying} onPress={toggleLesson} label="Lesson" onIcon={Pause} offIcon={Play} testID="toggle-lesson" />
      </View>
      {error ? <InlineMessage text={error} /> : null}
      <Button label="End Call" icon={PhoneOff} variant="danger" onPress={() => setConfirm(true)} loading={ending} testID="end-call" />
      <View style={styles.people} accessibilityLabel="Participants">
        <Text style={type.label}>Participants (2)</Text>
        <View style={styles.person}>
          <Avatar portrait={tutor.portrait} name={tutor.name} size={36} online />
          <View style={{ flex: 1 }}><Text style={type.bodyStrong}>{tutor.name}</Text><Text style={type.caption}>Tutor · presenting lesson</Text></View>
          <Mic size={18} color={colors.success} />
        </View>
        <View style={styles.person}>
          <Avatar uri={me?.photoUri} portrait={me?.role === 'student' ? 'student-kavin' : 'parent-anitha'} name={me?.name ?? 'You'} size={36} online />
          <View style={{ flex: 1 }}><Text style={type.bodyStrong}>{me?.name ?? 'You'} (You)</Text><Text style={type.caption}>{cam ? 'Camera on' : 'Camera off'}</Text></View>
          {mic ? <Mic size={18} color={colors.success} /> : <MicOff size={18} color={colors.danger} />}
        </View>
      </View>
    </View>
  );

  return (
    <Screen testID="screen-classroom" header={<AppHeader title="Join & Learn" subtitle={`Live with ${tutor.name}`} fallbackHref="/bookings" />}>
      {isWide ? (
        <View style={styles.wide}><View style={{ flex: 2 }}>{stage}</View><View style={{ flex: 1 }}>{panel}</View></View>
      ) : (
        <>{stage}{panel}</>
      )}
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
  wide: { flexDirection: 'row', gap: spacing.xl, alignItems: 'flex-start' },
  stage: { width: '100%', aspectRatio: 16 / 10, borderRadius: radii.xxl, overflow: 'hidden', backgroundColor: '#1B1230', ...shadow.raised },
  video: { flex: 1 },
  liveTag: { position: 'absolute', bottom: spacing.md, right: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radii.pill },
  soundBtn: { position: 'absolute', top: spacing.sm, left: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: 'rgba(22,163,74,0.9)', paddingHorizontal: spacing.md, minHeight: 36, borderRadius: radii.pill },
  soundBtnOff: { backgroundColor: 'rgba(0,0,0,0.65)' },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444' },
  tutorTag: { position: 'absolute', bottom: spacing.md, left: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: 'rgba(0,0,0,0.55)', paddingRight: spacing.sm, padding: 3, borderRadius: radii.pill },
  preview: { position: 'absolute', right: spacing.sm, top: spacing.sm, width: 84, height: 96, borderRadius: radii.lg, backgroundColor: colors.primaryDeep, alignItems: 'center', justifyContent: 'center', gap: spacing.xs, borderWidth: 2, borderColor: colors.white },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  controls: { flexDirection: 'row', gap: spacing.lg, justifyContent: 'center' },
  ctrlWrap: { alignItems: 'center', gap: spacing.xs, minWidth: 84 },
  ctrl: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  ctrlOff: { backgroundColor: colors.textMuted },
  people: { gap: spacing.sm, padding: spacing.md, borderRadius: radii.xl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  person: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
