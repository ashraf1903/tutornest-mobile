import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Line, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { colors, type } from '@/theme';

const FONT = Platform.OS === 'web' ? 'Inter, Segoe UI, Roboto, sans-serif' : undefined;

interface Props {
  data: { label: string; score: number }[];
  height?: number;
  width: number;
}

/** Purple bar chart with a text equivalent for screen readers. */
export function BarChart({ data, height = 200, width }: Props) {
  const padTop = 22;
  const padBottom = 28;
  const plotH = height - padTop - padBottom;
  const slot = width / data.length;
  const barW = Math.min(40, slot * 0.56);
  const summary = data.map((d) => `${d.label}: ${d.score}%`).join(', ');
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Weekly performance chart. ${summary}`} testID="progress-chart">
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.primarySoft} />
            <Stop offset="1" stopColor={colors.primaryDeep} />
          </LinearGradient>
        </Defs>
        {[0, 50, 100].map((g) => {
          const y = padTop + plotH - (g / 100) * plotH;
          return <Line key={g} x1={0} x2={width} y1={y} y2={y} stroke={colors.border} strokeDasharray="4 4" />;
        })}
        {data.map((d, i) => {
          const h = (d.score / 100) * plotH;
          const x = i * slot + (slot - barW) / 2;
          const y = padTop + plotH - h;
          return (
            <Rect key={d.label} x={x} y={y} width={barW} height={h} rx={8} fill="url(#bar)" />
          );
        })}
        {data.map((d, i) => (
          <SvgText key={`v${d.label}`} x={i * slot + slot / 2} y={padTop + plotH - (d.score / 100) * plotH - 6} fontSize={11} fontWeight="700" fontFamily={FONT} fill={colors.primaryDeep} textAnchor="middle">
            {`${d.score}`}
          </SvgText>
        ))}
        {data.map((d, i) => (
          <SvgText key={`l${d.label}`} x={i * slot + slot / 2} y={height - 8} fontSize={12} fontFamily={FONT} fill={colors.textMuted} textAnchor="middle">
            {d.label}
          </SvgText>
        ))}
      </Svg>
      <Text style={styles.srOnly}>{summary}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  srOnly: { ...type.tiny, position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
});
