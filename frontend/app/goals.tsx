import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { Header, Card, EmptyState, Button } from '@/src/components/ui';
import { formatINR, formatDate } from '@/src/utils/format';

export default function Goals() {
  const { colors } = useTheme();
  const router = useRouter();
  const goals = useStore(s => s.goals);
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Financial Goals" back={() => router.back()} right={<Button label="Add" onPress={() => router.push('/add/goal')} style={{ paddingVertical: 8, paddingHorizontal: 16 }} testID="goals-add" />} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: 40 }}>
        {goals.length === 0 ? (
          <EmptyState icon="flag-outline" title="No goals yet" sub="Set targets for your emergency fund, home, car and more." action={<Button label="Add Goal" onPress={() => router.push('/add/goal')} />} />
        ) : (
          goals.map(g => {
            const pct = g.targetAmount ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0;
            return (
              <Card key={g.id} testID={`goal-${g.id}`} onPress={() => router.push(`/goal/${g.id}`)}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700' }}>{g.name}</Text>
                  <Text style={{ color: colors.success, fontSize: 14, fontWeight: '700' }}>{pct.toFixed(0)}%</Text>
                </View>
                <View style={{ height: 8, backgroundColor: colors.surfaceTertiary, borderRadius: 4, overflow: 'hidden', marginBottom: 6 }}>
                  <View style={{ height: 8, width: `${pct}%`, backgroundColor: colors.success }} />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>{formatINR(g.currentAmount, { compact: true })} / {formatINR(g.targetAmount, { compact: true })}</Text>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>by {formatDate(g.targetDate)}</Text>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
