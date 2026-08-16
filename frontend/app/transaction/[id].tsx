import { View, Text, ScrollView, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Card, Button, Toast } from '@/src/components/ui';
import { formatINR, formatDateLong } from '@/src/utils/format';

const TYPE_LABEL: Record<string, string> = {
  income: 'Income', expense: 'Expense', investment: 'Investment', loan_emi: 'Loan EMI',
  loan_part_payment: 'Part Payment', insurance_premium: 'Insurance Premium', dividend: 'Dividend',
  interest: 'Interest', sale: 'Sale', refund: 'Refund', transfer: 'Transfer', other: 'Other',
};

export default function TransactionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const transactions = useStore(s => s.transactions);
  const accounts = useStore(s => s.accounts);
  const [confirmDel, setConfirmDel] = useState(false);
  const [toast, setToast] = useState('');

  const txn = useMemo(() => transactions.find(t => t.id === id), [transactions, id]);
  const account = useMemo(() => (txn?.accountId ? accounts.find(a => a.id === txn.accountId) : undefined), [accounts, txn]);

  if (!txn) return null;

  const isIncome = ['income', 'dividend', 'interest', 'sale', 'refund'].includes(txn.type);
  const color = isIncome ? colors.income
    : txn.type === 'loan_emi' || txn.type === 'loan_part_payment' ? colors.loan
    : txn.type === 'investment' ? colors.investment
    : txn.type === 'insurance_premium' ? colors.insurance : colors.expense;
  const editable = txn.type === 'income' || txn.type === 'expense';

  const linkedRoute = txn.linkedId
    ? (txn.type === 'loan_emi' || txn.type === 'loan_part_payment') ? `/loan/${txn.linkedId}`
      : (txn.type === 'investment' || txn.type === 'sale' || txn.type === 'dividend' || txn.type === 'interest') ? `/investment/${txn.linkedId}`
      : txn.type === 'insurance_premium' ? `/policy/${txn.linkedId}` : null
    : null;

  const duplicate = () => {
    actions.addTransaction({
      type: txn.type, amount: txn.amount, date: new Date().toISOString(),
      categoryId: txn.categoryId, category: txn.category, subCategory: txn.subCategory,
      accountId: txn.accountId, paymentMethod: txn.paymentMethod, notes: txn.notes,
    });
    setToast('Duplicated for today');
    setTimeout(() => router.back(), 900);
  };

  const del = () => {
    if (!confirmDel) { setConfirmDel(true); return; }
    actions.deleteTransaction(txn.id);
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Transaction" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 60 }}>
        <View style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md }}>
            <Ionicons name={isIncome ? 'arrow-down-circle' : 'arrow-up-circle'} size={28} color={color} />
          </View>
          <Text testID="txn-detail-amount" style={{ color, fontSize: 36, fontWeight: '800', fontVariant: ['tabular-nums'] as any }}>
            {isIncome ? '+' : '-'}{formatINR(txn.amount)}
          </Text>
          <View style={{ backgroundColor: color + '22', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 4, marginTop: spacing.sm }}>
            <Text style={{ color, fontSize: 12, fontWeight: '700' }}>{TYPE_LABEL[txn.type] || txn.type}</Text>
          </View>
        </View>

        <Card style={{ marginBottom: spacing.lg }}>
          <DetailRow label="Category" value={txn.category || '—'} />
          {txn.subCategory ? <DetailRow label="Sub-category" value={txn.subCategory} /> : null}
          <DetailRow label="Date" value={formatDateLong(txn.date)} />
          {account ? <DetailRow label="Account" value={account.name} /> : null}
          {txn.paymentMethod ? <DetailRow label="Payment Method" value={txn.paymentMethod} /> : null}
          {txn.notes ? <DetailRow label="Notes" value={txn.notes} last /> : <DetailRow label="Notes" value="—" last />}
        </Card>

        {linkedRoute && (
          <Pressable testID="txn-open-linked" onPress={() => router.push(linkedRoute as any)} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surfaceSecondary, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, marginBottom: spacing.lg }}>
            <Ionicons name="link-outline" size={20} color={colors.info} />
            <Text style={{ flex: 1, color: colors.onSurface, fontSize: 14, fontWeight: '600' }}>Open linked {txn.type === 'insurance_premium' ? 'policy' : txn.type.startsWith('loan') ? 'loan' : 'investment'}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        )}

        {editable ? (
          <View style={{ gap: spacing.md }}>
            <Button testID="txn-edit" label="Edit" icon="create-outline" onPress={() => router.push(`/add/expense?kind=${txn.type}&editId=${txn.id}`)} />
            <Button testID="txn-duplicate" label="Duplicate for Today" icon="copy-outline" variant="secondary" onPress={duplicate} />
            <Button testID="txn-delete" label={confirmDel ? 'Tap again to confirm delete' : 'Delete'} icon="trash-outline" variant={confirmDel ? 'danger' : 'secondary'} onPress={del} />
          </View>
        ) : (
          <View style={{ gap: spacing.md }}>
            <Text style={{ color: colors.muted, fontSize: 12, textAlign: 'center' }}>
              This entry is linked to a {txn.type === 'insurance_premium' ? 'policy' : txn.type.startsWith('loan') ? 'loan' : 'investment'}. Deleting it removes only the transaction record, not the linked item's balances.
            </Text>
            <Button testID="txn-delete" label={confirmDel ? 'Tap again to confirm delete' : 'Delete'} icon="trash-outline" variant={confirmDel ? 'danger' : 'secondary'} onPress={del} />
          </View>
        )}
      </ScrollView>
      {toast ? <Toast message={toast} /> : null}
    </View>
  );
}

function DetailRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.divider }}>
      <Text style={{ color: colors.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '600', maxWidth: '65%', textAlign: 'right' }}>{value}</Text>
    </View>
  );
}
