import { StyleSheet, Text, View } from 'react-native';
import { colors, type } from '@/theme';
import { GrowColumn } from './motion';

interface Props {
  data: { label: string; score: number }[];
  height?: number;
  width: number;
}

/** Purple bar chart whose bars grow in one by one, with a text equivalent for screen readers. */
export function BarChart({ data, height = 200, width }: Props) {
  const plotH = height - 46;
  const slot = width / data.length;
  const barW = Math.min(40, slot * 0.56);
  const summary = data.map((d) => `${d.label}: ${d.score}%`).join(', ');
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Weekly performance chart. ${summary}`} testID="progress-chart" style={{ width, height }}>
      <View style={[StyleSheet.absoluteFill, { top: 18, height: plotH }]} pointerEvents="none">
        {[0, 1, 2].map((g) => <View key={g} style={[styles.grid, { top: (plotH / 2) * g }]} />)}
      </View>
      <View style={[styles.plot, { height: plotH + 18 }]}>
        {data.map((d, i) => (
          <View key={d.label} style={[styles.col, { width: slot }]}>
            <Text style={[type.tiny, { color: colors.primaryDeep }]}>{d.score}</Text>
            <GrowColumn percent={d.score} height={plotH} width={barW} delay={i * 90} color={i === data.length - 1 ? colors.primaryDeep : colors.primary} />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {data.map((d) => <Text key={d.label} style={[type.caption, { width: slot, textAlign: 'center' }]}>{d.label}</Text>)}
      </View>
      <Text style={styles.srOnly}>{summary}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.border },
  plot: { flexDirection: 'row', alignItems: 'flex-end' },
  col: { alignItems: 'center', gap: 4 },
  labels: { flexDirection: 'row', marginTop: 6 },
  srOnly: { ...type.tiny, position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
});
