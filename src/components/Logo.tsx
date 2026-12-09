import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { logo } from '@/data/portraits';
import { colors, spacing, type } from '@/theme';

interface Props {
  size?: number;
  showTagline?: boolean;
  direction?: 'row' | 'column';
  light?: boolean;
}

export const TAGLINE = 'Learn • Connect • Grow';

export function Logo({ size = 44, showTagline = true, direction = 'row', light }: Props) {
  const fg = light ? colors.white : colors.primaryDeep;
  return (
    <View style={[styles.wrap, direction === 'column' && styles.column]} accessible accessibilityRole="image" accessibilityLabel={`TutorNest, ${TAGLINE}`}>
      <Image source={logo} style={{ width: size, height: size }} contentFit="contain" />
      <View style={direction === 'column' ? styles.centerText : undefined}>
        <Text style={[styles.word, { color: fg, fontSize: Math.max(18, size * 0.5) }]}>
          Tutor<Text style={{ color: light ? colors.lavenderStrong : colors.primary }}>Nest</Text>
        </Text>
        {showTagline ? <Text style={[type.caption, { color: light ? colors.lavender : colors.textMuted }]}>{TAGLINE}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  column: { flexDirection: 'column', gap: spacing.md },
  centerText: { alignItems: 'center' },
  word: { fontWeight: '800', letterSpacing: -0.3 },
});
