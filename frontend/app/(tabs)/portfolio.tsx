import { View, Text, ScrollView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useStore } from '@/src/store/store';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { formatINR, formatDate } from '@/src/utils/format';
import { Card, Amount, EmptyState, Button } from '@/src/components/ui';
import { totalInvested, totalCurrentValue, totalLoanOutstanding, totalMonthlyEMI, totalLifeCover, totalHealthCover, totalAnnualPremium } from '@/src/store/actions';

const TABS = [
  { key: 'investments', label: 'Investments' },
  { key: 'loans', label: 'Loans' },
  { key: 'insurance', label: 'Insurance' },
];

export default function Portfolio() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<string>('investments');
  const router = useRouter();
  useEffect(() => { if (params.tab) setTab(params.tab); }, [params.tab]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <View style={{ paddingTop: insets.top + spacing.md, backgroundColor: colors.surface, paddingBottom: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, marginBottom: spacing.md }}>
          <Text style={{ flex: 1, color: colors.onSurface, fontSize: 26, fontWeight: '700' }}>Portfolio</Text>
          <Pressable testID="portfolio-add" onPress={() => router.push(`/add/${tab === 'investments' ? 'investment' : tab === 'loans' ? 'loan' : 'policy'}`)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.brandPrimary, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="add" size={22} color={colors.onBrandPrimary} />
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }} style={{ height: 56 }}>
          {TABS.map(t => (
            <Pressable key={t.key} testID={`portfolio-tab-${t.key}`} onPress={() => setTab(t.key)} style={{ height: 36, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: tab === t.key ? colors.brandPrimary : colors.surfaceSecondary, borderWidth: 1, borderColor: tab === t.key ? colors.brandPrimary : colors.border, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Text style={{ color: tab === t.key ? colors.onBrandPrimary : colors.onSurface, fontSize: 13, fontWeight: '600' }}>{t.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 140 }}>
        {tab === 'investments' && <InvestmentsSection />}
        {tab === 'loans' && <LoansSection />}
        {tab === 'insurance' && <InsuranceSection />}
      </ScrollView>
    </View>
  );
}

function InvestmentsSection() {
  const { colors } = useTheme();
  const router = useRouter();
  const investments = useStore(s => s.investments);
  const invested = totalInvested(useStore.getState() as any);
  const value = totalCurrentValue(useStore.getState() as any);
  const pl = value - invested;
  const ret = invested ? (pl / invested) * 100 : 0;

  // Asset allocation by category
  const alloc: Record<string, number> = {};
  investments.forEach(i => { alloc[i.category] = (alloc[i.category] || 0) + i.currentValue; });
  const total = Object.values(alloc).reduce((a, b) => a + b, 0);
  const catLabel: Record<string, string> = { mutual_fund: 'Mutual Funds', sip: 'SIP', etf: 'ETFs', stock: 'Stocks', fd: 'Fixed Deposits', ppf: 'PPF', epf: 'EPF', nps: 'NPS', gold: 'Gold', silver: 'Silver', bond: 'Bonds', rd: 'RD', crypto: 'Crypto', real_estate: 'Real Estate', other: 'Other' };

  return (
    <View style={{ gap: spacing.md }}>
      <Card testID="invest-summary">
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' }}>Current Value</Text>
        <Amount value={value} size="xl" testID="invest-value" />
        <View style={{ flexDirection: 'row', marginTop: spacing.md, gap: spacing.lg }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.muted, fontSize: 12 }}>Invested</Text>
            <Amount value={invested} size="md" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.muted, fontSize: 12 }}>P/L</Text>
            <Amount value={pl} size="md" color={pl >= 0 ? colors.income : colors.expense} sign />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.muted, fontSize: 12 }}>Return</Text>
            <Text style={{ color: pl >= 0 ? colors.income : colors.expense, fontSize: 15, fontWeight: '700' }}>{ret.toFixed(2)}%</Text>
          </View>
        </View>
      </Card>
      <Pressable testID="sip-calendar-link" onPress={() => router.push('/tools/sip-calendar')} style={{ padding: spacing.md, backgroundColor: colors.surfaceSecondary, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Ionicons name="calendar-outline" size={22} color={colors.investment} />
        <Text style={{ flex: 1, color: colors.onSurface, fontWeight: '600' }}>SIP Calendar</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </Pressable>
      {total > 0 && (
        <Card>
          <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginBottom: spacing.md }}>Asset Allocation</Text>
          {Object.entries(alloc).sort((a, b) => b[1] - a[1]).map(([k, v]) => {
            const pct = (v / total) * 100;
            return (
              <View key={k} style={{ marginBottom: spacing.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ color: colors.onSurface, fontSize: 13 }}>{catLabel[k] || k}</Text>
                  <Text style={{ color: colors.muted, fontSize: 13, fontWeight: '600' }}>{pct.toFixed(1)}%</Text>
                </View>
                <View style={{ height: 6, backgroundColor: colors.surfaceTertiary, borderRadius: 3, overflow: 'hidden' }}>
                  <View style={{ height: 6, width: `${pct}%`, backgroundColor: colors.investment }} />
                </View>
              </View>
            );
          })}
        </Card>
      )}
      {investments.length === 0 ? (
        <EmptyState icon="trending-up-outline" title="No investments" sub="Add mutual funds, SIPs, stocks, ETFs, FDs, PPF, Gold, and more." action={<Button label="Add Investment" onPress={() => router.push('/add/investment')} testID="add-first-investment" />} />
      ) : (
        investments.map(inv => (
          <Card key={inv.id} testID={`inv-${inv.id}`} onPress={() => router.push(`/investment/${inv.id}`)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.investment + '22', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="trending-up" size={20} color={colors.investment} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700' }}>{inv.name}</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{catLabel[inv.category] || inv.category}{inv.provider ? ` · ${inv.provider}` : ''}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Amount value={inv.currentValue} size="md" />
                <Text style={{ color: inv.currentValue >= inv.totalInvested ? colors.income : colors.expense, fontSize: 12, fontWeight: '600' }}>{inv.totalInvested ? (((inv.currentValue - inv.totalInvested) / inv.totalInvested) * 100).toFixed(1) : '0'}%</Text>
              </View>
            </View>
          </Card>
        ))
      )}
    </View>
  );
}

function LoansSection() {
  const { colors } = useTheme();
  const router = useRouter();
  const loans = useStore(s => s.loans);
  const outstanding = totalLoanOutstanding(useStore.getState() as any);
  const emi = totalMonthlyEMI(useStore.getState() as any);
  return (
    <View style={{ gap: spacing.md }}>
      <Card testID="loans-summary">
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' }}>Total Outstanding</Text>
        <Amount value={outstanding} size="xl" color={colors.loan} testID="loan-outstanding" />
        <View style={{ flexDirection: 'row', marginTop: spacing.md, gap: spacing.lg }}>
          <View style={{ flex: 1 }}><Text style={{ color: colors.muted, fontSize: 12 }}>Monthly EMI</Text><Amount value={emi} size="md" /></View>
          <View style={{ flex: 1 }}><Text style={{ color: colors.muted, fontSize: 12 }}>Active Loans</Text><Text style={{ color: colors.onSurface, fontSize: 20, fontWeight: '700' }}>{loans.length}</Text></View>
        </View>
      </Card>
      <Pressable testID="loan-emi-calc" onPress={() => router.push('/tools/emi')} style={{ padding: spacing.md, backgroundColor: colors.surfaceSecondary, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Ionicons name="calculator-outline" size={22} color={colors.loan} />
        <Text style={{ flex: 1, color: colors.onSurface, fontWeight: '600' }}>EMI Calculator</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </Pressable>
      {loans.length === 0 ? (
        <EmptyState icon="cash-outline" title="No loans" sub="Track your home, personal, car and other loans." action={<Button label="Add Loan" onPress={() => router.push('/add/loan')} testID="add-first-loan" />} />
      ) : (
        loans.map(loan => {
          const paidPct = loan.disbursedAmount ? ((loan.disbursedAmount - loan.outstandingPrincipal) / loan.disbursedAmount) * 100 : 0;
          return (
            <Card key={loan.id} testID={`loan-${loan.id}`} onPress={() => router.push(`/loan/${loan.id}`)}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.loan + '22', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="cash" size={20} color={colors.loan} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700' }}>{loan.name}</Text>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>{loan.lender} · {loan.interestRate}% · {loan.tenureMonths - loan.emisPaid}m left</Text>
                </View>
                <Amount value={loan.outstandingPrincipal} size="md" color={colors.loan} />
              </View>
              <View style={{ height: 6, backgroundColor: colors.surfaceTertiary, borderRadius: 3, overflow: 'hidden', marginBottom: 6 }}>
                <View style={{ height: 6, width: `${paidPct}%`, backgroundColor: colors.loan }} />
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: colors.muted, fontSize: 11 }}>{paidPct.toFixed(1)}% paid</Text>
                <Text style={{ color: colors.muted, fontSize: 11 }}>EMI {formatINR(loan.emi, { compact: true })}</Text>
              </View>
            </Card>
          );
        })
      )}
    </View>
  );
}

function InsuranceSection() {
  const { colors } = useTheme();
  const router = useRouter();
  const policies = useStore(s => s.policies);
  const life = totalLifeCover(useStore.getState() as any);
  const health = totalHealthCover(useStore.getState() as any);
  const annual = totalAnnualPremium(useStore.getState() as any);
  const typeLabel: Record<string, string> = { term: 'Term', health: 'Health', life: 'Life', ulip: 'ULIP', personal_accident: 'Accident', car: 'Car', two_wheeler: 'Two-wheeler', home: 'Home', travel: 'Travel', other: 'Other' };
  const typeIcon: Record<string, any> = { term: 'shield-checkmark', health: 'medkit', life: 'heart', ulip: 'trending-up', car: 'car', two_wheeler: 'bicycle', home: 'home', travel: 'airplane', personal_accident: 'bandage', other: 'shield' };
  return (
    <View style={{ gap: spacing.md }}>
      <Card testID="ins-summary">
        <View style={{ flexDirection: 'row', gap: spacing.lg }}>
          <View style={{ flex: 1 }}><Text style={{ color: colors.muted, fontSize: 12 }}>Life Cover</Text><Amount value={life} size="lg" color={colors.insurance} compact /></View>
          <View style={{ flex: 1 }}><Text style={{ color: colors.muted, fontSize: 12 }}>Health Cover</Text><Amount value={health} size="lg" color={colors.insurance} compact /></View>
        </View>
        <View style={{ flexDirection: 'row', marginTop: spacing.md, gap: spacing.lg }}>
          <View style={{ flex: 1 }}><Text style={{ color: colors.muted, fontSize: 12 }}>Annual Premium</Text><Amount value={annual} size="md" /></View>
          <View style={{ flex: 1 }}><Text style={{ color: colors.muted, fontSize: 12 }}>Active Policies</Text><Text style={{ color: colors.onSurface, fontSize: 20, fontWeight: '700' }}>{policies.filter(p => p.status === 'active').length}</Text></View>
        </View>
      </Card>
      {policies.length === 0 ? (
        <EmptyState icon="shield-checkmark-outline" title="No policies" sub="Track term, health, ULIP and general insurance." action={<Button label="Add Policy" onPress={() => router.push('/add/policy')} testID="add-first-policy" />} />
      ) : (
        policies.map(p => {
          const days = p.renewalDate ? Math.round((new Date(p.renewalDate).getTime() - Date.now()) / 86400000) : null;
          const status = p.status === 'active' ? (days !== null && days < 30 ? colors.warning : colors.income) : p.status === 'lapsed' ? colors.expense : colors.muted;
          return (
            <Card key={p.id} testID={`policy-${p.id}`} onPress={() => router.push(`/policy/${p.id}`)}>
              <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.insurance + '22', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={typeIcon[p.type] || 'shield'} size={20} color={colors.insurance} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700' }}>{p.name}</Text>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>{typeLabel[p.type]} · {p.company}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: colors.onSurface, fontSize: 13, fontWeight: '700' }}>{formatINR(p.sumAssured, { compact: true })}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: status }} />
                    <Text style={{ color: status, fontSize: 11, fontWeight: '600' }}>{p.status}</Text>
                  </View>
                </View>
              </View>
              {p.renewalDate && (
                <Text style={{ color: colors.muted, fontSize: 11, marginTop: spacing.sm }}>Renewal: {formatDate(p.renewalDate)} {days !== null && days >= 0 ? `(${days}d)` : ''}</Text>
              )}
            </Card>
          );
        })
      )}
    </View>
  );
}
