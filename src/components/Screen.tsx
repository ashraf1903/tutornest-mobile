import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { gradients, layout, spacing } from '@/theme';

interface Props {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  maxWidth?: number;
  contentStyle?: ViewStyle;
  edges?: Edge[];
  testID?: string;
}

/** Gradient page shell: safe areas, keyboard-safe scrolling and a centred max-width column on laptops. */
export function Screen({ children, header, footer, scroll = true, maxWidth = layout.maxContent, contentStyle, edges = ['top', 'left', 'right'], testID }: Props) {
  const column = [styles.column, { maxWidth }, contentStyle];
  return (
    <LinearGradient colors={gradients.screen} style={styles.fill} testID={testID}>
      <SafeAreaView style={styles.fill} edges={edges}>
        {header ? <View style={[styles.headerWrap]}><View style={[styles.headerColumn, { maxWidth }]}>{header}</View></View> : null}
        <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {scroll ? (
            <ScrollView style={styles.fill} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
              <View style={column}>{children}</View>
            </ScrollView>
          ) : (
            <View style={[styles.fill, styles.center]}>
              <View style={[column, styles.fill]}>{children}</View>
            </View>
          )}
          {footer ? (
            <View style={styles.footer}>
              <View style={[styles.headerColumn, { maxWidth }]}>{footer}</View>
            </View>
          ) : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { alignItems: 'center' },
  scrollContent: { flexGrow: 1, alignItems: 'center', paddingBottom: spacing.huge },
  column: { width: '100%', paddingHorizontal: spacing.lg, gap: spacing.lg },
  headerWrap: { alignItems: 'center' },
  headerColumn: { width: '100%', paddingHorizontal: spacing.lg },
  footer: { alignItems: 'center', paddingVertical: spacing.md, backgroundColor: 'rgba(255,255,255,0.94)', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E4DDF5' },
});
