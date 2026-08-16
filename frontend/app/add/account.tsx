import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme, spacing } from '@/src/theme/theme';
import { actions } from '@/src/store/actions';
import { Header, Field, Button, Chip } from '@/src/components/ui';
import { parseAmount } from '@/src/utils/format';

const TYPES: { key: any; label: string }[] = [
  { key: 'cash', label: 'Cash' },
  { key: 'savings', label: 'Savings' },
  { key: 'current', label: 'Current' },
  { key: 'credit_card', label: 'Credit Card' },
  { key: 'other', label: 'Other' },
];

export default function AddAccount() {
  const { colors } = useTheme();
  const router = useRouter();
  const [name, setName] = useState('');
  const [type, setType] = useState<any>('savings');
  const [provider, setProvider] = useState('');
  const [opening, setOpening] = useState('');

  const save = () => {
    if (!name.trim()) return;
    actions.addAccount({ name: name.trim(), type, provider: provider.trim() || undefined, openingBalance: parseAmount(opening) });
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Add Account" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        <Field label="Account Name" testID="account-name" value={name} onChangeText={setName} placeholder="e.g. HDFC Savings" />
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Type</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
          {TYPES.map(t => <Chip key={t.key} label={t.label} selected={type === t.key} onPress={() => setType(t.key)} />)}
        </View>
        <Field label="Bank / Provider" value={provider} onChangeText={setProvider} placeholder="Optional" />
        <Field label="Opening Balance (₹)" value={opening} onChangeText={setOpening} placeholder="0" keyboardType="decimal-pad" />
      </ScrollView>
      <View style={{ padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider }}>
        <Button testID="save-account" label="Save Account" onPress={save} disabled={!name.trim()} />
      </View>
    </KeyboardAvoidingView>
  );
}
