import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, spacing } from '../theme/theme';
import { Ionicons } from '@expo/vector-icons';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

export function Keypad({ onDigit, onDelete }: { onDigit: (d: string) => void; onDelete: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.xl, paddingBottom: insets.bottom + spacing.lg }}>
      {KEYS.map((k, i) => (
        <View key={i} style={{ width: '33.33%', alignItems: 'center', paddingVertical: 10 }}>
          {k === '' ? <View style={{ width: 72, height: 72 }} /> : k === 'del' ? (
            <Pressable testID="keypad-del" onPress={onDelete} style={{ width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="backspace-outline" size={26} color={colors.onSurface} />
            </Pressable>
          ) : (
            <Pressable testID={`keypad-${k}`} onPress={() => onDigit(k)} style={({ pressed }) => ({ width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? colors.surfaceTertiary : colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border })}>
              <Text style={{ color: colors.onSurface, fontSize: 26, fontWeight: '600' }}>{k}</Text>
            </Pressable>
          )}
        </View>
      ))}
    </View>
  );
}
