import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { InlineMessage } from '@/components/Feedback';
import { SlotPicker } from '@/components/SlotPicker';
import type { Booking, Slot } from '@/data/types';
import { openSlotsFor } from '@/features/bookings/rules';
import { formatDateTime } from '@/features/schedule/time';
import { useAppStore } from '@/features/store/AppStore';
import { colors, radii, shadow, spacing, type } from '@/theme';

export function RescheduleSheet({ booking, onClose, onDone }: { booking: Booking | null; onClose: () => void; onDone: (message: string) => void }) {
  const { snapshot, reschedule } = useAppStore();
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const slots = useMemo(() => (booking ? openSlotsFor(snapshot, booking.tutorId) : []), [snapshot, booking]);

  const close = () => {
    if (busy) return;
    setDate(null);
    setSlot(null);
    setError(null);
    onClose();
  };

  const confirm = async () => {
    if (!booking || !slot || busy) return;
    setBusy(true);
    setError(null);
    try {
      await reschedule(booking.id, slot.id);
      setBusy(false);
      setDate(null);
      setSlot(null);
      onDone(`Rescheduled to ${formatDateTime(slot.start)}`);
    } catch (err) {
      setBusy(false);
      setError(`${err instanceof Error ? err.message : 'Could not reschedule.'} Your original time is still reserved.`);
    }
  };

  return (
    <Modal visible={!!booking} transparent animationType="slide" onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close}>
        <Pressable style={styles.sheet} onPress={() => undefined} testID="reschedule-sheet">
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={type.title}>Reschedule session</Text>
            {booking ? <Text style={type.caption}>Current: {formatDateTime(booking.start)}</Text> : null}
            <SlotPicker slots={slots} selectedDate={date} selectedSlotId={slot?.id ?? null} onSelectDate={(d) => { setDate(d); setSlot(null); setError(null); }} onSelectSlot={setSlot} />
            {error ? <InlineMessage text={error} /> : null}
            <View style={styles.actions}>
              <Button label="Close" variant="secondary" onPress={close} style={styles.flex} disabled={busy} />
              <Button label="Confirm new time" onPress={confirm} disabled={!slot} loading={busy} style={styles.flex} testID="confirm-reschedule" />
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { width: '100%', maxWidth: 640, maxHeight: '92%', backgroundColor: colors.white, borderTopLeftRadius: radii.xxl, borderTopRightRadius: radii.xxl, ...shadow.raised },
  content: { padding: spacing.xxl, gap: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});
