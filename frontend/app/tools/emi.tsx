import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState, useMemo } from 'react';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { Header, Field, Card } from '@/src/components/ui';
import { parseAmount, formatINR } from '@/src/utils/format';
import { calcEMI } from '@/src/utils/finance';
import Svg, { Circle } from 'react-native-svg';

export default function EMICalculator() {
  const { colors } = useTheme();
  const router = useRouter();
  const [p, setP] = useState('1000000');
  const [r, setR] = useState('9');
  const [n, setN] = useState('60');

  const P = parseAmount(p), R = parseAmount(r), N = parseInt(n) || 0;
  const result = useMemo(() => (P > 0 && R > 0 && N > 0 ? calcEMI(P, R, N) : null), [P, R, N]);
  const intPct = result && result.totalPayable ? (result.totalInterest / result.totalPayable) * 100 : 0;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="EMI Calculator" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Field label="Loan Amount (₹)" testID="emi-principal" value={p} onChangeText={setP} keyboardType="decimal-pad" />
        <Field label="Interest Rate (% p.a.)" testID="emi-rate" value={r} onChangeText={setR} keyboardType="decimal-pad" />
        <Field label="Tenure (months)" testID="emi-tenure" value={n} onChangeText={setN} keyboardType="number-pad" />
        {result && (
          <Card style={{ marginTop: spacing.md }}>
            <View style={{ alignItems: 'center', marginBottom: spacing.lg }}>
              <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' }}>Monthly EMI</Text>
              <Text style={{ color: colors.loan, fontSize: 34, fontWeight: '800', marginTop: 4 }} testID="emi-result">{formatINR(Math.round(result.emi))}</Text>
            </View>
            <DonutChart intPct={intPct} intColor={colors.expense} prinColor={colors.loan} />
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, marginTop: spacing.md }}>
              <Legend color={colors.loan} label={`Principal ${(100 - intPct).toFixed(0)}%`} />
              <Legend color={colors.expense} label={`Interest ${intPct.toFixed(0)}%`} />
            </View>
            <View style={{ marginTop: spacing.lg }}>
              <Row label="Principal" value={formatINR(Math.round(P))} />
              <Row label="Total Interest" value={formatINR(Math.round(result.totalInterest))} color={colors.expense} />
              <Row label="Total Payable" value={formatINR(Math.round(result.totalPayable))} last />
            </View>
          </Card>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function DonutChart({ intPct, intColor, prinColor }: { intPct: number; intColor: string; prinColor: string }) {
  const r = 60, c = 2 * Math.PI * r, cx = 80, cy = 80;
  const intLen = (intPct / 100) * c;
  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={160} height={160}>
        <Circle cx={cx} cy={cy} r={r} stroke={prinColor} strokeWidth={20} fill="none" />
        <Circle cx={cx} cy={cy} r={r} stroke={intColor} strokeWidth={20} fill="none" strokeDasharray={`${intLen} ${c}`} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} />
      </Svg>
    </View>
  );
}
function Legend({ color, label }: { color: string; label: string }) {
  const { colors } = useTheme();
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} /><Text style={{ color: colors.muted, fontSize: 12 }}>{label}</Text></View>;
}
function Row({ label, value, color, last }: { label: string; value: string; color?: string; last?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.divider }}>
      <Text style={{ color: colors.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: color || colors.onSurface, fontSize: 14, fontWeight: '700' }}>{value}</Text>
    </View>
  );
}
