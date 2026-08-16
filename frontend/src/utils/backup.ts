import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { useStore } from '../store/store';
import { DataStore } from '../store/types';

function stripMethods(s: any): DataStore {
  const { hydrated, hydrate, persist, reset, loadSample, importAll, update, ...data } = s;
  return data;
}

export async function exportJSON() {
  const data = stripMethods(useStore.getState());
  const json = JSON.stringify(data, null, 2);
  const uri = FileSystem.cacheDirectory + `mymoney-backup-${new Date().toISOString().slice(0, 10)}.json`;
  await FileSystem.writeAsStringAsync(uri, json, { encoding: FileSystem.EncodingType.UTF8 });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/json', dialogTitle: 'Export MY MONEY backup' });
  return uri;
}

function toCSV(rows: any[], headers: string[]): string {
  const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [headers.map(esc).join(',')];
  rows.forEach(r => lines.push(headers.map(h => esc(r[h])).join(',')));
  return lines.join('\n');
}

export async function exportCSV(entity: 'transactions' | 'loans' | 'investments' | 'policies' | 'goals') {
  const s = stripMethods(useStore.getState());
  const map: Record<string, { rows: any[]; headers: string[] }> = {
    transactions: { rows: s.transactions, headers: ['date', 'type', 'category', 'amount', 'paymentMethod', 'notes'] },
    loans: { rows: s.loans, headers: ['name', 'lender', 'loanType', 'disbursedAmount', 'interestRate', 'tenureMonths', 'emi', 'outstandingPrincipal', 'emisPaid'] },
    investments: { rows: s.investments, headers: ['name', 'category', 'provider', 'units', 'avgPrice', 'totalInvested', 'currentPrice', 'currentValue'] },
    policies: { rows: s.policies, headers: ['name', 'type', 'company', 'sumAssured', 'premium', 'premiumFrequency', 'status', 'renewalDate'] },
    goals: { rows: s.goals, headers: ['name', 'category', 'targetAmount', 'currentAmount', 'targetDate'] },
  };
  const { rows, headers } = map[entity];
  const csv = toCSV(rows, headers);
  const uri = FileSystem.cacheDirectory + `mymoney-${entity}-${new Date().toISOString().slice(0, 10)}.csv`;
  await FileSystem.writeAsStringAsync(uri, csv, { encoding: FileSystem.EncodingType.UTF8 });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'text/csv', dialogTitle: `Export ${entity}` });
  return uri;
}

export async function importJSON(): Promise<{ ok: boolean; message: string }> {
  const res = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
  if (res.canceled || !res.assets?.[0]) return { ok: false, message: 'Import cancelled' };
  try {
    const content = await FileSystem.readAsStringAsync(res.assets[0].uri, { encoding: FileSystem.EncodingType.UTF8 });
    const data = JSON.parse(content);
    if (!data.transactions || !Array.isArray(data.transactions)) return { ok: false, message: 'Invalid backup file' };
    await useStore.getState().importAll(data);
    return { ok: true, message: 'Data restored successfully' };
  } catch (e) {
    return { ok: false, message: 'Failed to read backup file' };
  }
}
