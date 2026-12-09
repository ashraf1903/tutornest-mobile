import type { LucideIcon } from 'lucide-react-native';
import { Award, BookOpen, CalendarCheck, CheckCircle2, Circle, CreditCard, Flame, MessageCircle, Star, Target, Trophy, Zap } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { LinearTransition, ReduceMotion } from 'react-native-reanimated';
import { GrowBar, GrowColumn, PressableScale, Reveal, useCountUp } from '@/components/motion';
import type { ActivityItem, Badge, Homework } from '@/data/types';
import { formatShortDate, formatTime, istDateKey } from '@/features/schedule/time';
import { colors, radii, shadow, spacing, type } from '@/theme';

/** White rounded section with a title and optional action. */
export function Panel({ title, action, children, testID, index = 0 }: { title: string; action?: ReactNode; children: ReactNode; testID?: string; index?: number }) {
  return (
    <Reveal index={index} testID={testID}>
      <View style={styles.panel}>
        <View style={styles.panelHead}>
          <Text style={type.heading} accessibilityRole="header">{title}</Text>
          {action}
        </View>
        {children}
      </View>
    </Reveal>
  );
}

/** Number tile that counts up when it appears. */
export function StatTile({ icon: Icon, label, value, prefix = '', suffix = '', decimals = 0, tint = colors.primary, index = 0, testID, basis = 140 }: { icon: LucideIcon; label: string; value: number; prefix?: string; suffix?: string; decimals?: number; tint?: string; index?: number; testID?: string; basis?: number }) {
  const v = useCountUp(value);
  const shown = decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString('en-IN');
  return (
    <Reveal index={index} style={[styles.statWrap, { flexBasis: basis }]}>
      <View style={styles.stat} accessible accessibilityLabel={`${label}: ${prefix}${decimals > 0 ? value.toFixed(decimals) : value.toLocaleString('en-IN')}${suffix}`} testID={testID}>
        <View style={[styles.statIcon, { backgroundColor: `${tint}1A` }]}><Icon size={20} color={tint} /></View>
        <Text style={type.title} numberOfLines={1}>{prefix}{shown}{suffix}</Text>
        <Text style={type.caption} numberOfLines={1}>{label}</Text>
      </View>
    </Reveal>
  );
}

/** Small animated column chart (bars grow in, one after another). */
export function MiniBars({ data, unit = '', height = 120, format = (n: number) => `${n}${unit}`, testID }: { data: { label: string; value: number }[]; unit?: string; height?: number; format?: (n: number) => string; testID?: string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const [w, setW] = useState(0);
  const barW = w > 0 ? Math.min(34, (w / data.length) * 0.55) : 20;
  const summary = data.map((d) => `${d.label} ${format(d.value)}`).join(', ');
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityRole="image" accessibilityLabel={summary} testID={testID}>
      <View style={[styles.bars, { height: height + 20 }]}>
        {data.map((d, i) => (
          <View key={d.label} style={styles.barCol}>
            <Text style={[type.tiny, { color: colors.primaryDeep }]}>{format(d.value)}</Text>
            <GrowColumn percent={(d.value / max) * 100} height={height} width={barW} delay={i * 70} color={i === data.length - 1 ? colors.primaryDeep : colors.primary} />
          </View>
        ))}
      </View>
      <View style={styles.barLabels}>
        {data.map((d) => <Text key={d.label} style={[type.tiny, styles.barLabel]}>{d.label}</Text>)}
      </View>
    </View>
  );
}

export function SubjectBars({ items }: { items: { subject: string; percent: number }[] }) {
  return (
    <View style={{ gap: spacing.md }}>
      {items.map((s, i) => (
        <View key={s.subject} style={{ gap: spacing.xs }} accessible accessibilityLabel={`${s.subject} ${s.percent}%`}>
          <View style={styles.rowBetween}><Text style={type.bodyStrong}>{s.subject}</Text><Text style={type.label}>{s.percent}%</Text></View>
          <GrowBar percent={s.percent} delay={i * 90} />
        </View>
      ))}
    </View>
  );
}

const dueText = (iso: string) => {
  const today = istDateKey();
  const key = istDateKey(new Date(iso));
  if (key < today) return 'Overdue';
  if (key === today) return `Due today, ${formatTime(iso)}`;
  return `Due ${formatShortDate(iso)}`;
};

/** Checklist that animates items when they are ticked (done items move to the bottom). */
export function CheckList({ items, onToggle, testIDPrefix }: { items: { id: string; title: string; caption?: string; done: boolean }[]; onToggle: (id: string) => void; testIDPrefix: string }) {
  const sorted = [...items].sort((a, b) => Number(a.done) - Number(b.done));
  return (
    <View style={{ gap: spacing.sm }}>
      {sorted.map((h) => (
        <Animated.View key={h.id} layout={LinearTransition.springify().damping(18).reduceMotion(ReduceMotion.System)}>
          <PressableScale onPress={() => onToggle(h.id)} accessibilityRole="checkbox" accessibilityState={{ checked: h.done }} aria-checked={h.done} accessibilityLabel={h.title} testID={`${testIDPrefix}-${h.id}`} style={[styles.check, h.done && styles.checkDone]} scaleTo={0.98}>
            {h.done ? <CheckCircle2 size={24} color={colors.success} /> : <Circle size={24} color={colors.lavenderStrong} />}
            <View style={{ flex: 1 }}>
              <Text style={[type.bodyStrong, h.done && styles.strike]}>{h.title}</Text>
              {h.caption ? <Text style={type.caption}>{h.caption}</Text> : null}
            </View>
          </PressableScale>
        </Animated.View>
      ))}
    </View>
  );
}

export const homeworkItems = (hw: Homework[]) => hw.map((h) => ({ id: h.id, title: h.title, caption: `${h.subject} · ${h.done ? 'Done' : dueText(h.due)}`, done: h.done }));

const ACTIVITY_ICON: Record<ActivityItem['kind'], { icon: LucideIcon; tint: string }> = {
  class: { icon: CalendarCheck, tint: colors.primary },
  review: { icon: Star, tint: colors.star },
  message: { icon: MessageCircle, tint: '#0F766E' },
  homework: { icon: BookOpen, tint: '#1D4ED8' },
  badge: { icon: Award, tint: '#BE185D' },
  payment: { icon: CreditCard, tint: colors.warning },
};

/** Vertical timeline of recent events. */
export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  const sorted = [...items].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <View>
      {sorted.map((a, i) => {
        const { icon: Icon, tint } = ACTIVITY_ICON[a.kind];
        return (
          <Reveal key={a.id} index={i}>
            <View style={styles.feedRow}>
              <View style={styles.feedRail}>
                <View style={[styles.feedDot, { backgroundColor: `${tint}1F` }]}><Icon size={16} color={tint} /></View>
                {i < sorted.length - 1 ? <View style={styles.feedLine} /> : null}
              </View>
              <View style={styles.feedBody}>
                <Text style={type.body}>{a.text}</Text>
                <Text style={type.caption}>{formatShortDate(a.at)} · {formatTime(a.at)}</Text>
              </View>
            </View>
          </Reveal>
        );
      })}
    </View>
  );
}

const BADGE_ICON: Record<Badge['icon'], LucideIcon> = { flame: Flame, star: Star, trophy: Trophy, book: BookOpen, target: Target, zap: Zap };

export function BadgeGrid({ badges }: { badges: Badge[] }) {
  return (
    <View style={styles.badges}>
      {badges.map((b, i) => {
        const Icon = BADGE_ICON[b.icon];
        return (
          <Reveal key={b.id} index={i} style={styles.badgeWrap}>
            <View style={[styles.badge, !b.earned && styles.badgeLocked]} accessible accessibilityLabel={`${b.label}: ${b.caption}. ${b.earned ? 'Earned' : 'Locked'}`}>
              <View style={[styles.badgeIcon, { backgroundColor: b.earned ? colors.primary : colors.border }]}><Icon size={22} color={b.earned ? colors.white : colors.textSubtle} /></View>
              <Text style={[type.label, { textAlign: 'center' }]} numberOfLines={1}>{b.label}</Text>
              <Text style={[type.tiny, { textAlign: 'center' }]} numberOfLines={2}>{b.earned ? b.caption : 'Locked'}</Text>
            </View>
          </Reveal>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: colors.white, borderRadius: radii.xl, padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderColor: colors.border, ...shadow.card },
  panelHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  statWrap: { flexGrow: 1, flexBasis: 140 },
  stat: { backgroundColor: colors.white, borderRadius: radii.xl, padding: spacing.md, gap: 2, borderWidth: 1, borderColor: colors.border, ...shadow.card },
  statIcon: { width: 38, height: 38, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
  bars: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around' },
  barCol: { alignItems: 'center', gap: 4, flex: 1 },
  barLabels: { flexDirection: 'row', marginTop: spacing.xs },
  barLabel: { flex: 1, textAlign: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
  check: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, minHeight: 56, borderRadius: radii.lg, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border },
  checkDone: { backgroundColor: colors.successSoft, borderColor: '#BBF7D0' },
  strike: { textDecorationLine: 'line-through', color: colors.textMuted },
  feedRow: { flexDirection: 'row', gap: spacing.md },
  feedRail: { alignItems: 'center', width: 32 },
  feedDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  feedLine: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 2 },
  feedBody: { flex: 1, paddingBottom: spacing.md, gap: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', margin: -spacing.xs },
  badgeWrap: { width: '33.33%', padding: spacing.xs },
  badge: { alignItems: 'center', gap: spacing.xs, padding: spacing.sm, borderRadius: radii.lg, backgroundColor: colors.surfaceAlt, minHeight: 116 },
  badgeLocked: { opacity: 0.55 },
  badgeIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
