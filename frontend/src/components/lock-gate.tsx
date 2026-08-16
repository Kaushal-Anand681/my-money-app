import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import { useTheme, spacing } from '../theme/theme';
import { useStore } from '../store/store';
import { Ionicons } from '@expo/vector-icons';
import { Keypad } from './keypad';

export function LockGate({ onUnlock }: { onUnlock: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const settings = useStore(s => s.settings);
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const tryBiometric = async () => {
    if (!settings.biometricEnabled) return;
    const has = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (has && enrolled) {
      const res = await LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock MY MONEY' });
      if (res.success) onUnlock();
    }
  };
  useEffect(() => { tryBiometric(); }, []);

  const onDigit = (d: string) => {
    setError(false);
    const next = (pin + d).slice(0, 4);
    setPin(next);
    if (next.length === 4) {
      if (next === settings.pin) onUnlock();
      else { setError(true); setTimeout(() => setPin(''), 400); }
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface, paddingTop: insets.top }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.brandPrimary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="wallet" size={32} color={colors.onBrandPrimary} />
        </View>
        <Text style={{ color: colors.onSurface, fontSize: 22, fontWeight: '700', marginTop: spacing.lg }}>MY MONEY</Text>
        <Text style={{ color: error ? colors.expense : colors.muted, fontSize: 14, marginTop: 8 }}>{error ? 'Wrong PIN, try again' : 'Enter your PIN'}</Text>
        <View style={{ flexDirection: 'row', gap: 16, marginTop: spacing.xl }}>
          {[0, 1, 2, 3].map(i => (
            <View key={i} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: i < pin.length ? colors.brandPrimary : colors.surfaceTertiary, borderWidth: 1, borderColor: colors.border }} />
          ))}
        </View>
        {settings.biometricEnabled && (
          <Pressable testID="biometric-btn" onPress={tryBiometric} style={{ marginTop: spacing.xl, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="finger-print" size={22} color={colors.info} />
            <Text style={{ color: colors.info, fontSize: 14, fontWeight: '600' }}>Use Biometric</Text>
          </Pressable>
        )}
      </View>
      <Keypad onDigit={onDigit} onDelete={() => setPin(p => p.slice(0, -1))} />
    </View>
  );
}
