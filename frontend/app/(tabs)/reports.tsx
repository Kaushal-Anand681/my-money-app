import { View, Text, ScrollView, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/src/store/store';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { Card, Amount } from '@/src/components/ui';
import { InsightsCard } from '@/src/components/insights-card';
import { formatINR, monthKey, monthName } from '@/src/utils/format';
import { monthTotals, netWorth, totalAssets, totalLiabilities } from '@/src/store/actions';
import { useMemo } from 'react';
import Svg, { Rect, Circle, Path, G, Line, Text as SvgText } from 'react-native-svg';

const { width: SW } = Dimensions.get('window');

export default function Reports() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const s = useStore();

  const months = useMemo(() => {
    const arr: string[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) arr.push(monthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)));
    return arr;
  }, []);

  const monthlyData = months.map(k => ({ key: k, ...monthTotals(s as any, k) }));

  // Expense category pie
  const thisKey = monthKey(new Date());
  const catAgg: Record<string, number> = {};
  s.transactions.forEach(t => { if (t.type === 'expense' && monthKey(t.date) === thisKey) catAgg[t.category || 'Other'] = (catAgg[t.category || 'Other'] || 0) + t.amount; });
  const catTotal = Object.values(catAgg).reduce((a, b) => a + b, 0);
  const catList = Object.entries(catAgg).sort((a, b) => b[1] - a[1]);
  const palette = [colors.expense, colors.investment, colors.insurance, colors.loan, colors.info, colors.warning, colors.income, '#8E8E93'];

  // Net worth history
  const nwSnaps = useMemo(() => {
    const map: Record<string, number> = {};
    s.snapshots.forEach(x => { const k = monthKey(x.date); if (!map[k] || new Date(x.date).getTime() > new Date(map[k + '__t'] || 0).getTime()) { map[k] = x.netWorth; (map as any)[k + '__t'] = x.date; } });
    // Fallback: current
    const now = netWorth(s as any);
    const currentK = monthKey(new Date());
    if (!map[currentK]) map[currentK] = now;
    return months.map(k => ({ key: k, nw: map[k] || 0 }));
  }, [s.snapshots, s.investments, s.loans, s.accounts, months]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.surface }} contentContainerStyle={{ paddingTop: insets.top + spacing.md, paddingBottom: 140 }}>
      <Text style={{ paddingHorizontal: spacing.lg, color: colors.onSurface, fontSize: 26, fontWeight: '700', marginBottom: spacing.md }}>Reports</Text>

      {/* Monthly Cash Flow Bar */}
      <View style={{ paddingHorizontal: spacing.lg }}>
        <Card>
          <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginBottom: spacing.md }}>Cash Flow (Last 6 months)</Text>
          <CashFlowBars data={monthlyData} incomeColor={colors.income} expenseColor={colors.expense} textColor={colors.muted} />
          <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.md }}>
            <Legend color={colors.income} label="Income" />
            <Legend color={colors.expense} label="Expense" />
          </View>
        </Card>
      </View>

      {/* Expense pie */}
      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
        <Card>
          <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginBottom: spacing.md }}>Expenses by Category — {monthName(thisKey)}</Text>
          {catTotal === 0 ? (
            <Text style={{ color: colors.muted, textAlign: 'center', padding: spacing.md }}>No expenses this month.</Text>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
              <PieChart data={catList.map(([k, v], i) => ({ label: k, value: v, color: palette[i % palette.length] }))} total={catTotal} />
              <View style={{ flex: 1, gap: 6 }}>
                {catList.slice(0, 6).map(([k, v], i) => (
                  <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: palette[i % palette.length] }} />
                    <Text style={{ color: colors.onSurface, fontSize: 12, flex: 1 }}>{k}</Text>
                    <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600' }}>{((v / catTotal) * 100).toFixed(0)}%</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </Card>
      </View>

      {/* Spending Insights */}
      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
        <InsightsCard />
      </View>

      {/* Net worth trend */}
      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
        <Card>
          <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginBottom: spacing.md }}>Net Worth Trend</Text>
          <NetWorthChart data={nwSnaps} color={colors.info} textColor={colors.muted} />
        </Card>
      </View>

      {/* Monthly report list */}
      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
        <Card>
          <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', marginBottom: spacing.md }}>Monthly Breakdown</Text>
          {monthlyData.slice().reverse().map(m => (
            <View key={m.key} style={{ paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
              <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '700', marginBottom: 4 }}>{monthName(m.key)}</Text>
              <View style={{ flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' }}>
                <MiniStat label="Income" value={m.income} color={colors.income} />
                <MiniStat label="Expense" value={m.expense} color={colors.expense} />
                <MiniStat label="EMI" value={m.loanEmi} color={colors.loan} />
                <MiniStat label="Invest" value={m.investment} color={colors.investment} />
                <MiniStat label="Insurance" value={m.insurance} color={colors.insurance} />
                <MiniStat label="Saved" value={m.remaining} color={m.remaining >= 0 ? colors.income : colors.expense} />
              </View>
            </View>
          ))}
        </Card>
      </View>
    </ScrollView>
  );
}

function CashFlowBars({ data, incomeColor, expenseColor, textColor }: any) {
  const w = SW - spacing.lg * 4;
  const h = 160;
  const barW = (w - 12 * (data.length - 1)) / data.length / 2 - 2;
  const max = Math.max(1, ...data.flatMap((d: any) => [d.income, d.expense]));
  return (
    <Svg width={w} height={h + 30}>
      {data.map((d: any, i: number) => {
        const groupX = i * (w / data.length);
        const inH = (d.income / max) * h;
        const exH = (d.expense / max) * h;
        return (
          <G key={d.key}>
            <Rect x={groupX + barW / 2} y={h - inH} width={barW} height={inH} fill={incomeColor} rx={3} />
            <Rect x={groupX + barW * 1.5 + 4} y={h - exH} width={barW} height={exH} fill={expenseColor} rx={3} />
            <SvgText x={groupX + barW + 2} y={h + 18} fontSize={10} fill={textColor} textAnchor="middle">{monthName(d.key).split(' ')[0].slice(0, 3)}</SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

function PieChart({ data, total }: { data: { label: string; value: number; color: string }[]; total: number }) {
  const r = 60, cx = 70, cy = 70;
  let angle = -Math.PI / 2;
  return (
    <Svg width={140} height={140}>
      {data.map((d, i) => {
        const a = (d.value / total) * Math.PI * 2;
        const x1 = cx + r * Math.cos(angle);
        const y1 = cy + r * Math.sin(angle);
        const x2 = cx + r * Math.cos(angle + a);
        const y2 = cy + r * Math.sin(angle + a);
        const large = a > Math.PI ? 1 : 0;
        const path = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
        angle += a;
        return <Path key={i} d={path} fill={d.color} />;
      })}
      <Circle cx={cx} cy={cy} r={30} fill="#fff" fillOpacity={0.08} />
    </Svg>
  );
}

function NetWorthChart({ data, color, textColor }: any) {
  const w = SW - spacing.lg * 4;
  const h = 140;
  const max = Math.max(1, ...data.map((d: any) => d.nw));
  const min = Math.min(...data.map((d: any) => d.nw));
  const range = max - min || 1;
  const pts = data.map((d: any, i: number) => ({ x: (i / (data.length - 1 || 1)) * (w - 20) + 10, y: h - ((d.nw - min) / range) * (h - 20) - 10 }));
  const path = pts.map((p: any, i: number) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const area = path + ` L ${pts[pts.length - 1].x} ${h} L ${pts[0].x} ${h} Z`;
  return (
    <Svg width={w} height={h + 20}>
      <Path d={area} fill={color} fillOpacity={0.12} />
      <Path d={path} stroke={color} strokeWidth={2.5} fill="none" />
      {pts.map((p: any, i: number) => <Circle key={i} cx={p.x} cy={p.y} r={3} fill={color} />)}
      {data.map((d: any, i: number) => <SvgText key={d.key} x={pts[i].x} y={h + 14} fontSize={9} fill={textColor} textAnchor="middle">{monthName(d.key).split(' ')[0].slice(0, 3)}</SvgText>)}
    </Svg>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  const { colors } = useTheme();
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} /><Text style={{ color: colors.muted, fontSize: 12 }}>{label}</Text></View>;
}

function MiniStat({ label, value, color }: { label: string; value: number; color: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ minWidth: 90 }}>
      <Text style={{ color: colors.muted, fontSize: 11 }}>{label}</Text>
      <Text style={{ color, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] as any }}>{formatINR(value, { compact: true })}</Text>
    </View>
  );
}
