import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme, spacing } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Field, Button, Chip, Card, EmptyState } from '@/src/components/ui';
import { parseAmount, formatINR } from '@/src/utils/format';

export default function AddPremium() {
  const { colors } = useTheme();
  const router = useRouter();
  const policies = useStore(s => s.policies);
  const accounts = useStore(s => s.accounts);
  const [policyId, setPolicyId] = useState(policies[0]?.id);
  const [accId, setAccId] = useState(accounts[0]?.id);
  const [amount, setAmount] = useState('');
  const [alloc, setAlloc] = useState('');
  const [charges, setCharges] = useState('');
  const policy = policies.find(p => p.id === policyId);
  const isULIP = policy?.type === 'ulip';

  const save = () => {
    if (!policy) return;
    const amt = parseAmount(amount) || policy.premium;
    if (amt <= 0) return;
    actions.addPremium(policy.id, amt, new Date().toISOString(), accId, isULIP ? parseAmount(alloc) || undefined : undefined, isULIP ? parseAmount(charges) || undefined : undefined);
    router.back();
  };

  if (policies.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.surface }}>
        <Header title="Insurance Premium" back={() => router.back()} />
        <EmptyState icon="shield-outline" title="No policies yet" sub="Add a policy first to record premiums." action={<Button label="Add Policy" onPress={() => router.replace('/add/policy')} />} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Pay Premium" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Select Policy</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
          {policies.map(p => <Chip key={p.id} label={p.name} selected={policyId === p.id} onPress={() => setPolicyId(p.id)} color={colors.insurance} />)}
        </View>
        {policy && (
          <Card style={{ marginBottom: spacing.lg }}>
            <Text style={{ color: colors.muted, fontSize: 12 }}>Standard Premium</Text>
            <Text style={{ color: colors.insurance, fontSize: 22, fontWeight: '800' }}>{formatINR(policy.premium)}</Text>
            <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>{policy.premiumFrequency}</Text>
          </Card>
        )}
        <Field label="Premium Amount (₹)" testID="premium-amount" value={amount} onChangeText={setAmount} placeholder={policy ? String(policy.premium) : '0'} keyboardType="decimal-pad" />
        {isULIP && (
          <>
            <Text style={{ color: colors.insurance, fontSize: 13, fontWeight: '700', marginBottom: spacing.sm }}>ULIP Breakdown (optional)</Text>
            <Field label="Investment Allocation (₹)" value={alloc} onChangeText={setAlloc} placeholder="Amount going to fund" keyboardType="decimal-pad" />
            <Field label="Insurance / Other Charges (₹)" value={charges} onChangeText={setCharges} placeholder="Mortality & charges" keyboardType="decimal-pad" />
          </>
        )}
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Paid From</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {accounts.map(a => <Chip key={a.id} label={a.name} selected={accId === a.id} onPress={() => setAccId(a.id)} />)}
        </View>
      </ScrollView>
      <View style={{ padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider }}>
        <Button testID="confirm-premium" label="Record Premium" onPress={save} />
      </View>
    </KeyboardAvoidingView>
  );
}
