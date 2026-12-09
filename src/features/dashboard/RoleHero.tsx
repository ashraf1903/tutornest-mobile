import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Reveal, useCountUp } from '@/components/motion';
import { colors, gradients, radii, shadow, spacing, type } from '@/theme';

/** Ring that fills as its number counts up. */
export function ScoreRing({ value, size = 104, label }: { value: number; size?: number; label?: string }) {
  const v = useCountUp(value);
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessible accessibilityLabel={`${label ?? 'Score'} ${value} percent`}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.25)" strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.white} strokeWidth={stroke} fill="none" strokeDasharray={`${(v / 100) * c} ${c}`} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </Svg>
      <Text style={[type.title, { color: colors.white }]}>{Math.round(v)}%</Text>
    </View>
  );
}

/** Gradient hero card used at the top of each role dashboard. */
export function RoleHero({ eyebrow, title, subtitle, right, children, testID }: { eyebrow: string; title: string; subtitle?: string; right?: ReactNode; children?: ReactNode; testID?: string }) {
  return (
    <Reveal index={0}>
      <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero} testID={testID}>
        <View style={styles.bubble} />
        <View style={styles.row}>
          <View style={{ flex: 1, gap: spacing.xs }}>
            <Text style={[type.tiny, { color: colors.lavenderStrong }]}>{eyebrow.toUpperCase()}</Text>
            <Text style={[type.title, { color: colors.white }]}>{title}</Text>
            {subtitle ? <Text style={[type.body, { color: colors.lavender }]}>{subtitle}</Text> : null}
          </View>
          {right}
        </View>
        {children}
      </LinearGradient>
    </Reveal>
  );
}

/** Small white-on-purple stat inside a hero card. */
export function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.heroStat}>
      <Text style={[type.heading, { color: colors.white }]}>{value}</Text>
      <Text style={[type.caption, { color: colors.lavender }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radii.xxl, padding: spacing.xl, gap: spacing.lg, overflow: 'hidden', ...shadow.raised },
  bubble: { position: 'absolute', width: 200, height: 200, borderRadius: 100, right: -60, top: -70, backgroundColor: 'rgba(255,255,255,0.08)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  heroStat: { flexGrow: 1, flexBasis: 90, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radii.lg, backgroundColor: 'rgba(255,255,255,0.14)' },
});
