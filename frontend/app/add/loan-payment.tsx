import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme, spacing } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Button, Card, Amount, EmptyState, Chip } from '@/src/components/ui';
import { formatINR } from '@/src/utils/format';

export default function AddLoanPayment() {
  const { colors } = useTheme();
  const router = useRouter();
  const loans = useStore(s => s.loans);
  const accounts = useStore(s => s.accounts);
  const [loanId, setLoanId] = useState(loans[0]?.id);
  const [accId, setAccId] = useState(accounts[0]?.id);
  const loan = loans.find(l => l.id === loanId);

  const pay = () => {
    if (!loan) return;
    actions.payEMI(loan.id, { accountId: accId });
    router.back();
  };

  if (loans.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.surface }}>
        <Header title="Loan Payment" back={() => router.back()} />
        <EmptyState icon="cash-outline" title="No loans yet" sub="Add a loan first to record EMI payments." action={<Button label="Add Loan" onPress={() => router.replace('/add/loan')} />} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Pay EMI" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 80 }}>
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Select Loan</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
          {loans.map(l => <Chip key={l.id} label={l.name} selected={loanId === l.id} onPress={() => setLoanId(l.id)} color={colors.loan} />)}
        </View>
        {loan && (
          <Card style={{ marginBottom: spacing.lg }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm }}>
              <Text style={{ color: colors.muted }}>EMI Amount</Text>
              <Amount value={loan.emi} size="md" color={colors.loan} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm }}>
              <Text style={{ color: colors.muted }}>Outstanding</Text>
              <Text style={{ color: colors.onSurface, fontWeight: '600' }}>{formatINR(loan.outstandingPrincipal)}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.muted }}>EMIs Paid</Text>
              <Text style={{ color: colors.onSurface, fontWeight: '600' }}>{loan.emisPaid} / {loan.tenureMonths}</Text>
            </View>
          </Card>
        )}
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Paid From</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {accounts.map(a => <Chip key={a.id} label={a.name} selected={accId === a.id} onPress={() => setAccId(a.id)} />)}
        </View>
      </ScrollView>
      <View style={{ padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider }}>
        <Button testID="confirm-emi" label={`Pay EMI ${loan ? formatINR(loan.emi) : ''}`} onPress={pay} disabled={!loan || loan.outstandingPrincipal <= 0} />
      </View>
    </View>
  );
}
