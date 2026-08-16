import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useMemo } from 'react';
import { useTheme, spacing } from '@/src/theme/theme';
import { actions } from '@/src/store/actions';
import { Header, Field, Button, Chip, Card } from '@/src/components/ui';
import { parseAmount, formatINR } from '@/src/utils/format';
import { calcEMI } from '@/src/utils/finance';
import { LOAN_TYPES } from '@/src/store/types';

export default function AddLoan() {
  const { colors } = useTheme();
  const router = useRouter();
  const [name, setName] = useState('');
  const [lender, setLender] = useState('');
  const [type, setType] = useState('Personal Loan');
  const [sanctioned, setSanctioned] = useState('');
  const [disbursed, setDisbursed] = useState('');
  const [rate, setRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [emi, setEmi] = useState('');
  const [interestType, setInterestType] = useState<'fixed' | 'floating'>('fixed');
  const [procFee, setProcFee] = useState('');

  const p = parseAmount(disbursed) || parseAmount(sanctioned);
  const r = parseAmount(rate);
  const n = parseInt(tenure) || 0;
  const calc = useMemo(() => (p > 0 && r > 0 && n > 0 ? calcEMI(p, r, n) : null), [p, r, n]);
  const finalEMI = parseAmount(emi) || (calc ? Math.round(calc.emi) : 0);

  const save = () => {
    if (!name.trim() || p <= 0 || n <= 0 || finalEMI <= 0) return;
    actions.addLoan({
      name: name.trim(), lender: lender.trim(), loanType: type,
      sanctionedAmount: parseAmount(sanctioned) || p, disbursedAmount: p,
      startDate: new Date().toISOString(), interestRate: r, interestType,
      tenureMonths: n, emi: finalEMI, firstEmiDate: new Date().toISOString(),
      processingFee: parseAmount(procFee) || undefined,
    });
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Add Loan" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        <Field label="Loan Name" testID="loan-name" value={name} onChangeText={setName} placeholder="e.g. Axis Personal Loan" />
        <Field label="Lender / Bank" value={lender} onChangeText={setLender} placeholder="e.g. Axis Bank" />
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Loan Type</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
          {LOAN_TYPES.map(t => <Chip key={t} label={t} selected={type === t} onPress={() => setType(t)} color={colors.loan} />)}
        </View>
        <Field label="Sanctioned Amount (₹)" value={sanctioned} onChangeText={setSanctioned} placeholder="0" keyboardType="decimal-pad" />
        <Field label="Disbursed Amount (₹)" testID="loan-amount" value={disbursed} onChangeText={setDisbursed} placeholder="Defaults to sanctioned" keyboardType="decimal-pad" />
        <Field label="Interest Rate (% p.a.)" testID="loan-rate" value={rate} onChangeText={setRate} placeholder="e.g. 9.99" keyboardType="decimal-pad" />
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Interest Type</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.lg }}>
          <Chip label="Fixed" selected={interestType === 'fixed'} onPress={() => setInterestType('fixed')} color={colors.loan} />
          <Chip label="Floating" selected={interestType === 'floating'} onPress={() => setInterestType('floating')} color={colors.loan} />
        </View>
        <Field label="Tenure (months)" testID="loan-tenure" value={tenure} onChangeText={setTenure} placeholder="e.g. 48" keyboardType="number-pad" />
        {calc && (
          <Card style={{ marginBottom: spacing.md, backgroundColor: colors.loan + '11', borderColor: colors.loan + '33' }}>
            <Text style={{ color: colors.muted, fontSize: 12 }}>Calculated EMI</Text>
            <Text style={{ color: colors.loan, fontSize: 22, fontWeight: '800' }}>{formatINR(Math.round(calc.emi))}</Text>
            <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>Total Interest {formatINR(Math.round(calc.totalInterest), { compact: true })} · Total Payable {formatINR(Math.round(calc.totalPayable), { compact: true })}</Text>
          </Card>
        )}
        <Field label="EMI Amount (₹)" value={emi} onChangeText={setEmi} placeholder={calc ? `Auto: ${Math.round(calc.emi)}` : 'Enter EMI'} keyboardType="decimal-pad" />
        <Field label="Processing Fee (₹)" value={procFee} onChangeText={setProcFee} placeholder="Optional" keyboardType="decimal-pad" />
      </ScrollView>
      <View style={{ padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider }}>
        <Button testID="save-loan" label="Save Loan" onPress={save} disabled={!name.trim() || p <= 0 || n <= 0 || finalEMI <= 0} />
      </View>
    </KeyboardAvoidingView>
  );
}
