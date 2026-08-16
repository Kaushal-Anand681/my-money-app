// Spending insights: month-over-month category comparison
import type { Transaction } from '../store/types';
import { monthKey } from './format';

export const CATEGORY_EMOJI: Record<string, string> = {
  Food: '🍔', Groceries: '🛒', Transport: '🚌', Fuel: '⛽', Rent: '🏠', Electricity: '💡',
  Water: '🚰', Gas: '🔥', Mobile: '📱', Internet: '🌐', Shopping: '🛍️', Medical: '💊',
  Education: '📚', Entertainment: '🎬', Travel: '✈️', Insurance: '🛡️', Household: '🧹',
  Personal: '🧴', Subscriptions: '📺', Gifts: '🎁', Taxes: '🧾', Other: '💸',
};
export function emojiFor(cat: string): string { return CATEGORY_EMOJI[cat] || '💸'; }

export interface CategoryInsight {
  category: string;
  current: number;
  previous: number;
  delta: number;
  deltaPct: number | null; // null when no previous-month spend
}

export function computeSpendingInsights(transactions: Transaction[], thisKey: string, lastKey: string) {
  const cur: Record<string, number> = {};
  const prev: Record<string, number> = {};
  transactions.forEach(t => {
    if (t.type !== 'expense') return;
    const k = monthKey(t.date);
    const cat = t.category || 'Other';
    if (k === thisKey) cur[cat] = (cur[cat] || 0) + t.amount;
    else if (k === lastKey) prev[cat] = (prev[cat] || 0) + t.amount;
  });
  const cats = new Set([...Object.keys(cur), ...Object.keys(prev)]);
  const list: CategoryInsight[] = [];
  cats.forEach(c => {
    const a = cur[c] || 0;
    const b = prev[c] || 0;
    if (a === 0 && b === 0) return;
    list.push({ category: c, current: a, previous: b, delta: a - b, deltaPct: b > 0 ? ((a - b) / b) * 100 : null });
  });
  list.sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));
  const totalCurrent = Object.values(cur).reduce((s, v) => s + v, 0);
  const totalPrevious = Object.values(prev).reduce((s, v) => s + v, 0);
  return { list, totalCurrent, totalPrevious };
}

export function nudgeFor(i: CategoryInsight): { text: string; tone: 'up' | 'down' | 'new' | 'stopped' } {
  const e = emojiFor(i.category);
  if (i.previous === 0 && i.current > 0) return { text: `New spending on ${i.category} ${e} this month`, tone: 'new' };
  if (i.current === 0 && i.previous > 0) return { text: `No ${i.category} ${e} spending this month — nice!`, tone: 'stopped' };
  const pct = Math.round(Math.abs(i.deltaPct || 0));
  if (i.delta > 0) return { text: `You spent ${pct}% more on ${i.category} ${e} vs last month`, tone: 'up' };
  return { text: `You spent ${pct}% less on ${i.category} ${e} — great job!`, tone: 'down' };
}
