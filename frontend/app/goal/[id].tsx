import { View, Text, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme, spacing } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Card, Button, Field } from '@/src/components/ui';
import { formatINR, formatDate, parseAmount } from '@/src/utils/format';
import { Ionicons } from '@expo/vector-icons';

export default function GoalDetail() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const goal = useStore(s => s.goals.find(g => g.id === id));
  const [add, setAdd] = useState('');

  if (!goal) return <View style={{ flex: 1, backgroundColor: colors.surface }}><Header title="Goal" back={() => router.back()} /></View>;

  const pct = goal.targetAmount ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100) : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const monthsLeft = Math.max(0, Math.round((new Date(goal.targetDate).getTime() - Date.now()) / (30 * 86400000)));
  const requiredMonthly = monthsLeft > 0 ? remaining / monthsLeft : remaining;

  const contribute = () => {
    const a = parseAmount(add);
    if (a <= 0) return;
    actions.updateGoal(goal.id, { currentAmount: goal.currentAmount + a });
    setAdd('');
  };
  const confirmDelete = () => { actions.deleteGoal(goal.id); router.back(); };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title={goal.name} subtitle={goal.category} back={() => router.back()} right={<Pressable testID="delete-goal" onPress={confirmDelete} hitSlop={8}><Ionicons name="trash-outline" size={22} color={colors.expense} /></Pressable>} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Card style={{ backgroundColor: colors.success, marginBottom: spacing.md }}>
          <Text style={{ color: '#fff', opacity: 0.85, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' }}>Progress</Text>
          <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800', marginTop: 4 }}>{pct.toFixed(0)}%</Text>
          <View style={{ height: 8, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 4, overflow: 'hidden', marginTop: spacing.md }}>
            <View style={{ height: 8, width: `${pct}%`, backgroundColor: '#fff' }} />
          </View>
          <Text style={{ color: '#fff', opacity: 0.95, fontSize: 13, marginTop: 8 }}>{formatINR(goal.currentAmount)} of {formatINR(goal.targetAmount)}</Text>
        </Card>
        <Card style={{ marginBottom: spacing.md }}>
          <StatRow label="Target Amount" value={formatINR(goal.targetAmount)} />
          <StatRow label="Current" value={formatINR(goal.currentAmount)} />
          <StatRow label="Remaining" value={formatINR(remaining)} />
          <StatRow label="Target Date" value={formatDate(goal.targetDate)} />
          <StatRow label="Months Left" value={`${monthsLeft}`} />
          <StatRow label="Required / month" value={formatINR(Math.round(requiredMonthly))} color={colors.info} last />
        </Card>
        <Card>
          <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginBottom: spacing.sm }}>Add Contribution</Text>
          <Field testID="goal-contribute" value={add} onChangeText={setAdd} placeholder="Amount (₹)" keyboardType="decimal-pad" />
          <Button label="Add to Goal" onPress={contribute} testID="save-contribution" disabled={parseAmount(add) <= 0} />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function StatRow({ label, value, color, last }: { label: string; value: string; color?: string; last?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.divider }}>
      <Text style={{ color: colors.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: color || colors.onSurface, fontSize: 13, fontWeight: '700' }}>{value}</Text>
    </View>
  );
}
