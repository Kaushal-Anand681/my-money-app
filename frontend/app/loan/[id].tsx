import { View, Text, ScrollView, Pressable, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, useMemo } from 'react';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Card, Amount, Button, Field } from '@/src/components/ui';
import { formatINR, formatDate, parseAmount } from '@/src/utils/format';
import { amortizationSchedule, calcPartPaymentImpact } from '@/src/utils/finance';
import { Ionicons } from '@expo/vector-icons';

export default function LoanDetail() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const loan = useStore(s => s.loans.find(l => l.id === id));
  const allPartPayments = useStore(s => s.partPayments);
  const accounts = useStore(s => s.accounts);
  const partPayments = useMemo(() => allPartPayments.filter(p => p.loanId === id), [allPartPayments, id]);
  const [tab, setTab] = useState<'overview' | 'schedule' | 'partpay'>('overview');
  const monthsLeft = loan ? loan.tenureMonths - loan.emisPaid : 0;
  const schedule = useMemo(() => loan ? amortizationSchedule(loan.outstandingPrincipal, loan.interestRate, monthsLeft, new Date().toISOString()) : [], [loan?.outstandingPrincipal, loan?.interestRate, monthsLeft]);

  if (!loan) return <View style={{ flex: 1, backgroundColor: colors.surface }}><Header title="Loan" back={() => router.back()} /><Text style={{ color: colors.muted, padding: spacing.lg }}>Loan not found.</Text></View>;

  const paidPct = loan.disbursedAmount ? ((loan.disbursedAmount - loan.outstandingPrincipal) / loan.disbursedAmount) * 100 : 0;

  const confirmDelete = () => { actions.deleteLoan(loan.id); router.back(); };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title={loan.name} subtitle={`${loan.lender} · ${loan.loanType}`} back={() => router.back()} right={<Pressable testID="delete-loan" onPress={confirmDelete} hitSlop={8}><Ionicons name="trash-outline" size={22} color={colors.expense} /></Pressable>} />
      <View style={{ flexDirection: 'row', paddingHorizontal: spacing.lg, gap: 8, marginBottom: spacing.sm }}>
        {(['overview', 'schedule', 'partpay'] as const).map(t => (
          <Pressable key={t} testID={`loan-tab-${t}`} onPress={() => setTab(t)} style={{ flex: 1, paddingVertical: 8, borderRadius: radius.md, backgroundColor: tab === t ? colors.brandPrimary : colors.surfaceSecondary, borderWidth: 1, borderColor: tab === t ? colors.brandPrimary : colors.border, alignItems: 'center' }}>
            <Text style={{ color: tab === t ? colors.onBrandPrimary : colors.onSurface, fontSize: 13, fontWeight: '600' }}>{t === 'partpay' ? 'Part-Pay' : t[0].toUpperCase() + t.slice(1)}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'overview' && (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
          <Card style={{ backgroundColor: colors.loan, marginBottom: spacing.md }}>
            <Text style={{ color: '#fff', opacity: 0.8, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' }}>Outstanding Principal</Text>
            <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800', marginTop: 4 }}>{formatINR(loan.outstandingPrincipal)}</Text>
            <View style={{ height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3, overflow: 'hidden', marginTop: spacing.md }}>
              <View style={{ height: 6, width: `${paidPct}%`, backgroundColor: '#fff' }} />
            </View>
            <Text style={{ color: '#fff', opacity: 0.9, fontSize: 12, marginTop: 6 }}>{paidPct.toFixed(1)}% repaid · {monthsLeft} months left</Text>
          </Card>
          <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md }}>
            <Button testID="pay-emi-btn" label="Pay EMI" icon="wallet-outline" onPress={() => actions.payEMI(loan.id, { accountId: accounts[0]?.id })} style={{ flex: 1 }} />
            <Button label="Part-Pay" variant="secondary" icon="flash-outline" onPress={() => setTab('partpay')} style={{ flex: 1 }} />
          </View>
          <Card>
            <StatRow label="EMI Amount" value={formatINR(loan.emi)} />
            <StatRow label="Interest Rate" value={`${loan.interestRate}% (${loan.interestType})`} />
            <StatRow label="Sanctioned" value={formatINR(loan.sanctionedAmount)} />
            <StatRow label="Disbursed" value={formatINR(loan.disbursedAmount)} />
            <StatRow label="EMIs Paid" value={`${loan.emisPaid} / ${loan.tenureMonths}`} />
            <StatRow label="Principal Paid" value={formatINR(Math.round(loan.principalPaid))} />
            <StatRow label="Interest Paid" value={formatINR(Math.round(loan.interestPaid))} />
            <StatRow label="Part-payments" value={formatINR(loan.partPaymentsTotal)} />
            <StatRow label="Interest Saved" value={formatINR(Math.round(loan.interestSaved))} color={colors.income} last />
          </Card>
          {partPayments.length > 0 && (
            <Card style={{ marginTop: spacing.md }}>
              <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginBottom: spacing.sm }}>Part-Payment History</Text>
              {partPayments.map(pp => (
                <View key={pp.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
                  <View>
                    <Text style={{ color: colors.onSurface, fontSize: 13, fontWeight: '600' }}>{formatINR(pp.amount)}</Text>
                    <Text style={{ color: colors.muted, fontSize: 11 }}>{formatDate(pp.date)} · {pp.strategy === 'reduce_tenure' ? 'Reduce tenure' : 'Reduce EMI'}</Text>
                  </View>
                  <Text style={{ color: colors.income, fontSize: 12, fontWeight: '600' }}>Saved {formatINR(Math.round(pp.interestSaved), { compact: true })}</Text>
                </View>
              ))}
            </Card>
          )}
        </ScrollView>
      )}

      {tab === 'schedule' && (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
          <View style={{ flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 2, borderBottomColor: colors.border }}>
            <Text style={{ width: 30, color: colors.muted, fontSize: 11, fontWeight: '700' }}>#</Text>
            <Text style={{ flex: 1, color: colors.muted, fontSize: 11, fontWeight: '700' }}>Due</Text>
            <Text style={{ flex: 1, color: colors.muted, fontSize: 11, fontWeight: '700', textAlign: 'right' }}>Principal</Text>
            <Text style={{ flex: 1, color: colors.muted, fontSize: 11, fontWeight: '700', textAlign: 'right' }}>Interest</Text>
            <Text style={{ flex: 1, color: colors.muted, fontSize: 11, fontWeight: '700', textAlign: 'right' }}>Balance</Text>
          </View>
          {schedule.map(row => (
            <View key={row.n} style={{ flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
              <Text style={{ width: 30, color: colors.onSurface, fontSize: 11 }}>{loan.emisPaid + row.n}</Text>
              <Text style={{ flex: 1, color: colors.onSurface, fontSize: 11 }}>{formatDate(row.dueDate)}</Text>
              <Text style={{ flex: 1, color: colors.onSurface, fontSize: 11, textAlign: 'right' }}>{formatINR(Math.round(row.principal), { compact: true })}</Text>
              <Text style={{ flex: 1, color: colors.expense, fontSize: 11, textAlign: 'right' }}>{formatINR(Math.round(row.interest), { compact: true })}</Text>
              <Text style={{ flex: 1, color: colors.muted, fontSize: 11, textAlign: 'right' }}>{formatINR(Math.round(row.balance), { compact: true })}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {tab === 'partpay' && <PartPayTab loan={loan} accounts={accounts} onDone={() => setTab('overview')} />}
    </View>
  );
}

function PartPayTab({ loan, accounts, onDone }: any) {
  const { colors } = useTheme();
  const [amount, setAmount] = useState('');
  const [charges, setCharges] = useState('');
  const [strategy, setStrategy] = useState<'reduce_tenure' | 'reduce_emi'>('reduce_tenure');
  const monthsLeft = loan.tenureMonths - loan.emisPaid;
  const amt = parseAmount(amount);
  const valid = amt > 0 && amt <= loan.outstandingPrincipal;
  const impact = useMemo(() => (valid ? calcPartPaymentImpact(loan.outstandingPrincipal, loan.interestRate, loan.emi, monthsLeft, amt) : null), [amt, loan]);

  const confirm = () => {
    if (!valid) return;
    actions.addPartPayment(loan.id, amt, parseAmount(charges), strategy, accounts[0]?.id);
    onDone();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Card style={{ marginBottom: spacing.md }}>
          <Text style={{ color: colors.muted, fontSize: 12 }}>Current Outstanding</Text>
          <Amount value={loan.outstandingPrincipal} size="lg" color={colors.loan} />
        </Card>
        <Field label="Part-payment Amount (₹)" testID="partpay-amount" value={amount} onChangeText={setAmount} placeholder="0" keyboardType="decimal-pad" />
        {amt > loan.outstandingPrincipal && <Text style={{ color: colors.expense, fontSize: 12, marginBottom: spacing.md, marginTop: -8 }}>Cannot exceed outstanding principal.</Text>}
        <Field label="Prepayment Charges (₹)" value={charges} onChangeText={setCharges} placeholder="0 (optional)" keyboardType="decimal-pad" />
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Strategy</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.lg }}>
          <Pressable testID="strategy-tenure" onPress={() => setStrategy('reduce_tenure')} style={{ flex: 1, padding: 14, borderRadius: radius.md, backgroundColor: strategy === 'reduce_tenure' ? colors.loan : colors.surfaceSecondary, borderWidth: 1, borderColor: strategy === 'reduce_tenure' ? colors.loan : colors.border, alignItems: 'center' }}>
            <Text style={{ color: strategy === 'reduce_tenure' ? '#fff' : colors.onSurface, fontWeight: '700', fontSize: 13 }}>Reduce Tenure</Text>
          </Pressable>
          <Pressable testID="strategy-emi" onPress={() => setStrategy('reduce_emi')} style={{ flex: 1, padding: 14, borderRadius: radius.md, backgroundColor: strategy === 'reduce_emi' ? colors.loan : colors.surfaceSecondary, borderWidth: 1, borderColor: strategy === 'reduce_emi' ? colors.loan : colors.border, alignItems: 'center' }}>
            <Text style={{ color: strategy === 'reduce_emi' ? '#fff' : colors.onSurface, fontWeight: '700', fontSize: 13 }}>Reduce EMI</Text>
          </Pressable>
        </View>
        {impact && (
          <Card style={{ backgroundColor: colors.income + '11', borderColor: colors.income + '33' }}>
            <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginBottom: spacing.sm }}>Impact Preview</Text>
            <StatRow label="Outstanding Before" value={formatINR(Math.round(impact.outstandingBefore))} />
            <StatRow label="Outstanding After" value={formatINR(Math.round(impact.outstandingAfter))} />
            {strategy === 'reduce_tenure' ? (
              <>
                <StatRow label="New Tenure Left" value={`${impact.newMonthsLeft} months`} />
                <StatRow label="Tenure Saved" value={`${impact.tenureSavedMonths} months`} color={colors.income} />
                <StatRow label="Interest Saved" value={formatINR(Math.round(impact.interestSavedTenure))} color={colors.income} last />
              </>
            ) : (
              <>
                <StatRow label="New EMI" value={formatINR(Math.round(impact.newEMI))} />
                <StatRow label="EMI Reduction" value={formatINR(Math.round(impact.emiReduction))} color={colors.income} />
                <StatRow label="Interest Saved" value={formatINR(Math.round(impact.interestSavedEMI))} color={colors.income} last />
              </>
            )}
          </Card>
        )}
      </ScrollView>
      <View style={{ padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider }}>
        <Button testID="confirm-partpay" label="Confirm Part-Payment" onPress={confirm} disabled={!valid} />
      </View>
    </KeyboardAvoidingView>
  );
}

function StatRow({ label, value, color, last }: { label: string; value: string; color?: string; last?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.divider }}>
      <Text style={{ color: colors.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: color || colors.onSurface, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] as any }}>{value}</Text>
    </View>
  );
}
