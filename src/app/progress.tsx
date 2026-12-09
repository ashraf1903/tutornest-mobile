import { CalendarCheck2, ClipboardCheck, Target } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AppHeader } from '@/components/AppHeader';
import { BarChart } from '@/components/BarChart';
import { Card } from '@/components/Card';
import { DemoBadge, SectionTitle } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { GrowBar, Reveal, useCountUp } from '@/components/motion';
import { useResponsive } from '@/components/useResponsive';
import { useSnapshot } from '@/features/store/AppStore';
import { colors, radii, spacing, type } from '@/theme';

function Ring({ value, size = 120 }: { value: number; size?: number }) {
  const v = useCountUp(value);
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessible accessibilityLabel={`Performance score ${value} percent`}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.lavender} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.primary} strokeWidth={stroke} fill="none" strokeDasharray={`${(v / 100) * c} ${c}`} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </Svg>
      <Text style={[type.display, { color: colors.primaryDeep }]} testID="performance-score" accessibilityLabel={`${value}%`}>{Math.round(v)}%</Text>
    </View>
  );
}

function Meter({ label, percent, detail, index }: { label: string; percent: number; detail: string; index: number }) {
  return (
    <View style={{ gap: spacing.xs }} accessible accessibilityLabel={`${label}: ${detail}`}>
      <View style={styles.meterTop}><Text style={type.bodyStrong}>{label}</Text><Text style={type.label}>{detail}</Text></View>
      <GrowBar percent={percent} height={12} delay={index * 100} />
    </View>
  );
}

export default function Progress() {
  const { progress: p } = useSnapshot();
  const { isWide } = useResponsive();
  const [chartW, setChartW] = useState(300);
  const att = Math.round((p.attendance.attended / p.attendance.total) * 100);
  const asg = Math.round((p.assignments.submitted / p.assignments.total) * 100);
  const mastery = Math.round(p.topicMastery.reduce((a, t) => a + t.percent, 0) / p.topicMastery.length);

  const stats = [
    { icon: CalendarCheck2, label: 'Attendance', value: `${att}%`, sub: `${p.attendance.attended}/${p.attendance.total} classes` },
    { icon: ClipboardCheck, label: 'Assignments', value: `${asg}%`, sub: `${p.assignments.submitted}/${p.assignments.total} submitted` },
    { icon: Target, label: 'Topic Mastery', value: `${mastery}%`, sub: `${p.topicMastery.length} topics tracked` },
  ];

  return (
    <Screen testID="screen-progress" header={<AppHeader title="Learning Progress" subtitle={`${p.learnerName} · Class 8 · demo data`} />}>
      <View style={[styles.top, isWide && { flexDirection: 'row' }]}>
        <Card style={[styles.scoreCard, isWide && { flex: 1 }]}>
          <Ring value={p.performanceScore} />
          <View style={{ flex: 1, gap: spacing.xs }}>
            <DemoBadge label="Demo data" />
            <Text style={type.heading}>Performance score</Text>
            <Text style={type.body}>Up {p.performanceScore - p.weekly[0].score} points in {p.weekly.length} weeks. Keep it up, {p.learnerName}!</Text>
          </View>
        </Card>
        <Card style={[{ gap: spacing.sm }, isWide && { flex: 1.4 }]}>
          <Text style={type.heading}>Weekly scores</Text>
          <View onLayout={(e) => setChartW(Math.max(200, e.nativeEvent.layout.width))}>
            <BarChart data={p.weekly} width={chartW} height={190} />
          </View>
        </Card>
      </View>

      <View style={styles.stats}>
        {stats.map(({ icon: Icon, label, value, sub }, i) => (
          <Reveal key={label} index={i + 1} style={styles.statWrap}><Card style={styles.stat} testID={`stat-${label.replace(' ', '-').toLowerCase()}`}>
            <View style={styles.statIcon}><Icon size={22} color={colors.primary} /></View>
            <Text style={type.caption}>{label}</Text>
            <Text style={type.title}>{value}</Text>
            <Text style={type.caption}>{sub}</Text>
          </Card></Reveal>
        ))}
      </View>

      <SectionTitle title="Topic Mastery" />
      <Card style={{ gap: spacing.lg }}>
        {p.topicMastery.map((t, i) => <Meter key={t.topic} label={t.topic} percent={t.percent} detail={`${t.percent}%`} index={i} />)}
      </Card>
      <Text style={[type.caption, { textAlign: 'center' }]}>Chart values: {p.weekly.map((w) => `${w.label} ${w.score}%`).join(', ')}.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { gap: spacing.lg },
  scoreCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  statWrap: { flex: 1, minWidth: 100 },
  stat: { gap: 2, padding: spacing.md },
  statIcon: { width: 40, height: 40, borderRadius: radii.md, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
  meterTop: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 12, borderRadius: 6, backgroundColor: colors.lavender, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 6, backgroundColor: colors.primary },
});
