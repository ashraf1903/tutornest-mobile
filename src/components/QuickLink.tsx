import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, shadow, spacing, type } from '@/theme';

interface Props {
  icon: LucideIcon;
  label: string;
  caption?: string;
  onPress: () => void;
  testID?: string;
  tint?: string;
}

/** Large icon tile; two per row on phones, four per row on laptops. */
export function QuickLink({ icon: Icon, label, caption, onPress, testID, tint = colors.primary }: Props) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityHint={caption} testID={testID} style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
      <View style={[styles.icon, { backgroundColor: `${tint}1A` }]}><Icon size={26} color={tint} /></View>
      <Text style={type.subheading} numberOfLines={1}>{label}</Text>
      {caption ? <Text style={type.caption} numberOfLines={1}>{caption}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { flexGrow: 1, flexBasis: 150, minHeight: 112, gap: spacing.xs, padding: spacing.md, borderRadius: radii.xl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, ...shadow.card },
  pressed: { opacity: 0.85 },
  icon: { width: 48, height: 48, borderRadius: radii.lg, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
});
