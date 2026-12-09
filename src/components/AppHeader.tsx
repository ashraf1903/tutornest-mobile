import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, touch, type } from '@/theme';

interface Props {
  title: string;
  subtitle?: string;
  back?: boolean;
  fallbackHref?: string;
  right?: ReactNode;
}

export function AppHeader({ title, subtitle, back = true, fallbackHref = '/home', right }: Props) {
  const goBack = () => (router.canGoBack() ? router.back() : router.replace(fallbackHref as never));
  return (
    <View style={styles.row}>
      {back ? (
        <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel="Go back" style={({ pressed }) => [styles.back, pressed && styles.pressed]} testID="header-back">
          <ArrowLeft color={colors.primaryDeep} size={22} />
        </Pressable>
      ) : null}
      <View style={styles.titles}>
        <Text style={type.title} accessibilityRole="header" numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={type.caption} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  back: { width: touch.min, height: touch.min, borderRadius: radii.pill, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  pressed: { opacity: 0.7 },
  titles: { flex: 1 },
});
