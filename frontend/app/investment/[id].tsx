import { View, Text, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, useMemo } from 'react';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Card, Amount, Button, Field } from '@/src/components/ui';
import { formatINR, formatDate, parseAmount, formatDateLong } from '@/src/utils/format';
import { fdMaturity } from '@/src/utils/finance';
import { Ionicons } from '@expo/vector-icons';

export default function InvestmentDetail() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const inv = useStore(s => s.investments.find(i => i.id === id));
  const allTxns = useStore(s => s.investmentTxns);
  const accounts = useStore(s => s.accounts);
  const txns = useMemo(() => allTxns.filter(t => t.investmentId === id).sort((a, b) => b.date.localeCompare(a.date)), [allTxns, id]);
  const [showAdd, setShowAdd] = useState(false);
  const [showPrice, setShowPrice] = useState(false);
  const [newPrice, setNewPrice] = useState('');
  const [buyAmt, setBuyAmt] = useState('');
  const [buyUnits, setBuyUnits] = useState('');
  const [buyType, setBuyType] = useState<'buy' | 'sell' | 'sip' | 'dividend'>('buy');

  if (!inv) return <View style={{ flex: 1, backgroundColor: colors.surface }}><Header title="Investment" back={() => router.back()} /></View>;

  const pl = inv.currentValue - inv.totalInvested;
  const ret = inv.totalInvested ? (pl / inv.totalInvested) * 100 : 0;
  const isFD = inv.category === 'fd' || inv.category === 'rd';
  const isMarket = ['mutual_fund', 'sip', 'etf', 'stock', 'gold', 'silver', 'bond', 'crypto'].includes(inv.category);

  const updatePrice = () => {
    const p = parseAmount(newPrice);
    if (p <= 0) return;
    actions.updateInvestment(inv.id, { currentPrice: p, currentValue: inv.units * p, lastPriceUpdate: new Date().toISOString() });
    setShowPrice(false); setNewPrice('');
  };
  const addTxn = () => {
    const amt = parseAmount(buyAmt);
    if (amt <= 0) return;
    const units = parseAmount(buyUnits) || (inv.currentPrice ? amt / inv.currentPrice : 0);
    actions.addInvestmentTxn(inv.id, { type: buyType, date: new Date().toISOString(), units, price: units ? amt / units : inv.currentPrice, amount: amt }, accounts[0]?.id);
    setShowAdd(false); setBuyAmt(''); setBuyUnits('');
  };
  const confirmDelete = () => { actions.deleteInvestment(inv.id); router.back(); };

  const fdMat = isFD && inv.startDate && inv.maturityDate && inv.interestRate ? fdMaturity(inv.totalInvested, inv.interestRate, inv.startDate, inv.maturityDate) : inv.maturityAmount;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title={inv.name} subtitle={inv.provider} back={() => router.back()} right={<Pressable testID="delete-investment" onPress={confirmDelete} hitSlop={8}><Ionicons name="trash-outline" size={22} color={colors.expense} /></Pressable>} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Card style={{ backgroundColor: colors.investment, marginBottom: spacing.md }}>
          <Text style={{ color: '#fff', opacity: 0.85, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' }}>Current Value</Text>
          <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800', marginTop: 4 }}>{formatINR(Math.round(inv.currentValue))}</Text>
          <Text style={{ color: '#fff', opacity: 0.95, fontSize: 14, fontWeight: '600', marginTop: 4 }}>{pl >= 0 ? '▲' : '▼'} {formatINR(Math.abs(Math.round(pl)))} ({ret.toFixed(2)}%)</Text>
        </Card>

        <Card style={{ marginBottom: spacing.md }}>
          <StatRow label="Invested" value={formatINR(Math.round(inv.totalInvested))} />
          {isMarket && <StatRow label="Units / Shares" value={inv.units.toFixed(3)} />}
          {isMarket && <StatRow label="Avg Price / NAV" value={formatINR(inv.avgPrice, { decimals: 2 } as any)} />}
          {isMarket && <StatRow label="Current Price" value={formatINR(inv.currentPrice, { decimals: 2 } as any)} />}
          {isFD && inv.interestRate ? <StatRow label="Interest Rate" value={`${inv.interestRate}%`} /> : null}
          {isFD && inv.maturityDate ? <StatRow label="Maturity Date" value={formatDate(inv.maturityDate)} /> : null}
          {isFD && fdMat ? <StatRow label="Maturity Amount" value={formatINR(Math.round(fdMat))} color={colors.income} /> : null}
          {inv.sipAmount ? <StatRow label="SIP Amount" value={`${formatINR(inv.sipAmount)}/mo`} /> : null}
          <StatRow label="P/L" value={formatINR(Math.round(pl))} color={pl >= 0 ? colors.income : colors.expense} last />
          {inv.lastPriceUpdate && <Text style={{ color: colors.muted, fontSize: 11, marginTop: 8, fontStyle: 'italic' }}>Price updated {formatDateLong(inv.lastPriceUpdate)} (manual entry)</Text>}
        </Card>

        {isMarket && (
          <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md }}>
            <Button label="Add Transaction" icon="add" onPress={() => setShowAdd(!showAdd)} style={{ flex: 1 }} testID="toggle-add-inv-txn" />
            <Button label="Update Price" variant="secondary" icon="pricetag-outline" onPress={() => setShowPrice(!showPrice)} style={{ flex: 1 }} testID="toggle-update-price" />
          </View>
        )}

        {showPrice && (
          <Card style={{ marginBottom: spacing.md }}>
            <Field label="New Current Price / NAV" testID="new-price" value={newPrice} onChangeText={setNewPrice} placeholder={String(inv.currentPrice)} keyboardType="decimal-pad" />
            <Button label="Update" onPress={updatePrice} testID="save-price" />
          </Card>
        )}
        {showAdd && (
          <Card style={{ marginBottom: spacing.md }}>
            <View style={{ flexDirection: 'row', gap: 6, marginBottom: spacing.md, flexWrap: 'wrap' }}>
              {(['buy', 'sell', 'sip', 'dividend'] as const).map(t => (
                <Pressable key={t} onPress={() => setBuyType(t)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: buyType === t ? colors.investment : colors.surfaceTertiary }}>
                  <Text style={{ color: buyType === t ? '#fff' : colors.onSurface, fontSize: 12, fontWeight: '600', textTransform: 'capitalize' }}>{t}</Text>
                </Pressable>
              ))}
            </View>
            <Field label="Amount (₹)" testID="inv-txn-amount" value={buyAmt} onChangeText={setBuyAmt} placeholder="0" keyboardType="decimal-pad" />
            {(buyType === 'buy' || buyType === 'sell' || buyType === 'sip') && <Field label="Units" value={buyUnits} onChangeText={setBuyUnits} placeholder="Optional" keyboardType="decimal-pad" />}
            <Button label="Add" onPress={addTxn} testID="save-inv-txn" />
          </Card>
        )}

        {txns.length > 0 && (
          <Card>
            <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginBottom: spacing.sm }}>Transaction History</Text>
            {txns.map(t => (
              <View key={t.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
                <View>
                  <Text style={{ color: colors.onSurface, fontSize: 13, fontWeight: '600', textTransform: 'capitalize' }}>{t.type}</Text>
                  <Text style={{ color: colors.muted, fontSize: 11 }}>{formatDate(t.date)}{t.units ? ` · ${t.units.toFixed(2)} units` : ''}</Text>
                </View>
                <Text style={{ color: colors.onSurface, fontSize: 13, fontWeight: '700' }}>{formatINR(t.amount)}</Text>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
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
