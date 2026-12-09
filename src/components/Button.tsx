import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, gradients, radii, spacing, touch, type } from '@/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface Props {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: LucideIcon;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityHint?: string;
  compact?: boolean;
}

export function Button({ label, onPress, variant = 'primary', icon: Icon, loading, disabled, style, testID, accessibilityHint, compact }: Props) {
  const inactive = disabled || loading;
  const fg = variant === 'primary' || variant === 'danger' ? colors.white : variant === 'secondary' ? colors.primaryDeep : colors.primary;
  const content = (
    <View style={[styles.inner, compact && styles.compact]}>
      {loading ? <ActivityIndicator color={fg} /> : Icon ? <Icon color={fg} size={20} /> : null}
      <Text style={[type.label, styles.label, { color: fg }]} numberOfLines={1}>{label}</Text>
    </View>
  );
  return (
    <Pressable
      onPress={inactive ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      testID={testID}
      style={({ pressed }) => [styles.base, variantStyles[variant], inactive && styles.disabled, pressed && !inactive && styles.pressed, style]}
    >
      {variant === 'primary' ? (
        <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradient}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: touch.min, borderRadius: radii.lg, overflow: 'hidden', justifyContent: 'center' },
  gradient: { flex: 1, justifyContent: 'center' },
  inner: { minHeight: touch.min, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.xl },
  compact: { paddingHorizontal: spacing.md },
  label: { fontSize: 15 },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});

const variantStyles = StyleSheet.create({
  primary: {},
  secondary: { backgroundColor: colors.lavender, borderWidth: 1, borderColor: colors.lavenderStrong },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: colors.danger },
});
