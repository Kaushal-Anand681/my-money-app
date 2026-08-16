import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Card, EmptyState, Toast } from '@/src/components/ui';
import { formatINR, formatDate, monthKey } from '@/src/utils/format';
import type { Investment } from '@/src/store/types';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function isDueInMonth(sip: Investment, y: number, m: number): boolean {
  const start = new Date(sip.sipStartDate || sip.createdAt);
  const startYM = start.getFullYear() * 12 + start.getMonth();
  const ym = y * 12 + m;
  if (ym < startYM) return false;
  if (sip.sipEndDate) {
    const end = new Date(sip.sipEndDate);
    if (ym > end.getFullYear() * 12 + end.getMonth()) return false;
  }
  const freq = sip.sipFrequency || 'monthly';
  if (freq === 'monthly') return true;
  if (freq === 'quarterly') return (ym - startYM) % 3 === 0;
  return (ym - startYM) % 12 === 0;
}

interface Installment {
  sip: Investment;
  dueDate: Date;
  day: number;
  status: 'paid' | 'overdue' | 'upcoming';
  paidDate?: string;
}

export default function SipCalendar() {
  const router = useRouter();
  const { colors } = useTheme();
  const investments = useStore(s => s.investments);
  const investmentTxns = useStore(s => s.investmentTxns);
  const [toast, setToast] = useState('');
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });

  const sips = useMemo(() => investments.filter(i => (i.sipAmount || 0) > 0), [investments]);

  const daysInMonth = new Date(ym.y, ym.m + 1, 0).getDate();
  const key = monthKey(new Date(ym.y, ym.m, 1));
  const isFutureMonth = ym.y * 12 + ym.m > now.getFullYear() * 12 + now.getMonth();

  const installments: Installment[] = useMemo(() => {
    const today = new Date();
    return sips
      .filter(sip => isDueInMonth(sip, ym.y, ym.m))
      .map(sip => {
        const day = Math.min(sip.sipDay || 1, daysInMonth);
        const dueDate = new Date(ym.y, ym.m, day);
        const paidTxn = investmentTxns.find(t => t.investmentId === sip.id && (t.type === 'sip' || t.type === 'buy') && monthKey(t.date) === key);
        let status: Installment['status'] = 'upcoming';
        if (paidTxn) status = 'paid';
        else if (dueDate.getTime() < new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) status = 'overdue';
        return { sip, dueDate, day, status, paidDate: paidTxn?.date };
      })
      .sort((a, b) => a.day - b.day);
  }, [sips, investmentTxns, ym, daysInMonth, key]);

  const totalDue = installments.reduce((s, i) => s + (i.sip.sipAmount || 0), 0);
  const paidCount = installments.filter(i => i.status === 'paid').length;

  const dayMarks = useMemo(() => {
    const map: Record<number, Installment['status'][]> = {};
    installments.forEach(i => { (map[i.day] = map[i.day] || []).push(i.status); });
    return map;
  }, [installments]);

  const markPaid = (inst: Installment) => {
    const sip = inst.sip;
    const price = sip.currentPrice || sip.avgPrice || 0;
    const units = price > 0 ? (sip.sipAmount || 0) / price : 0;
    actions.addInvestmentTxn(sip.id, { type: 'sip', date: inst.dueDate.toISOString(), units, price, amount: sip.sipAmount || 0 });
    setToast(`SIP marked paid · ${formatINR(sip.sipAmount || 0)}`);
    setTimeout(() => setToast(''), 1500);
  };

  const statusColor = (s: Installment['status']) => (s === 'paid' ? colors.income : s === 'overdue' ? colors.expense : colors.investment);
  const statusLabel = (s: Installment['status']) => (s === 'paid' ? 'Paid' : s === 'overdue' ? 'Due' : 'Upcoming');

  // calendar cells
  const startDow = new Date(ym.y, ym.m, 1).getDay();
  const cells: (number | null)[] = [...Array(startDow).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const isCurrentMonth = ym.y === now.getFullYear() && ym.m === now.getMonth();

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="SIP Calendar" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 80 }}>
        {/* Month navigation */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md }}>
          <Pressable testID="cal-prev" onPress={() => setYm(({ y, m }) => (m === 0 ? { y: y - 1, m: 11 } : { y, m: m - 1 }))} hitSlop={10} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chevron-back" size={20} color={colors.onSurface} />
          </Pressable>
          <Text testID="cal-month-label" style={{ color: colors.onSurface, fontSize: 17, fontWeight: '700' }}>{MONTH_NAMES[ym.m]} {ym.y}</Text>
          <Pressable testID="cal-next" onPress={() => setYm(({ y, m }) => (m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }))} hitSlop={10} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chevron-forward" size={20} color={colors.onSurface} />
          </Pressable>
        </View>

        {sips.length === 0 ? (
          <EmptyState icon="calendar-outline" title="No SIPs yet" sub="Add an investment with a SIP amount and SIP day to see your installment calendar." />
        ) : (
          <>
            {/* Summary */}
            <Card style={{ marginBottom: spacing.md }}>
              <View style={{ flexDirection: 'row', gap: spacing.lg }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>SIPs this month</Text>
                  <Text style={{ color: colors.onSurface, fontSize: 20, fontWeight: '700' }}>{installments.length}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>Total due</Text>
                  <Text style={{ color: colors.investment, fontSize: 20, fontWeight: '700' }}>{formatINR(totalDue, { compact: true })}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>Completed</Text>
                  <Text style={{ color: colors.income, fontSize: 20, fontWeight: '700' }}>{paidCount}/{installments.length}</Text>
                </View>
              </View>
            </Card>

            {/* Calendar grid */}
            <Card style={{ marginBottom: spacing.md }}>
              <View style={{ flexDirection: 'row' }}>
                {DOW.map((d, i) => (
                  <View key={i} style={{ width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 }}>
                    <Text style={{ color: colors.muted, fontSize: 11, fontWeight: '600' }}>{d}</Text>
                  </View>
                ))}
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {cells.map((day, idx) => {
                  const isToday = isCurrentMonth && day === now.getDate();
                  const marks = day ? dayMarks[day] : undefined;
                  return (
                    <View key={idx} style={{ width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 6 }}>
                      {day ? (
                        <View style={{ alignItems: 'center' }}>
                          <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: isToday ? colors.brandPrimary : 'transparent' }}>
                            <Text style={{ color: isToday ? colors.onBrandPrimary : colors.onSurface, fontSize: 13, fontWeight: isToday ? '700' : '400' }}>{day}</Text>
                          </View>
                          <View style={{ flexDirection: 'row', gap: 2, height: 6, marginTop: 2 }}>
                            {(marks || []).slice(0, 3).map((st, i2) => (
                              <View key={i2} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: statusColor(st) }} />
                            ))}
                          </View>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
              <View style={{ flexDirection: 'row', gap: spacing.lg, marginTop: spacing.sm, justifyContent: 'center' }}>
                <LegendDot color={colors.income} label="Paid" />
                <LegendDot color={colors.expense} label="Due" />
                <LegendDot color={colors.investment} label="Upcoming" />
              </View>
            </Card>

            {/* Installments list */}
            <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700', marginBottom: spacing.sm }}>Installments</Text>
            {installments.length === 0 ? (
              <Card><Text style={{ color: colors.muted, textAlign: 'center', padding: spacing.sm }}>No SIP installments due in {MONTH_NAMES[ym.m]}.</Text></Card>
            ) : (
              <View style={{ gap: spacing.sm }}>
                {installments.map(inst => {
                  const c = statusColor(inst.status);
                  return (
                    <Card key={inst.sip.id} testID={`sip-inst-${inst.sip.id}`}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c + '22', alignItems: 'center', justifyContent: 'center' }}>
                          <Ionicons name={inst.status === 'paid' ? 'checkmark-circle' : inst.status === 'overdue' ? 'alert-circle' : 'time-outline'} size={20} color={c} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '700' }}>{inst.sip.name}</Text>
                          <Text style={{ color: colors.muted, fontSize: 12 }}>
                            {inst.status === 'paid' && inst.paidDate ? `Paid on ${formatDate(inst.paidDate)}` : `Due ${formatDate(inst.dueDate)}`}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] as any }}>{formatINR(inst.sip.sipAmount || 0)}</Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c }} />
                            <Text style={{ color: c, fontSize: 11, fontWeight: '600' }}>{statusLabel(inst.status)}</Text>
                          </View>
                        </View>
                      </View>
                      {inst.status !== 'paid' && !isFutureMonth && (
                        <Pressable testID={`sip-mark-paid-${inst.sip.id}`} onPress={() => markPaid(inst)} style={{ marginTop: spacing.md, backgroundColor: colors.brandPrimary, borderRadius: radius.md, paddingVertical: 10, alignItems: 'center' }}>
                          <Text style={{ color: colors.onBrandPrimary, fontSize: 13, fontWeight: '700' }}>Mark Paid</Text>
                        </Pressable>
                      )}
                    </Card>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>
      {toast ? <Toast message={toast} /> : null}
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <Text style={{ color: colors.muted, fontSize: 11 }}>{label}</Text>
    </View>
  );
}
