import { View, Text, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Field, Button, Chip } from '@/src/components/ui';
import { parseAmount } from '@/src/utils/format';
import { InvestmentCategory } from '@/src/store/types';

const CATS: { key: InvestmentCategory; label: string }[] = [
  { key: 'mutual_fund', label: 'Mutual Fund' },
  { key: 'sip', label: 'SIP' },
  { key: 'etf', label: 'ETF' },
  { key: 'stock', label: 'Stock' },
  { key: 'fd', label: 'FD' },
  { key: 'rd', label: 'RD' },
  { key: 'ppf', label: 'PPF' },
  { key: 'epf', label: 'EPF' },
  { key: 'nps', label: 'NPS' },
  { key: 'bond', label: 'Bonds' },
  { key: 'gold', label: 'Gold' },
  { key: 'silver', label: 'Silver' },
  { key: 'real_estate', label: 'Real Estate' },
  { key: 'crypto', label: 'Crypto' },
  { key: 'other', label: 'Other' },
];

export default function AddInvestment() {
  const { colors } = useTheme();
  const router = useRouter();
  const accounts = useStore(s => s.accounts);
  const [cat, setCat] = useState<InvestmentCategory>('mutual_fund');
  const [name, setName] = useState('');
  const [provider, setProvider] = useState('');
  const [ticker, setTicker] = useState('');
  const [invested, setInvested] = useState('');
  const [units, setUnits] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');
  const [accId, setAccId] = useState(accounts[0]?.id);
  // FD
  const [rate, setRate] = useState('');
  const [maturity, setMaturity] = useState('');
  // SIP
  const [sipAmt, setSipAmt] = useState('');
  const [sipDay, setSipDay] = useState('5');

  const isMarket = ['mutual_fund', 'sip', 'etf', 'stock', 'gold', 'silver', 'bond', 'crypto'].includes(cat);
  const isFD = cat === 'fd' || cat === 'rd';
  const isSIP = cat === 'sip';

  const save = () => {
    const amt = parseAmount(invested);
    if (!name.trim() || amt <= 0) return;
    const u = parseAmount(units) || (parseAmount(buyPrice) ? amt / parseAmount(buyPrice) : 1);
    const avg = u ? amt / u : amt;
    const curPrice = parseAmount(currentPrice) || avg;
    const curVal = isFD ? (parseAmount(maturity) || amt) : u * curPrice;
    actions.addInvestment({
      name: name.trim(), category: cat, provider: provider.trim() || undefined, ticker: ticker.trim() || undefined,
      units: u, avgPrice: avg, totalInvested: amt, currentPrice: curPrice, currentValue: curVal,
      interestRate: isFD ? parseAmount(rate) : undefined,
      maturityAmount: isFD ? parseAmount(maturity) || undefined : undefined,
      maturityDate: isFD ? undefined : undefined,
      startDate: isFD ? new Date().toISOString() : undefined,
      sipAmount: isSIP ? parseAmount(sipAmt) : undefined,
      sipFrequency: isSIP ? 'monthly' : undefined,
      sipDay: isSIP ? parseInt(sipDay) || 5 : undefined,
      sipStartDate: isSIP ? new Date().toISOString() : undefined,
      lastPriceUpdate: isMarket ? new Date().toISOString() : undefined,
    }, { units: u, price: avg, amount: amt, date: new Date().toISOString(), accountId: accId });
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Add Investment" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Type</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
          {CATS.map(c => <Chip key={c.key} testID={`inv-cat-${c.key}`} label={c.label} selected={cat === c.key} onPress={() => setCat(c.key)} color={colors.investment} />)}
        </View>
        <Field label="Name" testID="inv-name" value={name} onChangeText={setName} placeholder="e.g. Parag Parikh Flexi Cap" />
        <Field label={cat === 'stock' || cat === 'etf' ? 'Broker' : cat === 'fd' ? 'Bank' : 'Provider / AMC'} value={provider} onChangeText={setProvider} placeholder="Optional" />
        {(cat === 'stock' || cat === 'etf') && <Field label="Ticker" value={ticker} onChangeText={setTicker} placeholder="e.g. NIFTYBEES" autoCapitalize="characters" />}
        <Field label="Amount Invested (₹)" testID="inv-amount" value={invested} onChangeText={setInvested} placeholder="0" keyboardType="decimal-pad" />
        {isMarket && (
          <>
            <Field label="Units / Shares" value={units} onChangeText={setUnits} placeholder="Optional" keyboardType="decimal-pad" />
            <Field label="Buy Price / NAV" value={buyPrice} onChangeText={setBuyPrice} placeholder="Optional" keyboardType="decimal-pad" />
            <Field label="Current Price / NAV" value={currentPrice} onChangeText={setCurrentPrice} placeholder="Optional (defaults to buy price)" keyboardType="decimal-pad" />
          </>
        )}
        {isFD && (
          <>
            <Field label="Interest Rate (%)" value={rate} onChangeText={setRate} placeholder="e.g. 7.1" keyboardType="decimal-pad" />
            <Field label="Maturity Amount (₹)" value={maturity} onChangeText={setMaturity} placeholder="Optional" keyboardType="decimal-pad" />
          </>
        )}
        {isSIP && (
          <>
            <Field label="SIP Amount (₹/month)" value={sipAmt} onChangeText={setSipAmt} placeholder="e.g. 5000" keyboardType="decimal-pad" />
            <Field label="SIP Day of Month" value={sipDay} onChangeText={setSipDay} placeholder="5" keyboardType="number-pad" />
          </>
        )}
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Paid From</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {accounts.map(a => <Chip key={a.id} label={a.name} selected={accId === a.id} onPress={() => setAccId(a.id)} />)}
        </View>
      </ScrollView>
      <View style={{ padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider }}>
        <Button testID="save-investment" label="Save Investment" onPress={save} disabled={!name.trim() || parseAmount(invested) <= 0} />
      </View>
    </KeyboardAvoidingView>
  );
}
