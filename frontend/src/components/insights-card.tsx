import { View, Text } from 'react-native';
import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, spacing } from '../theme/theme';
import { useStore } from '../store/store';
import { formatINR, monthKey } from '../utils/format';
import { computeSpendingInsights, nudgeFor, emojiFor } from '../utils/insights';
import { Card } from './ui';

export function InsightsCard({ compact = false }: { compact?: boolean }) {
  const { colors } = useTheme();
  const router = useRouter();
  const txns = useStore(s => s.transactions);

  const { list, totalCurrent, totalPrevious } = useMemo(() => {
    const now = new Date();
    const thisKey = monthKey(now);
    const lastKey = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));
    return computeSpendingInsights(txns, thisKey, lastKey);
  }, [txns]);

  const overallPct = totalPrevious > 0 ? ((totalCurrent - totalPrevious) / totalPrevious) * 100 : null;

  if (compact) {
    if (list.length === 0) return null;
    const top = list.slice(0, 2);
    return (
      <Card testID="insights-card-compact" onPress={() => router.push('/(tabs)/reports')}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
          <Ionicons name="bulb-outline" size={18} color={colors.warning} />
          <Text style={{ flex: 1, color: colors.onSurface, fontSize: 15, fontWeight: '700', marginLeft: 8 }}>Spending Insights</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </View>
        {top.map(i => {
          const n = nudgeFor(i);
          const tone = n.tone === 'up' ? colors.expense : n.tone === 'new' ? colors.warning : colors.income;
          return (
            <View key={i.category} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 5, gap: 8 }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: tone }} />
              <Text style={{ flex: 1, color: colors.onSurfaceSecondary, fontSize: 13 }}>{n.text}</Text>
            </View>
          );
        })}
      </Card>
    );
  }

  return (
    <Card testID="insights-card-full">
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
        <Ionicons name="bulb-outline" size={18} color={colors.warning} />
        <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginLeft: 8 }}>Spending Insights — This vs Last Month</Text>
      </View>
      {list.length === 0 ? (
        <Text style={{ color: colors.muted, textAlign: 'center', padding: spacing.md, fontSize: 13 }}>
          Track expenses for a couple of months to unlock insights.
        </Text>
      ) : (
        <>
          {overallPct !== null && (
            <View style={{ backgroundColor: (overallPct > 0 ? colors.expense : colors.income) + '15', borderRadius: 10, padding: spacing.md, marginBottom: spacing.md }}>
              <Text style={{ color: overallPct > 0 ? colors.expense : colors.income, fontSize: 13, fontWeight: '600' }}>
                {overallPct > 0
                  ? `Overall spending is up ${Math.round(overallPct)}% vs last month (${formatINR(totalCurrent, { compact: true })} vs ${formatINR(totalPrevious, { compact: true })})`
                  : `Overall spending is down ${Math.round(Math.abs(overallPct))}% vs last month — well done! (${formatINR(totalCurrent, { compact: true })} vs ${formatINR(totalPrevious, { compact: true })})`}
              </Text>
            </View>
          )}
          {list.slice(0, 8).map((i, idx) => {
            const up = i.delta > 0;
            const badgeColor = up ? colors.expense : colors.income;
            const badgeText = i.deltaPct === null ? 'NEW' : `${up ? '▲' : '▼'} ${Math.round(Math.abs(i.deltaPct))}%`;
            return (
              <View key={i.category} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderTopWidth: idx === 0 ? 0 : 1, borderTopColor: colors.divider, gap: spacing.md }}>
                <Text style={{ fontSize: 18 }}>{emojiFor(i.category)}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '600' }}>{i.category}</Text>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>
                    {formatINR(i.current, { compact: true })} now · {formatINR(i.previous, { compact: true })} last month
                  </Text>
                </View>
                <View style={{ backgroundColor: (i.deltaPct === null ? colors.warning : badgeColor) + '22', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                  <Text style={{ color: i.deltaPct === null ? colors.warning : badgeColor, fontSize: 12, fontWeight: '700' }}>{badgeText}</Text>
                </View>
              </View>
            );
          })}
        </>
      )}
    </Card>
  );
}
