import { View, Text, ScrollView, Pressable, KeyboardAvoidingView, Platform, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Field, Button, Chip } from '@/src/components/ui';
import { PAYMENT_METHODS } from '@/src/store/types';
import { formatDate, parseAmount } from '@/src/utils/format';
import { Ionicons } from '@expo/vector-icons';

export default function AddExpenseIncome() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const kind = (params.kind === 'income' ? 'income' : 'expense') as 'income' | 'expense';
  return <Form kind={kind} onDone={() => router.back()} />;
}

export function Form({ kind, onDone }: { kind: 'income' | 'expense'; onDone: () => void }) {
  const { colors } = useTheme();
  const router = useRouter();
  const store = useStore();
  const [amount, setAmount] = useState('');
  const cats = store.categories.filter(c => c.kind === kind);
  const [catId, setCatId] = useState(cats[0]?.id);
  const [accId, setAccId] = useState(store.accounts[0]?.id);
  const [pay, setPay] = useState('UPI');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date());
  const color = kind === 'income' ? colors.income : colors.expense;
  const title = kind === 'income' ? 'Add Income' : 'Add Expense';
  const cat = cats.find(c => c.id === catId);

  const save = () => {
    const amt = parseAmount(amount);
    if (amt <= 0) return;
    actions.addTransaction({ type: kind, amount: amt, date: date.toISOString(), categoryId: catId, category: cat?.name, accountId: accId, paymentMethod: pay, notes });
    onDone();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title={title} back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
          <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', letterSpacing: 0.5, marginBottom: 8 }}>AMOUNT</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
            <Text style={{ color, fontSize: 32, fontWeight: '700' }}>₹</Text>
            <TextInput testID="amount-input" value={amount} onChangeText={setAmount} placeholder="0" placeholderTextColor={colors.muted} keyboardType="decimal-pad" style={{ color, fontSize: 44, fontWeight: '800', minWidth: 100, textAlign: 'center' }} />
          </View>
        </View>

        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Category</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
          {cats.map(c => <Chip key={c.id} testID={`cat-${c.name}`} label={c.name} selected={catId === c.id} onPress={() => setCatId(c.id)} color={color} />)}
        </View>

        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Account</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
          {store.accounts.map(a => <Chip key={a.id} label={a.name} selected={accId === a.id} onPress={() => setAccId(a.id)} />)}
        </View>

        {kind === 'expense' && (
          <>
            <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Payment Method</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
              {PAYMENT_METHODS.map(m => <Chip key={m} label={m} selected={pay === m} onPress={() => setPay(m)} />)}
            </View>
          </>
        )}

        <Pressable onPress={() => setDate(new Date())} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceSecondary, padding: 14, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, gap: 10 }}>
          <Ionicons name="calendar-outline" size={18} color={colors.muted} />
          <Text style={{ color: colors.onSurface, flex: 1, fontSize: 14 }}>{formatDate(date)}</Text>
          <Text style={{ color: colors.info, fontSize: 13, fontWeight: '600' }}>Today</Text>
        </Pressable>

        <Field label="Notes" testID="notes-input" value={notes} onChangeText={setNotes} placeholder="Optional" />
      </ScrollView>
      <View style={{ padding: spacing.lg, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.divider }}>
        <Button testID="save-txn" label={`Save ${kind === 'income' ? 'Income' : 'Expense'}`} onPress={save} disabled={parseAmount(amount) <= 0} />
      </View>
    </KeyboardAvoidingView>
  );
}
