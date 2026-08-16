import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme, spacing } from '@/src/theme/theme';
import { actions } from '@/src/store/actions';
import { Header } from '@/src/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { Keypad } from '@/src/components/keypad';

export default function SetPin() {
  const { colors } = useTheme();
  const router = useRouter();
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [first, setFirst] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const onDigit = (d: string) => {
    setError('');
    const next = (pin + d).slice(0, 4);
    setPin(next);
    if (next.length === 4) {
      if (step === 'enter') {
        setFirst(next); setPin(''); setStep('confirm');
      } else {
        if (next === first) {
          actions.updateSettings({ pinEnabled: true, pin: next });
          router.back();
        } else {
          setError('PINs do not match. Try again.');
          setPin(''); setFirst(''); setStep('enter');
        }
      }
    }
  };
  const onDelete = () => setPin(p => p.slice(0, -1));

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Set PIN" back={() => router.back()} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="lock-closed" size={40} color={colors.brandPrimary} />
        <Text style={{ color: colors.onSurface, fontSize: 18, fontWeight: '700', marginTop: spacing.md }}>{step === 'enter' ? 'Create a 4-digit PIN' : 'Confirm your PIN'}</Text>
        {error ? <Text style={{ color: colors.expense, fontSize: 13, marginTop: 8 }}>{error}</Text> : <Text style={{ color: colors.muted, fontSize: 13, marginTop: 8 }}>This protects your financial data</Text>}
        <View style={{ flexDirection: 'row', gap: 16, marginTop: spacing.xl }}>
          {[0, 1, 2, 3].map(i => (
            <View key={i} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: i < pin.length ? colors.brandPrimary : colors.surfaceTertiary, borderWidth: 1, borderColor: colors.border }} />
          ))}
        </View>
      </View>
      <Keypad onDigit={onDigit} onDelete={onDelete} />
    </View>
  );
}
