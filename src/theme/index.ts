import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  primary: '#6D28D9',
  primaryDeep: '#4C1D95',
  primarySoft: '#8B5CF6',
  lavender: '#EDE9FE',
  lavenderStrong: '#DDD6FE',
  white: '#FFFFFF',
  text: '#211735',
  textMuted: '#5B4F72',
  textSubtle: '#7A6F8F',
  border: '#E4DDF5',
  surface: '#FFFFFF',
  surfaceAlt: '#F7F5FD',
  success: '#15803D',
  successSoft: '#DCFCE7',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  star: '#F59E0B',
  online: '#16A34A',
  overlay: 'rgba(33, 23, 53, 0.55)',
} as const;

export const gradients = {
  screen: ['#F5F3FF', '#EDE9FE', '#FFFFFF'] as const,
  hero: ['#7C3AED', '#6D28D9', '#4C1D95'] as const,
  card: ['#FFFFFF', '#F7F5FD'] as const,
};

export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, huge: 48 } as const;

export const radii = { sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, pill: 999 } as const;

export const touch = { min: 48 } as const;

export const layout = {
  maxContent: 1120,
  maxForm: 560,
  wideBreakpoint: 900,
  tabletBreakpoint: 640,
} as const;

const family = Platform.select({
  web: 'Inter, "Segoe UI", Roboto, system-ui, -apple-system, sans-serif',
  default: undefined,
});

export const type = {
  display: { fontFamily: family, fontSize: 30, lineHeight: 36, fontWeight: '800', color: colors.text },
  title: { fontFamily: family, fontSize: 24, lineHeight: 30, fontWeight: '800', color: colors.text },
  heading: { fontFamily: family, fontSize: 18, lineHeight: 24, fontWeight: '700', color: colors.text },
  subheading: { fontFamily: family, fontSize: 16, lineHeight: 22, fontWeight: '700', color: colors.text },
  body: { fontFamily: family, fontSize: 15, lineHeight: 22, fontWeight: '400', color: colors.text },
  bodyStrong: { fontFamily: family, fontSize: 15, lineHeight: 22, fontWeight: '600', color: colors.text },
  caption: { fontFamily: family, fontSize: 13, lineHeight: 18, fontWeight: '500', color: colors.textMuted },
  label: { fontFamily: family, fontSize: 14, lineHeight: 18, fontWeight: '700', color: colors.text },
  tiny: { fontFamily: family, fontSize: 11, lineHeight: 14, fontWeight: '700', color: colors.textMuted },
} satisfies Record<string, TextStyle>;

export const shadow: Record<'card' | 'raised', ViewStyle> = {
  card: Platform.select<ViewStyle>({
    web: { boxShadow: '0 6px 18px rgba(76, 29, 149, 0.08)' },
    default: { elevation: 2, shadowColor: '#4C1D95', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  })!,
  raised: Platform.select<ViewStyle>({
    web: { boxShadow: '0 12px 28px rgba(76, 29, 149, 0.18)' },
    default: { elevation: 6, shadowColor: '#4C1D95', shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  })!,
};

export const theme = { colors, gradients, spacing, radii, type, shadow, touch, layout };
