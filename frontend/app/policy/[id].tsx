import { View, Text, ScrollView, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { useTheme, spacing } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Card, Button, Amount } from '@/src/components/ui';
import { formatINR, formatDate } from '@/src/utils/format';
import { Ionicons } from '@expo/vector-icons';

export default function PolicyDetail() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const policy = useStore(s => s.policies.find(p => p.id === id));
  const allPremiums = useStore(s => s.premiums);
  const accounts = useStore(s => s.accounts);
  const premiums = useMemo(() => allPremiums.filter(pr => pr.policyId === id).sort((a, b) => b.date.localeCompare(a.date)), [allPremiums, id]);

  if (!policy) return <View style={{ flex: 1, backgroundColor: colors.surface }}><Header title="Policy" back={() => router.back()} /></View>;

  const isULIP = policy.type === 'ulip';
  const ulipPL = isULIP ? (policy.ulipCurrentValue || 0) - (policy.ulipTotalAllocated || 0) : 0;
  const totalPremiumsPaid = premiums.reduce((a, p) => a + p.amount, 0);
  const confirmDelete = () => { actions.deletePolicy(policy.id); router.back(); };
  const payPremium = () => { actions.addPremium(policy.id, policy.premium, new Date().toISOString(), accounts[0]?.id); };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title={policy.name} subtitle={`${policy.company}`} back={() => router.back()} right={<Pressable testID="delete-policy" onPress={confirmDelete} hitSlop={8}><Ionicons name="trash-outline" size={22} color={colors.expense} /></Pressable>} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {isULIP ? (
          <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md }}>
            <Card style={{ flex: 1, backgroundColor: colors.insurance }}>
              <Text style={{ color: '#fff', opacity: 0.85, fontSize: 11, fontWeight: '600', textTransform: 'uppercase' }}>Life Cover</Text>
              <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 4 }}>{formatINR(policy.sumAssured, { compact: true })}</Text>
              <Text style={{ color: '#fff', opacity: 0.85, fontSize: 11, marginTop: 4 }}>Insurance</Text>
            </Card>
            <Card style={{ flex: 1, backgroundColor: colors.investment }}>
              <Text style={{ color: '#fff', opacity: 0.85, fontSize: 11, fontWeight: '600', textTransform: 'uppercase' }}>Fund Value</Text>
              <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 4 }}>{formatINR(Math.round(policy.ulipCurrentValue || 0), { compact: true })}</Text>
              <Text style={{ color: '#fff', opacity: 0.85, fontSize: 11, marginTop: 4 }}>Investment</Text>
            </Card>
          </View>
        ) : (
          <Card style={{ backgroundColor: colors.insurance, marginBottom: spacing.md }}>
            <Text style={{ color: '#fff', opacity: 0.85, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' }}>{policy.type === 'health' ? 'Sum Insured' : 'Sum Assured / Cover'}</Text>
            <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800', marginTop: 4 }}>{formatINR(policy.sumAssured)}</Text>
            <Text style={{ color: '#fff', opacity: 0.9, fontSize: 13, marginTop: 4 }}>Premium {formatINR(policy.premium)} / {policy.premiumFrequency}</Text>
          </Card>
        )}

        <Card style={{ marginBottom: spacing.md }}>
          <StatRow label="Type" value={policy.type.replace('_', ' ')} />
          <StatRow label="Policy No." value={policy.policyNumber || '—'} />
          {policy.members ? <StatRow label="Members" value={policy.members.join(', ')} /> : null}
          <StatRow label="Start Date" value={formatDate(policy.startDate)} />
          {policy.renewalDate ? <StatRow label="Renewal Date" value={formatDate(policy.renewalDate)} /> : null}
          {policy.endDate ? <StatRow label="End Date" value={formatDate(policy.endDate)} /> : null}
          <StatRow label="Premium" value={`${formatINR(policy.premium)} / ${policy.premiumFrequency}`} />
          <StatRow label="Status" value={policy.status} color={policy.status === 'active' ? colors.income : colors.expense} />
          <StatRow label="Premiums Paid" value={formatINR(totalPremiumsPaid)} last />
        </Card>

        {isULIP && (
          <Card style={{ marginBottom: spacing.md }}>
            <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginBottom: spacing.sm }}>ULIP Breakdown</Text>
            <StatRow label="Fund Name" value={policy.ulipFundName || '—'} />
            <StatRow label="Fund Type" value={policy.ulipFundType || '—'} />
            <StatRow label="Units" value={(policy.ulipUnits || 0).toFixed(3)} />
            <StatRow label="Current NAV" value={formatINR(policy.ulipCurrentNAV || 0, { decimals: 2 } as any)} />
            <StatRow label="Total Allocated" value={formatINR(Math.round(policy.ulipTotalAllocated || 0))} />
            <StatRow label="Fund Value" value={formatINR(Math.round(policy.ulipCurrentValue || 0))} />
            <StatRow label="Investment P/L" value={formatINR(Math.round(ulipPL))} color={ulipPL >= 0 ? colors.income : colors.expense} last />
          </Card>
        )}

        <Button testID="pay-premium-btn" label={`Pay Premium ${formatINR(policy.premium)}`} icon="shield-checkmark-outline" onPress={payPremium} style={{ marginBottom: spacing.md }} />

        {premiums.length > 0 && (
          <Card>
            <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginBottom: spacing.sm }}>Premium History</Text>
            {premiums.map(pr => (
              <View key={pr.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
                <View>
                  <Text style={{ color: colors.onSurface, fontSize: 13, fontWeight: '600' }}>{formatINR(pr.amount)}</Text>
                  <Text style={{ color: colors.muted, fontSize: 11 }}>{formatDate(pr.date)}{pr.investmentAllocation ? ` · Alloc ${formatINR(pr.investmentAllocation, { compact: true })}` : ''}</Text>
                </View>
                <Text style={{ color: colors.income, fontSize: 12, fontWeight: '600' }}>{pr.status}</Text>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

function StatRow({ label, value, color, last }: { label: string; value: string; color?: string; last?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.divider }}>
      <Text style={{ color: colors.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: color || colors.onSurface, fontSize: 13, fontWeight: '700', textTransform: 'capitalize' }}>{value}</Text>
    </View>
  );
}
