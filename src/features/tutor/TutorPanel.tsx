import { Keyboard, Mic, MicOff, SendHorizontal, Square, Volume2, VolumeX } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import type { PortraitKey } from '@/data/types';
import { colors, radii, spacing, touch, type } from '@/theme';
import { SourceLink } from './SourceLink';
import { useTutorConversation } from './useTutorConversation';
import Animated, { FadeInLeft, FadeInRight, ReduceMotion } from 'react-native-reanimated';
import { Pulse } from '@/components/motion';

interface Props {
  subject: string;
  tutorName: string;
  tutorPortrait: PortraitKey;
  learnerPortrait: PortraitKey;
  learnerPhoto: string | null;
  onInteraction?: () => void;
  stopSignal?: number;
}

export function TutorPanel({ subject, tutorName, tutorPortrait, learnerPortrait, learnerPhoto, onInteraction, stopSignal }: Props) {
  const first = tutorName.split(' ')[0];
  const t = useTutorConversation(first, subject);
  const [draft, setDraft] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const micUsable = t.micState !== 'denied' && t.micState !== 'unsupported';

  useEffect(() => {
    const id = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(id);
  }, [t.lines.length, t.interim]);

  const { stopAll } = t;
  useEffect(() => {
    if (stopSignal) stopAll();
  }, [stopSignal, stopAll]);

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    onInteraction?.();
    t.send(text);
  };

  if (!t.started) {
    return (
      <View style={styles.card} testID="tutor-panel">
        <View style={styles.headRow}>
          <Avatar portrait={tutorPortrait} name={tutorName} size={44} />
          <View style={{ flex: 1 }}>
            <Text style={type.subheading}>Talk with {first}</Text>
            <Text style={type.caption}>Ask by voice or text. Answers come from Wikipedia.</Text>
          </View>
        </View>
        <Button label={`Start talking with ${first}`} icon={Volume2} onPress={() => { onInteraction?.(); t.start(); }} testID="start-tutor" />
        <Text style={type.caption}>Turn your volume up. Your browser may ask to use the microphone — you can also type.</Text>
      </View>
    );
  }

  const statusText =
    t.status === 'speaking' ? `${first} is speaking…` : t.status === 'listening' ? 'Listening… speak now' : t.status === 'thinking' ? 'Checking Wikipedia…' : micUsable ? 'Tap the mic to talk, or type below' : 'Type your reply below';

  return (
    <View style={styles.card} testID="tutor-panel">
      <View style={styles.headRow}>
        <Avatar portrait={tutorPortrait} name={tutorName} size={40} />
        <View style={{ flex: 1 }}>
          <Text style={type.subheading}>Talk with {first}</Text>
          <View style={styles.statusRow} accessibilityLiveRegion="polite">
            {t.status === 'thinking' ? <ActivityIndicator size="small" color={colors.primary} /> : <View style={[styles.dot, t.status === 'listening' && styles.dotLive, t.status === 'speaking' && styles.dotSpeak]} />}
            <Text style={type.caption} testID="tutor-status">{statusText}</Text>
          </View>
        </View>
        {t.status === 'speaking' ? (
          <Pressable onPress={t.stopAll} accessibilityRole="button" accessibilityLabel="Stop speaking" style={styles.iconBtn} testID="tutor-stop">
            <Square size={18} color={colors.primaryDeep} />
          </Pressable>
        ) : null}
      </View>

      {t.voiceBlocked ? (
        <View style={styles.banner} testID="sound-blocked">
          <VolumeX size={18} color={colors.warning} />
          <Text style={[type.caption, styles.bannerText]}>Your browser blocked the tutor’s voice.</Text>
          <Button label="Enable sound" icon={Volume2} compact onPress={() => { onInteraction?.(); t.enableSound(); }} testID="enable-sound" />
        </View>
      ) : null}
      {!t.voiceSupported ? (
        <View style={styles.banner} testID="voice-unsupported">
          <VolumeX size={18} color={colors.warning} />
          <Text style={[type.caption, styles.bannerText]}>This browser can’t speak aloud. Read {first}’s replies below.</Text>
        </View>
      ) : null}
      {t.micState === 'denied' ? (
        <View style={styles.banner} testID="mic-denied">
          <MicOff size={18} color={colors.warning} />
          <Text style={[type.caption, styles.bannerText]}>Microphone access is blocked, so type your replies below. To talk instead, allow the mic in the browser’s address bar and reload.</Text>
        </View>
      ) : null}
      {t.micState === 'unsupported' ? (
        <View style={styles.banner} testID="mic-unsupported">
          <Keyboard size={18} color={colors.primary} />
          <Text style={[type.caption, styles.bannerText]}>
            {Platform.OS === 'web' ? 'Voice input isn’t available in this browser (use Chrome or Edge to talk). Type your replies below.' : 'Type your replies below. Tip: tap the 🎤 on your keyboard to speak instead of typing.'}
          </Text>
        </View>
      ) : null}
      {t.micState === 'no-speech' ? <Text style={[type.caption, { color: colors.warning }]}>I didn’t hear anything. Tap the mic and try again, or type.</Text> : null}
      {t.micState === 'network' ? <Text style={[type.caption, { color: colors.warning }]}>Speech recognition needs an internet connection. You can type instead.</Text> : null}

      <ScrollView ref={scroll} style={styles.transcript} contentContainerStyle={styles.transcriptInner} testID="tutor-transcript" nestedScrollEnabled>
        {t.lines.map((l) => {
          const tutor = l.from === 'tutor';
          return (
            <Animated.View key={l.id} entering={(tutor ? FadeInLeft : FadeInRight).duration(320).springify().damping(18).reduceMotion(ReduceMotion.System)} style={[styles.row, !tutor && styles.rowMine]}>
              {tutor ? <Avatar portrait={tutorPortrait} name={tutorName} size={28} /> : null}
              <View style={[styles.bubbleWrap, !tutor && { alignItems: 'flex-end' }]}>
                <View style={[styles.bubble, tutor ? styles.tutorBubble : styles.mineBubble, l.tone === 'error' && styles.errorBubble]} testID={tutor ? 'tutor-line' : 'learner-line'}>
                  <Text style={[type.body, { color: tutor ? colors.text : colors.white }]}>{l.text}</Text>
                </View>
                {l.sources?.map((s) => <SourceLink key={s.url} label={s.label} url={s.url} testID="source-link" />)}
              </View>
              {!tutor ? <Avatar uri={learnerPhoto} portrait={learnerPortrait} name="You" size={28} /> : null}
            </Animated.View>
          );
        })}
        {t.interim ? (
          <View style={[styles.row, styles.rowMine]}>
            <View style={[styles.bubble, styles.interimBubble]}><Text style={[type.body, { fontStyle: 'italic', color: colors.textMuted }]}>{t.interim}…</Text></View>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.composer}>
        {micUsable ? (
          <Pressable
            onPress={t.status === 'listening' ? t.stopAll : () => { onInteraction?.(); t.listen(); }}
            accessibilityRole="button"
            accessibilityLabel={t.status === 'listening' ? 'Stop listening' : 'Talk to the tutor'}
            testID="tutor-mic"
            style={[styles.mic, t.status === 'listening' && styles.micLive]}
          >
            <Pulse active={t.status === 'listening'} size={touch.min} />
            <Mic size={22} color={t.status === 'listening' ? colors.white : colors.primary} />
          </Pressable>
        ) : null}
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={t.learnerName ? 'Ask a question…' : 'Type your name…'}
          placeholderTextColor={colors.textSubtle}
          style={[type.body, styles.input]}
          onSubmitEditing={submit}
          returnKeyType="send"
          accessibilityLabel="Message to tutor"
          testID="tutor-input"
        />
        <Pressable onPress={submit} disabled={!draft.trim()} accessibilityRole="button" accessibilityLabel="Send to tutor" accessibilityState={{ disabled: !draft.trim() }} testID="tutor-send" style={[styles.send, !draft.trim() && { opacity: 0.4 }]}>
          <SendHorizontal size={20} color={colors.white} />
        </Pressable>
      </View>
      {micUsable ? (
        <Pressable onPress={() => t.setAutoListen(!t.autoListen)} accessibilityRole="switch" accessibilityState={{ checked: t.autoListen }} testID="hands-free" style={styles.handsFree}>
          <Text style={type.caption}>Hands-free: {t.autoListen ? 'on — the mic opens after the tutor finishes' : 'off — tap the mic to talk'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.md, borderRadius: radii.xl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.textSubtle },
  dotLive: { backgroundColor: '#EF4444' },
  dotSpeak: { backgroundColor: colors.online },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  banner: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm, padding: spacing.sm, borderRadius: radii.md, backgroundColor: colors.warningSoft },
  bannerText: { flex: 1, minWidth: 160, color: colors.text },
  transcript: { maxHeight: 340, minHeight: 120 },
  transcriptInner: { gap: spacing.sm, paddingVertical: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  rowMine: { justifyContent: 'flex-end' },
  bubbleWrap: { maxWidth: '82%', gap: spacing.xs },
  bubble: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radii.lg },
  tutorBubble: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 4 },
  mineBubble: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  errorBubble: { backgroundColor: colors.warningSoft, borderColor: '#FCD34D' },
  interimBubble: { backgroundColor: colors.lavender, maxWidth: '82%' },
  composer: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mic: { width: touch.min, height: touch.min, borderRadius: touch.min / 2, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.lavenderStrong },
  micLive: { backgroundColor: '#EF4444', borderColor: '#EF4444' },
  input: { flex: 1, minHeight: touch.min, paddingHorizontal: spacing.md, borderRadius: radii.xl, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border },
  send: { width: touch.min, height: touch.min, borderRadius: touch.min / 2, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  handsFree: { minHeight: 32, justifyContent: 'center' },
});
