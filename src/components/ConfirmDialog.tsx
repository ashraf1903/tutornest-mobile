import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, shadow, spacing, type } from '@/theme';
import { Button } from './Button';

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Cross-platform confirmation (Alert.alert has no multi-button support on web). */
export function ConfirmDialog({ visible, title, message, confirmLabel, cancelLabel = 'Keep it', destructive, busy, onConfirm, onCancel }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={busy ? undefined : onCancel} accessibilityLabel="Close dialog">
        <Pressable style={styles.sheet} accessibilityViewIsModal onPress={() => undefined} testID="confirm-dialog">
          <Text style={type.heading} accessibilityRole="header">{title}</Text>
          <Text style={[type.body, { color: colors.textMuted }]}>{message}</Text>
          <View style={styles.actions}>
            <Button label={cancelLabel} variant="secondary" onPress={onCancel} disabled={busy} style={styles.flex} testID="confirm-cancel" />
            <Button label={confirmLabel} variant={destructive ? 'danger' : 'primary'} onPress={onConfirm} loading={busy} style={styles.flex} testID="confirm-ok" />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  sheet: { width: '100%', maxWidth: 420, backgroundColor: colors.white, borderRadius: radii.xxl, padding: spacing.xxl, gap: spacing.md, ...shadow.raised },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  flex: { flex: 1 },
});
