import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Slot } from '@/data/types';
import { addDays, dateKeyOf, formatDay, formatTime, istDateKey, weekdayOf } from '@/features/schedule/time';
import { colors, radii, spacing, type } from '@/theme';

interface Props {
  slots: Slot[];
  selectedDate: string | null;
  selectedSlotId: string | null;
  onSelectDate: (dateKey: string) => void;
  onSelectSlot: (slot: Slot) => void;
  days?: number;
}

const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Two-week calendar (IST) with only future, open slots selectable. */
export function SlotPicker({ slots, selectedDate, selectedSlotId, onSelectDate, onSelectSlot, days = 14 }: Props) {
  const today = istDateKey();
  const byDay = useMemo(() => {
    const map = new Map<string, Slot[]>();
    for (const s of slots) {
      const k = dateKeyOf(s.start);
      map.set(k, [...(map.get(k) ?? []), s]);
    }
    return map;
  }, [slots]);

  const lead = weekdayOf(today);
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => addDays(today, i))];
  while (cells.length % 7) cells.push(null);
  const first = formatDay(today);
  const last = formatDay(addDays(today, days - 1));
  const daySlots = selectedDate ? byDay.get(selectedDate) ?? [] : [];

  return (
    <View style={styles.wrap}>
      <Text style={type.label}>{first.month === last.month ? `${first.month}` : `${first.month} – ${last.month}`} · Asia/Kolkata</Text>
      <View style={styles.grid} accessibilityRole="list" accessibilityLabel="Calendar of available dates">
        {WEEK.map((w, i) => <Text key={`h${i}`} style={[type.tiny, styles.head]}>{w}</Text>)}
        {cells.map((key, i) => {
          if (!key) return <View key={`e${i}`} style={styles.cell} />;
          const count = byDay.get(key)?.length ?? 0;
          const active = key === selectedDate;
          const disabled = count === 0;
          const d = formatDay(key);
          return (
            <View key={key} style={styles.cell}>
              <Pressable
                onPress={disabled ? undefined : () => onSelectDate(key)}
                accessibilityRole="button"
                accessibilityLabel={`${d.weekday} ${d.day} ${d.month}, ${disabled ? 'no slots' : `${count} slots available`}`}
                accessibilityState={{ selected: active, disabled }}
                testID={`date-${key}`}
                style={[styles.day, active && styles.dayActive, disabled && styles.dayDisabled]}
              >
                <Text style={[type.label, { color: active ? colors.white : disabled ? colors.textSubtle : colors.text }]}>{d.day}</Text>
                {!disabled ? <View style={[styles.dot, active && { backgroundColor: colors.white }]} /> : null}
              </Pressable>
            </View>
          );
        })}
      </View>
      <Text style={type.label}>{selectedDate ? `Available times · ${formatDay(selectedDate).weekday}, ${formatDay(selectedDate).day} ${formatDay(selectedDate).month}` : 'Choose a date to see times'}</Text>
      <View style={styles.times}>
        {daySlots.map((s) => {
          const active = s.id === selectedSlotId;
          return (
            <Pressable
              key={s.id}
              onPress={() => onSelectSlot(s)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${formatTime(s.start)}, ${s.durationMin} minutes`}
              testID={`slot-${s.id}`}
              style={[styles.time, active && styles.timeActive]}
            >
              <Text style={[type.label, { color: active ? colors.white : colors.primaryDeep }]}>{formatTime(s.start)}</Text>
            </Pressable>
          );
        })}
        {selectedDate && daySlots.length === 0 ? <Text style={type.caption}>No open times on this day.</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  head: { width: `${100 / 7}%`, textAlign: 'center', paddingVertical: spacing.xs },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, maxHeight: 64, padding: 3, alignItems: 'center', justifyContent: 'center' },
  day: { width: '100%', height: '100%', maxWidth: 56, minHeight: 40, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  dayActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayDisabled: { backgroundColor: 'transparent', borderColor: 'transparent' },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primary, marginTop: 2 },
  times: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  time: { minHeight: 44, minWidth: 96, paddingHorizontal: spacing.md, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lavender, borderWidth: 1, borderColor: colors.lavenderStrong },
  timeActive: { backgroundColor: colors.primary, borderColor: colors.primary },
});
