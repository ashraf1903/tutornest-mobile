import { Star } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';

interface Props {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
}

export function StarRating({ value, onChange, size = 18 }: Props) {
  if (!onChange) {
    return (
      <View style={styles.row} accessible accessibilityLabel={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={size} color={colors.star} fill={n <= Math.round(value) ? colors.star : 'transparent'} />
        ))}
      </View>
    );
  }
  return (
    <View style={[styles.row, styles.interactive]} accessibilityRole="adjustable" accessibilityLabel={`Rating: ${value} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable
          key={n}
          onPress={() => onChange(n)}
          accessibilityRole="button"
          accessibilityLabel={`${n} star${n > 1 ? 's' : ''}`}
          accessibilityState={{ selected: n <= value }}
          testID={`star-${n}`}
          style={styles.hit}
        >
          <Star size={size} color={colors.star} fill={n <= value ? colors.star : 'transparent'} strokeWidth={1.8} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  interactive: { gap: spacing.xs, justifyContent: 'center' },
  hit: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
