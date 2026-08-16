import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme, spacing } from '@/src/theme/theme';
import { actions } from '@/src/store/actions';
import { Header, Field, Button, Chip } from '@/src/components/ui';
import { parseAmount } from '@/src/utils/format';

const GOALS = ['Emergency Fund', 'House', 'Car', 'Education', 'Retirement', 'Travel', 'Marriage', 'Other'];

export default function AddGoal() {
  const { colors } = useTheme();
  const router = useRouter();
  const [cat, setCat] = useState('Emergency Fund');
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [current, setCurrent] = useState('');
  const [monthly, setMonthly] = useState('');
  const [years, setYears] = useState('3');

  const save = () => {
    const t = parseAmount(target);
    if (t <= 0) return;
    const td = new Date(); td.setFullYear(td.getFullYear() + (parseInt(years) || 3));
    actions.addGoal({ name: name.trim() || cat, category: cat, targetAmount: t, currentAmount: parseAmount(current), monthlyContribution: parseAmount(monthly) || undefined, targetDate: td.toISOString() });
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Add Goal" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Category</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
          {GOALS.map(g => <Chip key={g} label={g} selected={cat === g} onPress={() => setCat(g)} color={colors.success} />)}
        </View>
        <Field label="Goal Name" testID="goal-name" value={name} onChangeText={setName} placeholder={cat} />
        <Field label="Target Amount (₹)" testID="goal-target" value={target} onChangeText={setTarget} placeholder="e.g. 300000" keyboardType="decimal-pad" />
        <Field label="Current Amount (₹)" value={current} onChangeText={setCurrent} placeholder="0" keyboardType="decimal-pad" />
        <Field label="Monthly Contribution (₹)" value={monthly} onChangeText={setMonthly} placeholder="Optional" keyboardType="decimal-pad" />
        <Field label="Target in (years)" value={years} onChangeText={setYears} placeholder="3" keyboardType="number-pad" />
      </ScrollView>
      <View style={{ padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider }}>
        <Button testID="save-goal" label="Save Goal" onPress={save} disabled={parseAmount(target) <= 0} />
      </View>
    </KeyboardAvoidingView>
  );
}
