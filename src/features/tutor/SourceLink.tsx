import { ExternalLink } from 'lucide-react-native';
import { Linking, Platform, Pressable, StyleSheet, Text } from 'react-native';
import { colors, radii, spacing, type } from '@/theme';

/** Clickable source citation. On web it renders a real link that opens in a new tab. */
export function SourceLink({ label, url, testID }: { label: string; url: string; testID?: string }) {
  const webLink = Platform.OS === 'web' ? ({ href: url, hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } } as object) : {};
  return (
    <Pressable
      onPress={Platform.OS === 'web' ? undefined : () => Linking.openURL(url)}
      accessibilityRole="link"
      accessibilityLabel={`Source: ${label}. Opens in browser`}
      style={styles.link}
      testID={testID}
    >
      <ExternalLink size={14} color={colors.primary} />
      <Text style={[type.caption, styles.text]} numberOfLines={2} {...webLink}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 6, borderRadius: radii.pill, backgroundColor: colors.lavender, minHeight: 32, maxWidth: '100%' },
  text: { color: colors.primaryDeep, fontWeight: '700', textDecorationLine: 'underline', flexShrink: 1 },
});
