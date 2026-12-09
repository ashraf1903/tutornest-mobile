import { StyleSheet, Text, View } from 'react-native';
import type { BookingStatus } from '@/data/types';
import { colors, radii, spacing, type } from '@/theme';

const MAP: Record<BookingStatus, { label: string; bg: string; fg: string }> = {
  upcoming: { label: 'Confirmed', bg: colors.lavender, fg: colors.primaryDeep },
  completed: { label: 'Completed', bg: colors.successSoft, fg: colors.success },
  cancelled: { label: 'Cancelled', bg: colors.dangerSoft, fg: colors.danger },
};

export function StatusPill({ status }: { status: BookingStatus }) {
  const s = MAP[status];
  return (
    <View style={[styles.pill, { backgroundColor: s.bg }]} accessibilityLabel={`Status: ${s.label}`}>
      <Text style={[type.tiny, { color: s.fg }]}>{s.label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({ pill: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radii.pill, alignSelf: 'flex-start' } });
