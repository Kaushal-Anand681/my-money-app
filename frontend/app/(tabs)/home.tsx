import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { useStore } from '@/src/store/store';
import { netWorth, totalAssets, totalLiabilities, monthTotals, totalInvested, totalCurrentValue, totalLoanOutstanding, totalMonthlyEMI, totalLifeCover, totalHealthCover, totalAnnualPremium } from '@/src/store/actions';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { formatINR, monthKey, monthName } from '@/src/utils/format';
import { Card, Amount, Row, Divider } from '@/src/components/ui';
import { InsightsCard } from '@/src/components/insights-card';

export default function Home() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const s = useStore();
  const now = new Date();
  const thisKey = monthKey(now);
  const lastKey = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));

  const nw = netWorth(s as any);
  const assets = totalAssets(s as any);
  const liab = totalLiabilities(s as any);
  const thisMonth = monthTotals(s as any, thisKey);
  const lastMonth = monthTotals(s as any, lastKey);
  const nwChange = useMemo(() => {
    const snaps = [...s.snapshots].sort((a, b) => a.date.localeCompare(b.date));
    const lastSnap = snaps[snaps.length - 2];
    if (!lastSnap) return { abs: 0, pct: 0 };
    const abs = nw - lastSnap.netWorth;
    const pct = lastSnap.netWorth ? (abs / lastSnap.netWorth) * 100 : 0;
    return { abs, pct };
  }, [s.snapshots, nw]);

  const invInvested = totalInvested(s as any);
  const invValue = totalCurrentValue(s as any);
  const invPL = invValue - invInvested;
  const invRet = invInvested ? (invPL / invInvested) * 100 : 0;

  const activePolicies = s.policies.filter(p => p.status === 'active');
  const nextPremium = activePolicies
    .filter(p => p.nextPremiumDate || p.renewalDate)
    .map(p => ({ p, d: new Date(p.nextPremiumDate || p.renewalDate!) }))
    .sort((a, b) => a.d.getTime() - b.d.getTime())[0];

  const recent = [...s.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.surface }} contentContainerStyle={{ paddingTop: insets.top + spacing.md, paddingBottom: 120 }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', paddingHorizontal: spacing.lg, alignItems: 'center', marginBottom: spacing.lg }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.muted, fontSize: 13 }}>Welcome to</Text>
          <Text style={{ color: colors.onSurface, fontSize: 24, fontWeight: '700' }}>MY MONEY</Text>
        </View>
        <Pressable testID="open-settings" onPress={() => router.push('/settings')} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceSecondary, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }}>
          <Ionicons name="settings-outline" size={20} color={colors.onSurface} />
        </Pressable>
      </View>

      {/* Hero: Net Worth */}
      <View style={{ paddingHorizontal: spacing.lg }}>
        <Card testID="net-worth-card" style={{ backgroundColor: isDark ? '#1C1C1E' : '#111827' }}>
          <Text style={{ color: '#9CA3AF', fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 }}>Net Worth</Text>
          <Amount value={nw} size="xl" color="#fff" testID="net-worth-value" style={{ marginTop: spacing.sm }} />
          <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm }}>
            <Text style={{ color: nwChange.abs >= 0 ? '#32D74B' : '#FF453A', fontSize: 13, fontWeight: '600' }}>
              {nwChange.abs >= 0 ? '▲' : '▼'} {formatINR(Math.abs(nwChange.abs), { compact: true })} ({nwChange.pct.toFixed(1)}%)
            </Text>
            <Text style={{ color: '#9CA3AF', fontSize: 13 }}>this month</Text>
          </View>
          <View style={{ flexDirection: 'row', marginTop: spacing.lg, gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#9CA3AF', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Assets</Text>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700', marginTop: 4 }}>{formatINR(assets, { compact: true })}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#9CA3AF', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Liabilities</Text>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700', marginTop: 4 }}>{formatINR(liab, { compact: true })}</Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Monthly Cash Flow */}
      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.lg }}>
        <Card testID="cash-flow-card">
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
            <Text style={{ color: colors.onSurface, fontSize: 17, fontWeight: '700' }}>Monthly Cash Flow</Text>
            <Text style={{ color: colors.muted, fontSize: 13 }}>{monthName(thisKey)}</Text>
          </View>
          <CashRow label="Income" amount={thisMonth.income} color={colors.income} />
          <CashRow label="Expenses" amount={-thisMonth.expense} color={colors.expense} />
          <CashRow label="Loan EMI" amount={-thisMonth.loanEmi} color={colors.loan} />
          <CashRow label="Investments" amount={-thisMonth.investment} color={colors.investment} />
          <CashRow label="Insurance" amount={-thisMonth.insurance} color={colors.insurance} />
          <View style={{ height: 1, backgroundColor: colors.divider, marginVertical: spacing.sm }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 }}>
            <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700' }}>Remaining Cash</Text>
            <Amount value={thisMonth.remaining} size="lg" color={thisMonth.remaining >= 0 ? colors.income : colors.expense} testID="remaining-cash" />
          </View>
        </Card>
      </View>

      {/* Spending Insights */}
      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.lg }}>
        <InsightsCard compact />
      </View>

      {/* Pillars */}
      <View style={{ flexDirection: 'row', paddingHorizontal: spacing.lg, marginTop: spacing.lg, gap: spacing.md }}>
        <PillarCard color={colors.loan} icon="cash-outline" label="Loans" primary={formatINR(totalLoanOutstanding(s as any), { compact: true })} sub={`EMI ${formatINR(totalMonthlyEMI(s as any), { compact: true })}/mo`} onPress={() => router.push('/(tabs)/portfolio?tab=loans')} testID="pillar-loans" />
        <PillarCard color={colors.investment} icon="trending-up-outline" label="Invested" primary={formatINR(invValue, { compact: true })} sub={`${invPL >= 0 ? '+' : ''}${invRet.toFixed(1)}%`} onPress={() => router.push('/(tabs)/portfolio?tab=investments')} testID="pillar-invest" />
      </View>
      <View style={{ flexDirection: 'row', paddingHorizontal: spacing.lg, marginTop: spacing.md, gap: spacing.md }}>
        <PillarCard color={colors.insurance} icon="shield-checkmark-outline" label="Life Cover" primary={formatINR(totalLifeCover(s as any), { compact: true })} sub={`Health ${formatINR(totalHealthCover(s as any), { compact: true })}`} onPress={() => router.push('/(tabs)/portfolio?tab=insurance')} testID="pillar-insurance" />
        <PillarCard color={colors.success} icon="flag-outline" label="Goals" primary={`${s.goals.length}`} sub={s.goals[0] ? s.goals[0].name : 'Set a goal'} onPress={() => router.push('/goals')} testID="pillar-goals" />
      </View>

      {/* Insurance Reminder */}
      {nextPremium && (
        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.lg }}>
          <Card>
            <Row icon="alarm-outline" iconBg={colors.insurance} left={`Next: ${nextPremium.p.name}`} sub={nextPremium.d.toLocaleDateString('en-GB')} right={<Amount value={nextPremium.p.premium} size="md" />} />
          </Card>
        </View>
      )}

      {/* Recent Transactions */}
      <View style={{ marginTop: spacing.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, marginBottom: spacing.sm }}>
          <Text style={{ color: colors.onSurface, fontSize: 17, fontWeight: '700' }}>Recent Transactions</Text>
          <Pressable onPress={() => router.push('/(tabs)/transactions')}><Text style={{ color: colors.info, fontSize: 13, fontWeight: '600' }}>See all</Text></Pressable>
        </View>
        <View style={{ paddingHorizontal: spacing.lg }}>
          {recent.length === 0 ? (
            <Card><Text style={{ color: colors.muted, textAlign: 'center', padding: spacing.md }}>No transactions yet. Tap + to add.</Text></Card>
          ) : (
            <Card style={{ padding: 0, paddingHorizontal: spacing.lg }}>
              {recent.map((t, idx) => (
                <View key={t.id}>
                  <TxnRow txn={t} />
                  {idx < recent.length - 1 && <Divider />}
                </View>
              ))}
            </Card>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

function CashRow({ label, amount, color }: { label: string; amount: number; color: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
        <Text style={{ color: colors.onSurface, fontSize: 14 }}>{label}</Text>
      </View>
      <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] as any }}>{formatINR(amount, { sign: amount < 0 })}</Text>
    </View>
  );
}

function PillarCard({ color, icon, label, primary, sub, onPress, testID }: { color: string; icon: any; label: string; primary: string; sub: string; onPress: () => void; testID?: string }) {
  const { colors } = useTheme();
  return (
    <Pressable testID={testID} onPress={onPress} style={{ flex: 1, backgroundColor: colors.surfaceSecondary, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border }}>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' }}>{label}</Text>
      <Text style={{ color: colors.onSurface, fontSize: 18, fontWeight: '700', marginTop: 2 }}>{primary}</Text>
      <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>{sub}</Text>
    </Pressable>
  );
}

function TxnRow({ txn }: { txn: any }) {
  const { colors } = useTheme();
  const router = useRouter();
  const isIncome = ['income', 'dividend', 'interest', 'sale', 'refund'].includes(txn.type);
  const color = isIncome ? colors.income : txn.type === 'loan_emi' || txn.type === 'loan_part_payment' ? colors.loan : txn.type === 'investment' ? colors.investment : txn.type === 'insurance_premium' ? colors.insurance : colors.expense;
  const iconMap: Record<string, any> = { income: 'arrow-down-circle', expense: 'arrow-up-circle', loan_emi: 'cash', loan_part_payment: 'cash', investment: 'trending-up', insurance_premium: 'shield-checkmark', dividend: 'gift', interest: 'add-circle', sale: 'arrow-down-circle', refund: 'return-down-back', transfer: 'swap-horizontal' };
  const icon = iconMap[txn.type] || 'ellipse';
  return (
    <Pressable testID={`home-txn-${txn.id}`} onPress={() => router.push(`/transaction/${txn.id}`)} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, gap: spacing.md }}>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '600' }}>{txn.category || txn.type}</Text>
        <Text style={{ color: colors.muted, fontSize: 12 }}>{new Date(txn.date).toLocaleDateString('en-GB')}{txn.notes ? ` · ${txn.notes}` : ''}</Text>
      </View>
      <Text style={{ color, fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] as any }}>{isIncome ? '+' : '-'}{formatINR(txn.amount)}</Text>
    </Pressable>
  );
}
