import { View, Text, ScrollView, FlatList, Pressable, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { useState, useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { formatINR, formatDate } from '@/src/utils/format';
import { Chip, EmptyState } from '@/src/components/ui';
import { useRouter } from 'expo-router';
import { actions } from '@/src/store/actions';

const FILTERS: { label: string; value: string }[] = [
  { label: 'All', value: 'all' },
  { label: 'Income', value: 'income' },
  { label: 'Expense', value: 'expense' },
  { label: 'Investment', value: 'investment' },
  { label: 'Loan', value: 'loan' },
  { label: 'Insurance', value: 'insurance_premium' },
];

export default function Transactions() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const txns = useStore(s => s.transactions);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    let list = [...txns].sort((a, b) => b.date.localeCompare(a.date));
    if (filter !== 'all') {
      if (filter === 'loan') list = list.filter(t => t.type === 'loan_emi' || t.type === 'loan_part_payment');
      else list = list.filter(t => t.type === filter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(t => (t.category || '').toLowerCase().includes(q) || (t.notes || '').toLowerCase().includes(q));
    }
    return list;
  }, [txns, filter, query]);

  const grouped = useMemo(() => {
    const g: Record<string, any[]> = {};
    filtered.forEach(t => {
      const d = formatDate(t.date);
      (g[d] = g[d] || []).push(t);
    });
    return Object.entries(g);
  }, [filtered]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <View style={{ paddingTop: insets.top + spacing.md, backgroundColor: colors.surface }}>
        <Text style={{ paddingHorizontal: spacing.lg, color: colors.onSurface, fontSize: 26, fontWeight: '700' }}>Transactions</Text>
        <View style={{ marginHorizontal: spacing.lg, marginTop: spacing.md, marginBottom: spacing.sm, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceSecondary, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12 }}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput testID="txn-search" value={query} onChangeText={setQuery} placeholder="Search category or notes" placeholderTextColor={colors.muted} style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 8, color: colors.onSurface, fontSize: 14 }} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm, paddingVertical: spacing.sm }} style={{ height: 56 }}>
          {FILTERS.map(f => <Chip key={f.value} label={f.label} selected={filter === f.value} onPress={() => setFilter(f.value)} testID={`filter-${f.value}`} />)}
        </ScrollView>
      </View>
      {grouped.length === 0 ? (
        <EmptyState icon="receipt-outline" title="No transactions" sub="Tap the + button to add income, expenses, and more." />
      ) : (
        <FlatList
          data={grouped}
          keyExtractor={([d]) => d}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 120 }}
          renderItem={({ item: [date, items] }) => (
            <View style={{ marginBottom: spacing.md }}>
              <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', marginVertical: spacing.sm }}>{date}</Text>
              <View style={{ backgroundColor: colors.surfaceSecondary, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.lg }}>
                {items.map((t: any, i: number) => (
                  <TxnItem key={t.id} txn={t} isLast={i === items.length - 1} />
                ))}
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

function TxnItem({ txn, isLast }: { txn: any; isLast: boolean }) {
  const { colors } = useTheme();
  const router = useRouter();
  const isIncome = ['income', 'dividend', 'interest', 'sale', 'refund'].includes(txn.type);
  const color = isIncome ? colors.income : txn.type === 'loan_emi' || txn.type === 'loan_part_payment' ? colors.loan : txn.type === 'investment' ? colors.investment : txn.type === 'insurance_premium' ? colors.insurance : colors.expense;
  const iconMap: Record<string, any> = { income: 'arrow-down-circle', expense: 'arrow-up-circle', loan_emi: 'cash', loan_part_payment: 'cash', investment: 'trending-up', insurance_premium: 'shield-checkmark', dividend: 'gift', interest: 'add-circle', sale: 'arrow-down-circle', refund: 'return-down-back', transfer: 'swap-horizontal' };
  return (
    <Pressable
      testID={`txn-${txn.id}`}
      onPress={() => router.push(`/transaction/${txn.id}`)}
      onLongPress={() => actions.deleteTransaction(txn.id)}
      style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, gap: spacing.md, borderBottomWidth: isLast ? 0 : 1, borderBottomColor: colors.divider }}
    >
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={iconMap[txn.type] || 'ellipse'} size={18} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '600' }}>{txn.category || txn.type}</Text>
        {txn.notes && <Text style={{ color: colors.muted, fontSize: 12 }}>{txn.notes}</Text>}
      </View>
      <Text style={{ color, fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] as any }}>{isIncome ? '+' : '-'}{formatINR(txn.amount)}</Text>
    </Pressable>
  );
}
