import { useWindowDimensions } from 'react-native';
import { layout } from '@/theme';

/** Breakpoints shared by phones, tablets and laptop browsers. */
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isWide = width >= layout.wideBreakpoint;
  const isTablet = width >= layout.tabletBreakpoint;
  const columns = width >= 1200 ? 3 : isTablet ? 2 : 1;
  return { width, height, isWide, isTablet, columns };
}
