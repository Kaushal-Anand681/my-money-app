import { useColorScheme } from 'react-native';
import { createContext, useContext } from 'react';

export const lightColors = {
  surface: '#F9FAFB',
  onSurface: '#111827',
  surfaceSecondary: '#FFFFFF',
  onSurfaceSecondary: '#4B5563',
  surfaceTertiary: '#F3F4F6',
  onSurfaceTertiary: '#6B7280',
  brand: '#111827',
  brandPrimary: '#111827',
  onBrandPrimary: '#F9FAFB',
  success: '#34C759',
  warning: '#FFCC00',
  error: '#FF3B30',
  info: '#007AFF',
  income: '#34C759',
  expense: '#FF3B30',
  loan: '#007AFF',
  investment: '#AF52DE',
  insurance: '#FF9500',
  border: '#E5E7EB',
  borderStrong: '#D1D5DB',
  divider: '#F3F4F6',
  muted: '#6B7280',
};

export const darkColors: typeof lightColors = {
  surface: '#0B0B0F',
  onSurface: '#F9FAFB',
  surfaceSecondary: '#1C1C1E',
  onSurfaceSecondary: '#9CA3AF',
  surfaceTertiary: '#2C2C2E',
  onSurfaceTertiary: '#8E8E93',
  brand: '#F9FAFB',
  brandPrimary: '#F9FAFB',
  onBrandPrimary: '#111827',
  success: '#32D74B',
  warning: '#FFD60A',
  error: '#FF453A',
  info: '#0A84FF',
  income: '#32D74B',
  expense: '#FF453A',
  loan: '#0A84FF',
  investment: '#BF5AF2',
  insurance: '#FF9F0A',
  border: '#38383A',
  borderStrong: '#48484A',
  divider: '#2C2C2E',
  muted: '#8E8E93',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
export const radius = { sm: 6, md: 12, lg: 20, pill: 999 };
export const typography = {
  h1: { fontSize: 32, fontWeight: '700' as const },
  h2: { fontSize: 24, fontWeight: '700' as const },
  h3: { fontSize: 20, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodyBold: { fontSize: 15, fontWeight: '600' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
  small: { fontSize: 13, fontWeight: '400' as const },
};

export type ThemeColors = typeof lightColors;
export type ThemeMode = 'light' | 'dark' | 'system';

interface Ctx { colors: ThemeColors; mode: ThemeMode; setMode: (m: ThemeMode) => void; isDark: boolean; }
export const ThemeContext = createContext<Ctx>({ colors: lightColors, mode: 'system', setMode: () => {}, isDark: false });
export const useTheme = () => useContext(ThemeContext);

export function useResolvedColors(mode: ThemeMode): { colors: ThemeColors; isDark: boolean } {
  const scheme = useColorScheme();
  const isDark = mode === 'dark' || (mode === 'system' && scheme === 'dark');
  return { colors: isDark ? darkColors : lightColors, isDark };
}
