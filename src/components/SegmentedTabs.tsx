import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, type } from '@/theme';

interface Props<T extends string> {
  tabs: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
  testIDPrefix?: string;
}

export function SegmentedTabs<T extends string>({ tabs, value, onChange, testIDPrefix = 'tab' }: Props<T>) {
  return (
    <View style={styles.wrap} accessibilityRole="tablist">
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <Pressable
            key={t.value}
            onPress={() => onChange(t.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            testID={`${testIDPrefix}-${t.value}`}
            style={[styles.tab, active && styles.active]}
          >
            <Text style={[type.label, { color: active ? colors.white : colors.primaryDeep }]}>
              {t.label}{t.count !== undefined ? ` (${t.count})` : ''}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: colors.lavender, borderRadius: radii.lg, padding: spacing.xs, gap: spacing.xs },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md },
  active: { backgroundColor: colors.primary },
});
