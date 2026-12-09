import type { LucideIcon } from 'lucide-react-native';
import { forwardRef } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';
import { colors, radii, spacing, type } from '@/theme';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  icon?: LucideIcon;
  hint?: string;
}

export const TextField = forwardRef<TextInputInstance, Props>(function TextField({ label, error, icon: Icon, hint, style, multiline, ...rest }, ref) {
  return (
    <View style={styles.wrap}>
      {label ? <Text style={type.label}>{label}</Text> : null}
      <View style={[styles.box, multiline && styles.multiBox, !!error && styles.errorBox]}>
        {Icon ? <Icon size={20} color={colors.textSubtle} /> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textSubtle}
          style={[type.body, styles.input, multiline && styles.multiInput, style]}
          multiline={multiline}
          accessibilityLabel={label ?? rest.placeholder}
          {...rest}
        />
      </View>
      {error ? <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text> : hint ? <Text style={type.caption}>{hint}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  box: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radii.md, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.border },
  multiBox: { alignItems: 'flex-start', paddingVertical: spacing.sm },
  errorBox: { borderColor: colors.danger },
  input: { flex: 1, minHeight: 46, paddingVertical: spacing.sm, outlineStyle: 'none' } as never,
  multiInput: { minHeight: 110, textAlignVertical: 'top' },
  error: { ...type.caption, color: colors.danger },
});
