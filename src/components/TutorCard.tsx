import { MapPin, Star } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import type { Tutor } from '@/data/types';
import { formatInr, modeLabel } from '@/features/tutors/filter';
import { colors, radii, spacing, type } from '@/theme';
import { Avatar } from './Avatar';
import { Card } from './Card';

export function RatingLine({ tutor, size = 'md' }: { tutor: Tutor; size?: 'md' | 'lg' }) {
  return (
    <View style={styles.rating} accessible accessibilityLabel={`Rated ${tutor.rating.toFixed(1)} from ${tutor.reviewCount} reviews`}>
      <Star size={size === 'lg' ? 18 : 15} color={colors.star} fill={colors.star} />
      <Text style={[size === 'lg' ? type.subheading : type.label]}>{tutor.rating.toFixed(1)}</Text>
      <Text style={type.caption}>({tutor.reviewCount} reviews)</Text>
    </View>
  );
}

export function TutorCard({ tutor, onPress }: { tutor: Tutor; onPress: () => void }) {
  const lowest = Math.min(...Object.values(tutor.price).filter((v): v is number => typeof v === 'number'));
  return (
    <Card onPress={onPress} accessibilityLabel={`${tutor.name}, ${tutor.subjects.join(' and ')}, rated ${tutor.rating}`} testID={`tutor-card-${tutor.id}`} style={styles.card}>
      <View style={styles.row}>
        <Avatar portrait={tutor.portrait} name={tutor.name} size={68} />
        <View style={styles.info}>
          <Text style={type.subheading} numberOfLines={1}>{tutor.name}</Text>
          <Text style={[type.body, { color: colors.primary, fontWeight: '600' }]} numberOfLines={1}>{tutor.subjects.join(' · ')}</Text>
          <RatingLine tutor={tutor} />
        </View>
      </View>
      <View style={styles.meta}>
        {tutor.modes.map((m) => (
          <View key={m} style={styles.pill}><Text style={[type.tiny, { color: colors.primaryDeep }]}>{modeLabel(m)}</Text></View>
        ))}
        <View style={styles.distance}>
          <MapPin size={14} color={colors.textSubtle} />
          <Text style={type.caption}>{tutor.distanceKm} km</Text>
        </View>
        <Text style={[type.label, styles.price]}>from {formatInr(lowest)}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, flex: 1 },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  info: { flex: 1, gap: 2 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  pill: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radii.pill, backgroundColor: colors.lavender },
  distance: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  price: { marginLeft: 'auto', color: colors.primaryDeep },
});
