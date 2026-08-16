import { View, Text, StyleSheet, Pressable, ViewStyle, TextStyle, StyleProp, TextInput, TextInputProps } from 'react-native';
import { ReactNode } from 'react';
import { useTheme, spacing, radius, typography } from '../theme/theme';
import { formatINR } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';

export function Card({ children, style, onPress, testID }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; testID?: string }) {
  const { colors } = useTheme();
  const s: ViewStyle = { backgroundColor: colors.surfaceSecondary, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border };
  if (onPress) return <Pressable onPress={onPress} testID={testID} style={({ pressed }) => [s, style, pressed && { opacity: 0.85 }]}>{children}</Pressable>;
  return <View testID={testID} style={[s, style]}>{children}</View>;
}

export function Amount({ value, size = 'md', color, compact = false, sign = false, style, testID }: { value: number; size?: 'sm' | 'md' | 'lg' | 'xl'; color?: string; compact?: boolean; sign?: boolean; style?: StyleProp<TextStyle>; testID?: string }) {
  const { colors } = useTheme();
  const sizes: Record<string, number> = { sm: 13, md: 15, lg: 20, xl: 28 };
  const weight: Record<string, TextStyle['fontWeight']> = { sm: '600', md: '600', lg: '700', xl: '700' };
  return <Text testID={testID} style={[{ color: color || colors.onSurface, fontSize: sizes[size], fontWeight: weight[size], fontVariant: ['tabular-nums'] as any }, style]}>{formatINR(value, { compact, sign })}</Text>;
}

export function Chip({ label, selected, onPress, color, testID }: { label: string; selected?: boolean; onPress?: () => void; color?: string; testID?: string }) {
  const { colors } = useTheme();
  const bg = selected ? (color || colors.brandPrimary) : colors.surfaceSecondary;
  const fg = selected ? (colors.onBrandPrimary) : colors.onSurface;
  return (
    <Pressable testID={testID} onPress={onPress} style={{ height: 36, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: bg, borderWidth: 1, borderColor: selected ? bg : colors.border, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Text style={{ color: fg, fontSize: 13, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function Button({ label, onPress, variant = 'primary', icon, disabled, testID, style }: { label: string; onPress?: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; icon?: keyof typeof Ionicons.glyphMap; disabled?: boolean; testID?: string; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const map: Record<string, { bg: string; fg: string; border: string }> = {
    primary: { bg: colors.brandPrimary, fg: colors.onBrandPrimary, border: colors.brandPrimary },
    secondary: { bg: colors.surfaceSecondary, fg: colors.onSurface, border: colors.border },
    ghost: { bg: 'transparent', fg: colors.onSurface, border: 'transparent' },
    danger: { bg: colors.error, fg: '#fff', border: colors.error },
  };
  const c = map[variant];
  return (
    <Pressable testID={testID} onPress={disabled ? undefined : onPress} style={({ pressed }) => [{ backgroundColor: c.bg, borderColor: c.border, borderWidth: 1, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: 20, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, style]}>
      {icon && <Ionicons name={icon} size={18} color={c.fg} />}
      <Text style={{ color: c.fg, fontSize: 15, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function Row({ left, right, sub, icon, iconBg, onPress, testID }: { left: string; right?: ReactNode; sub?: string; icon?: keyof typeof Ionicons.glyphMap; iconBg?: string; onPress?: () => void; testID?: string }) {
  const { colors } = useTheme();
  const content = (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, gap: spacing.md }}>
      {icon && (
        <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: iconBg || colors.surfaceTertiary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={20} color={iconBg ? '#fff' : colors.onSurface} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '600' }}>{left}</Text>
        {sub && <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>{sub}</Text>}
      </View>
      {right}
    </View>
  );
  if (onPress) return <Pressable testID={testID} onPress={onPress}>{content}</Pressable>;
  return <View testID={testID}>{content}</View>;
}

export function Field({ label, value, onChangeText, placeholder, keyboardType, testID, right, ...rest }: TextInputProps & { label?: string; testID?: string; right?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: spacing.md }}>
      {label && <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>}
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceSecondary, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14 }}>
        <TextInput
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          keyboardType={keyboardType}
          style={{ flex: 1, color: colors.onSurface, fontSize: 15, paddingVertical: 14 }}
          {...rest}
        />
        {right}
      </View>
    </View>
  );
}

export function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl, marginBottom: spacing.md, paddingHorizontal: spacing.lg }}>
      <Text style={{ color: colors.onSurface, fontSize: 20, fontWeight: '700' }}>{title}</Text>
      {action}
    </View>
  );
}

export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: 1, backgroundColor: colors.divider }} />;
}

export function EmptyState({ title, sub, icon = 'wallet-outline', action }: { title: string; sub?: string; icon?: keyof typeof Ionicons.glyphMap; action?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 48, paddingHorizontal: spacing.xl }}>
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surfaceTertiary, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg }}>
        <Ionicons name={icon} size={32} color={colors.muted} />
      </View>
      <Text style={{ color: colors.onSurface, fontSize: 17, fontWeight: '600', marginBottom: 6 }}>{title}</Text>
      {sub && <Text style={{ color: colors.muted, fontSize: 14, textAlign: 'center', marginBottom: spacing.lg }}>{sub}</Text>}
      {action}
    </View>
  );
}

export function Toast({ message, type = 'success' }: { message: string; type?: 'success' | 'error' }) {
  const { colors } = useTheme();
  const bg = type === 'error' ? colors.error : colors.brandPrimary;
  const fg = type === 'error' ? '#fff' : colors.onBrandPrimary;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', bottom: 40, left: spacing.lg, right: spacing.lg, alignItems: 'center' }}>
      <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 20, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 8, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, elevation: 6 }}>
        <Ionicons name={type === 'error' ? 'alert-circle' : 'checkmark-circle'} size={18} color={fg} />
        <Text style={{ color: fg, fontSize: 14, fontWeight: '600' }}>{message}</Text>
      </View>
    </View>
  );
}

export function Header({ title, back, right, subtitle }: { title: string; back?: () => void; right?: ReactNode; subtitle?: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, backgroundColor: colors.surface, gap: spacing.md }}>
      {back && (
        <Pressable onPress={back} hitSlop={10} testID="header-back">
          <Ionicons name="chevron-back" size={26} color={colors.onSurface} />
        </Pressable>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.onSurface, fontSize: 22, fontWeight: '700' }}>{title}</Text>
        {subtitle && <Text style={{ color: colors.muted, fontSize: 13, marginTop: 2 }}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
}
