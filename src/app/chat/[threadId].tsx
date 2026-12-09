import { useLocalSearchParams } from 'expo-router';
import { SendHorizontal } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { DemoBadge, EmptyState, InlineMessage } from '@/components/Feedback';
import { threadMessages } from '@/features/chat/rules';
import { formatShortDate, formatTime } from '@/features/schedule/time';
import { useAppStore } from '@/features/store/AppStore';
import { colors, gradients, layout, radii, spacing, touch, type } from '@/theme';
import Animated, { FadeInLeft, FadeInRight, ReduceMotion } from 'react-native-reanimated';

export default function ChatThread() {
  const { threadId } = useLocalSearchParams<{ threadId: string }>();
  const { snapshot: s, send } = useAppStore();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const thread = s.threads.find((t) => t.id === threadId);
  const tutor = thread ? s.tutors.find((t) => t.id === thread.tutorId) : undefined;
  const messages = thread ? threadMessages(s, thread.id) : [];

  useEffect(() => {
    const t = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
    return () => clearTimeout(t);
  }, [messages.length]);

  if (!thread || !tutor) {
    return (
      <LinearGradient colors={gradients.screen} style={styles.fill}>
        <SafeAreaView style={styles.fill}><AppHeader title="Chat" fallbackHref="/messages" /><EmptyState title="Conversation not found" /></SafeAreaView>
      </LinearGradient>
    );
  }

  const canSend = text.trim().length > 0 && !sending;
  const submit = async () => {
    if (!canSend) return;
    setSending(true);
    setError(null);
    try {
      await send(thread.id, text);
      setText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Message not sent.');
    } finally {
      setSending(false);
    }
  };

  return (
    <LinearGradient colors={gradients.screen} style={styles.fill}>
      <SafeAreaView style={styles.fill} edges={['top', 'left', 'right', 'bottom']}>
        <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.column}>
            <AppHeader
              title={tutor.name}
              subtitle={thread.online ? 'Online · demo status' : 'Offline'}
              fallbackHref="/messages"
              right={<Avatar portrait={tutor.portrait} name={tutor.name} size={44} online={thread.online} />}
            />
          </View>
          <ScrollView ref={scroll} style={styles.fill} contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled" testID="message-list">
            <View style={[styles.column, { gap: spacing.sm }]}>
              <View style={{ alignItems: 'center' }}><DemoBadge label="Sample conversation · demo data" /></View>
              {messages.map((m, i) => {
                const day = formatShortDate(m.sentAt);
                const showDay = i === 0 || day !== formatShortDate(messages[i - 1].sentAt);
                const mine = m.from === 'me';
                return (
                  <Animated.View key={m.id} entering={(mine ? FadeInRight : FadeInLeft).duration(300).springify().damping(18).reduceMotion(ReduceMotion.System)}>
                    {showDay ? <Text style={[type.tiny, styles.day]}>{day}</Text> : null}
                    <View style={[styles.msgRow, mine && styles.mine]}>
                      {!mine ? <Avatar portrait={tutor.portrait} name={tutor.name} size={32} /> : null}
                      <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]} accessible accessibilityLabel={`${mine ? 'You' : tutor.name}: ${m.text}, ${formatTime(m.sentAt)}`} testID="message-bubble">
                        <Text style={[type.body, { color: mine ? colors.white : colors.text }]}>{m.text}</Text>
                        <Text style={[type.tiny, { color: mine ? colors.lavenderStrong : colors.textSubtle, alignSelf: 'flex-end' }]}>{formatTime(m.sentAt)}</Text>
                      </View>
                    </View>
                  </Animated.View>
                );
              })}
            </View>
          </ScrollView>
          <View style={styles.composerWrap}>
            <View style={[styles.column, { gap: spacing.sm }]}>
              {error ? <InlineMessage text={error} /> : null}
              <View style={styles.composer}>
                <TextInput
                  value={text}
                  onChangeText={setText}
                  placeholder="Type a message…"
                  placeholderTextColor={colors.textSubtle}
                  style={[type.body, styles.input]}
                  multiline
                  maxLength={1000}
                  accessibilityLabel="Message"
                  onSubmitEditing={submit}
                  submitBehavior="submit"
                  testID="compose-input"
                />
                <Pressable onPress={submit} disabled={!canSend} accessibilityRole="button" accessibilityLabel="Send message" accessibilityState={{ disabled: !canSend }} testID="send-message" style={[styles.send, !canSend && { opacity: 0.4 }]}>
                  <SendHorizontal size={22} color={colors.white} />
                </Pressable>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { width: '100%', maxWidth: layout.maxForm + 240, alignSelf: 'center', paddingHorizontal: spacing.lg },
  list: { paddingVertical: spacing.md },
  day: { textAlign: 'center', marginVertical: spacing.sm },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, marginVertical: 2 },
  mine: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '78%', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radii.xl, gap: 2 },
  bubbleMine: { backgroundColor: colors.primary, borderBottomRightRadius: 6 },
  bubbleTheirs: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 6 },
  composerWrap: { paddingVertical: spacing.sm, backgroundColor: 'rgba(255,255,255,0.96)', borderTopWidth: 1, borderTopColor: colors.border },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  input: { flex: 1, minHeight: touch.min, maxHeight: 120, paddingHorizontal: spacing.md, paddingVertical: 12, borderRadius: radii.xl, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border },
  send: { width: touch.min, height: touch.min, borderRadius: touch.min / 2, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});
