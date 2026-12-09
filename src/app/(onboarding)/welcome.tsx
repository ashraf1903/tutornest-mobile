import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowRight, BookOpenCheck, GraduationCap, type LucideIcon, Users } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Logo, TAGLINE } from '@/components/Logo';
import { useResponsive } from '@/components/useResponsive';
import type { Role } from '@/data/types';
import { colors, gradients, radii, shadow, spacing, type } from '@/theme';
import { PopIn, PressableScale, Reveal } from '@/components/motion';

const ROLES: { role: Role; title: string; caption: string; icon: LucideIcon }[] = [
  { role: 'parent', title: 'I am a Parent', caption: 'Find trusted tutors and track my child’s progress', icon: Users },
  { role: 'student', title: 'I am a Student', caption: 'Book classes and learn at my own pace', icon: GraduationCap },
  { role: 'tutor', title: 'I am a Tutor', caption: 'Manage teaching sessions and connect with families', icon: BookOpenCheck },
];

export default function Welcome() {
  const { isWide } = useResponsive();
  const [started, setStarted] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const rolesY = useRef(0);

  const getStarted = () => {
    setStarted(true);
    // Wait for the role list to render, then bring it into view and move focus to it.
    setTimeout(() => {
      scroll.current?.scrollTo({ y: Math.max(0, rolesY.current - 24), animated: true });
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        (document.querySelector('[data-testid="role-parent"]') as HTMLElement | null)?.focus();
      }
    }, 120);
  };

  const compact = started && !isWide;
  const hero = (
    <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, isWide && styles.heroWide, compact && styles.heroCompact]}>
      <View style={styles.heroBubble} />
      <View style={[styles.heroBubble, styles.heroBubble2]} />
      <PopIn style={[styles.logoTile, compact && styles.logoTileCompact]}><Logo size={isWide ? 132 : compact ? 64 : 104} direction="column" showTagline={false} /></PopIn>
      {!compact ? <Text style={[type.display, styles.heroTitle]}>Welcome to TutorNest</Text> : null}
      <Text style={[type.heading, styles.heroTag]}>{TAGLINE}</Text>
      {!compact ? <Text style={[type.body, styles.heroBody]}>Trusted home and online tutors for Classes 1–12, with booking, classes, chat and progress in one place.</Text> : null}
      {!started ? (
        <Button label="Get Started" variant="secondary" icon={ArrowRight} onPress={getStarted} testID="get-started" style={styles.heroBtn} />
      ) : null}
    </LinearGradient>
  );

  const roles = (
    <Reveal style={styles.rolesWrap}><View style={styles.roles} onLayout={(e) => (rolesY.current = e.nativeEvent.layout.y)} testID="role-section">
      <Text style={type.title} accessibilityRole="header">Choose your role</Text>
      <Text style={[type.body, { color: colors.textMuted }]}>Sign up as a Parent, Student or Tutor. You can edit your profile later.</Text>
      <View accessibilityRole="radiogroup" style={styles.roleList}>
        {ROLES.map(({ role: r, title, caption, icon: Icon }, i) => {
          const selected = role === r;
          return (
            <Reveal key={r} index={i + 1}>
            <PressableScale
              scaleTo={0.98}
              onPress={() => { setRole(r); setStarted(true); }}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={title}
              accessibilityHint={caption}
              testID={`role-${r}`}
              style={[styles.roleCard, selected && styles.roleSelected]}
            >
              <View style={[styles.roleIcon, selected && { backgroundColor: colors.primary }]}>
                <Icon size={26} color={selected ? colors.white : colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.subheading}>{title}</Text>
                <Text style={type.caption}>{caption}</Text>
              </View>
              <View style={[styles.radio, selected && styles.radioOn]}>{selected ? <View style={styles.radioDot} /> : null}</View>
            </PressableScale>
            </Reveal>
          );
        })}
      </View>
      <Button
        label={role ? `Continue as ${role === 'parent' ? 'Parent' : role === 'student' ? 'Student' : 'Tutor'}` : 'Select a role to continue'}
        icon={ArrowRight}
        disabled={!role}
        onPress={() => role && router.push({ pathname: '/create-profile', params: { role } })}
        testID="continue-role"
      />
      <Text style={[type.caption, { textAlign: 'center' }]}>Demo app · all data stays on this device</Text>
    </View></Reveal>
  );

  return (
    <LinearGradient colors={gradients.screen} style={styles.fill}>
      <SafeAreaView style={styles.fill}>
        <ScrollView ref={scroll} contentContainerStyle={[styles.scroll, isWide && styles.scrollWide]} keyboardShouldPersistTaps="handled">
          <View style={[styles.inner, isWide && started && styles.innerWide]}>
            <View style={isWide && started ? styles.half : undefined}>{hero}</View>
            {started ? <View style={isWide ? styles.half : undefined}>{roles}</View> : null}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { flexGrow: 1, padding: spacing.lg, alignItems: 'center' },
  scrollWide: { justifyContent: 'center' },
  inner: { width: '100%', maxWidth: 560, gap: spacing.xl },
  innerWide: { maxWidth: 1080, flexDirection: 'row', alignItems: 'stretch', gap: spacing.xxxl },
  half: { flex: 1 },
  hero: { borderRadius: radii.xxl, padding: spacing.xxl, alignItems: 'center', gap: spacing.md, overflow: 'hidden', ...shadow.raised },
  heroWide: { flex: 1, justifyContent: 'center', padding: spacing.huge },
  heroBubble: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.08)', top: -60, right: -60 },
  heroBubble2: { width: 160, height: 160, top: undefined, right: undefined, bottom: -50, left: -40 },
  heroCompact: { padding: spacing.lg, gap: spacing.sm },
  logoTileCompact: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, marginTop: 0 },
  logoTile: { backgroundColor: colors.white, borderRadius: radii.xxl, paddingVertical: spacing.lg, paddingHorizontal: spacing.xxl, marginTop: spacing.sm },
  heroTitle: { color: colors.white, textAlign: 'center', marginTop: spacing.sm },
  heroTag: { color: colors.lavender, textAlign: 'center' },
  heroBody: { color: colors.lavender, textAlign: 'center', maxWidth: 400 },
  heroBtn: { alignSelf: 'stretch', marginTop: spacing.sm },
  rolesWrap: { flex: 1, justifyContent: 'center' },
  roles: { gap: spacing.md },
  roleList: { gap: spacing.md },
  roleCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, minHeight: 80, borderRadius: radii.xl, backgroundColor: colors.white, borderWidth: 2, borderColor: colors.border, ...shadow.card },
  roleSelected: { borderColor: colors.primary, backgroundColor: '#FBFAFF' },
  roleIcon: { width: 52, height: 52, borderRadius: radii.lg, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.lavenderStrong, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.primary },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
});
