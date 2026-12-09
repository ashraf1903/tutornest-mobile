import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text } from 'react-native';
import { PressableScale } from './motion';
import { colors, radii, spacing, type } from '@/theme';

interface Props {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: LucideIcon;
  testID?: string;
  disabled?: boolean;
}

export function Chip({ label, selected, onPress, icon: Icon, testID, disabled }: Props) {
  return (
    <PressableScale
      scaleTo={0.94}
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      accessibilityLabel={label}
      testID={testID}
      style={[styles.chip, selected && styles.selected, disabled && styles.disabled]}
    >
      {Icon ? <Icon size={16} color={selected ? colors.white : colors.primary} /> : null}
      <Text style={[type.label, { color: selected ? colors.white : colors.primaryDeep }]}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, borderRadius: radii.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.lavenderStrong },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  disabled: { opacity: 0.4 },
});
