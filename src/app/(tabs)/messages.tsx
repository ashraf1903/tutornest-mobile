import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { DemoBadge } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { lastMessage, stamp } from '@/features/chat/rules';
import { useSnapshot } from '@/features/store/AppStore';
import { colors, layout, spacing, type } from '@/theme';
import { Reveal } from '@/components/motion';

export default function Messages() {
  const s = useSnapshot();
  const threads = [...s.threads].sort((a, b) => (lastMessage(s, b.id)?.sentAt ?? '').localeCompare(lastMessage(s, a.id)?.sentAt ?? ''));
  return (
    <Screen testID="screen-messages" maxWidth={layout.maxForm + 240} header={<AppHeader title="Messages" subtitle="Chat with your tutors" back={false} right={<DemoBadge label="Demo chat" />} />}>
      {threads.map((th, i) => {
        const tutor = s.tutors.find((t) => t.id === th.tutorId)!;
        const last = lastMessage(s, th.id);
        return (
          <Reveal key={th.id} index={i}><Card onPress={() => router.push(`/chat/${th.id}`)} accessibilityLabel={`Conversation with ${tutor.name}. ${th.online ? 'Online, demo status.' : 'Offline.'} Last message: ${last?.text ?? ''}`} testID={`thread-${th.id}`} style={styles.row}>
            <Avatar portrait={tutor.portrait} name={tutor.name} size={56} online={th.online} />
            <View style={styles.text}>
              <View style={styles.titleRow}>
                <Text style={type.subheading} numberOfLines={1}>{tutor.name}</Text>
                {last ? <Text style={type.caption}>{stamp(last.sentAt)}</Text> : null}
              </View>
              <Text style={[type.caption, { color: th.online ? colors.online : colors.textSubtle }]}>{th.online ? 'Online · demo status' : 'Offline'} · {tutor.subjects[0]}</Text>
              <Text style={[type.body, { color: colors.textMuted }]} numberOfLines={1}>{last ? `${last.from === 'me' ? 'You: ' : ''}${last.text}` : 'Start the conversation'}</Text>
            </View>
          </Card></Reveal>
        );
      })}
      <Text style={[type.caption, { textAlign: 'center' }]}>Sample conversations are demo data stored on this device.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
});
