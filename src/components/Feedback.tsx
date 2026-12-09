import type { LucideIcon } from 'lucide-react-native';
import { AlertTriangle, Info } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, type } from '@/theme';
import { Button } from './Button';

export function EmptyState({ icon: Icon = Info, title, message, action }: { icon?: LucideIcon; title: string; message?: string; action?: ReactNode }) {
  return (
    <View style={styles.empty} testID="empty-state">
      <View style={styles.iconCircle}><Icon size={28} color={colors.primary} /></View>
      <Text style={[type.heading, styles.center]}>{title}</Text>
      {message ? <Text style={[type.body, styles.center, { color: colors.textMuted }]}>{message}</Text> : null}
      {action}
    </View>
  );
}

export function LoadingState({ label = 'Loading TutorNest…' }: { label?: string }) {
  return (
    <View style={styles.full} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={type.caption}>{label}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.full} testID="storage-error">
      <View style={[styles.iconCircle, { backgroundColor: colors.dangerSoft }]}><AlertTriangle size={28} color={colors.danger} /></View>
      <Text style={type.heading}>We couldn’t open your demo data</Text>
      <Text style={[type.body, styles.center, { color: colors.textMuted, maxWidth: 360 }]}>{message}</Text>
      <Button label="Try again" onPress={onRetry} testID="retry-storage" />
    </View>
  );
}

export function DemoBadge({ label = 'Demo', tone = 'purple' }: { label?: string; tone?: 'purple' | 'amber' }) {
  const amber = tone === 'amber';
  return (
    <View style={[styles.badge, amber && { backgroundColor: colors.warningSoft }]} accessibilityLabel={label}>
      <Text style={[type.tiny, { color: amber ? colors.warning : colors.primaryDeep }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

export function InlineMessage({ tone = 'error', text }: { tone?: 'error' | 'success' | 'info'; text: string }) {
  const bg = tone === 'error' ? colors.dangerSoft : tone === 'success' ? colors.successSoft : colors.lavender;
  const fg = tone === 'error' ? colors.danger : tone === 'success' ? colors.success : colors.primaryDeep;
  return (
    <View style={[styles.inline, { backgroundColor: bg }]} accessibilityLiveRegion="polite" testID={`message-${tone}`}>
      <Text style={[type.bodyStrong, { color: fg }]}>{text}</Text>
    </View>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={type.heading} accessibilityRole="header">{title}</Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', gap: spacing.sm, padding: spacing.xxl },
  full: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xxl },
  iconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  badge: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radii.pill, backgroundColor: colors.lavender, borderWidth: 1, borderColor: colors.lavenderStrong },
  inline: { padding: spacing.md, borderRadius: radii.md },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
});
