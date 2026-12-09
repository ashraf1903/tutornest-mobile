import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, radii, spacing, type } from '@/theme';
import { motion } from './motion';

interface Props<T extends string> {
  tabs: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
  testIDPrefix?: string;
}

/** Tabs with a purple indicator that slides to the selected tab. */
export function SegmentedTabs<T extends string>({ tabs, value, onChange, testIDPrefix = 'tab' }: Props<T>) {
  const [width, setWidth] = useState(0);
  const index = Math.max(0, tabs.findIndex((t) => t.value === value));
  const tabW = width > 0 ? (width - spacing.xs * 2 - spacing.xs * (tabs.length - 1)) / tabs.length : 0;
  const x = useSharedValue(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const target = index * (tabW + spacing.xs);
    x.value = reduce ? target : withSpring(target, motion.spring);
  }, [index, tabW, reduce, x]);
  const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={styles.wrap} accessibilityRole="tablist" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {tabW > 0 ? <Animated.View pointerEvents="none" style={[styles.indicator, { width: tabW }, indicator]} /> : null}
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <Pressable
            key={t.value}
            onPress={() => onChange(t.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            testID={`${testIDPrefix}-${t.value}`}
            style={[styles.tab, active && tabW === 0 && styles.active]}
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
  indicator: { position: 'absolute', top: spacing.xs, bottom: spacing.xs, left: spacing.xs, borderRadius: radii.md, backgroundColor: colors.primary },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md },
  active: { backgroundColor: colors.primary },
});
