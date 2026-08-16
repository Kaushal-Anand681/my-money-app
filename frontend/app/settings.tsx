import { View, Text, ScrollView, Pressable, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Card, Toast } from '@/src/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { exportJSON, exportCSV, importJSON } from '@/src/utils/backup';

export default function Settings() {
  const { colors, mode, setMode } = useTheme();
  const router = useRouter();
  const settings = useStore(s => s.settings);
  const transactions = useStore(s => s.transactions);
  const loans = useStore(s => s.loans);
  const investments = useStore(s => s.investments);
  const policies = useStore(s => s.policies);
  const counts = { t: transactions.length, l: loans.length, i: investments.length, p: policies.length };
  const [toast, setToast] = useState<{ msg: string; type?: 'success' | 'error' } | null>(null);

  const show = (msg: string, type: 'success' | 'error' = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 2500); };

  const toggleBiometric = async (v: boolean) => {
    if (v) {
      const has = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!has || !enrolled) { show('Biometric not available on this device', 'error'); return; }
    }
    actions.updateSettings({ biometricEnabled: v });
  };

  const togglePin = (v: boolean) => {
    if (v) router.push('/set-pin');
    else actions.updateSettings({ pinEnabled: false, pin: undefined, biometricEnabled: false });
  };

  const doExportJSON = async () => { try { await exportJSON(); show('Backup exported'); } catch { show('Export failed', 'error'); } };
  const doExportCSV = async (e: any) => { try { await exportCSV(e); show(`${e} exported`); } catch { show('Export failed', 'error'); } };
  const doImport = async () => { const r = await importJSON(); show(r.message, r.ok ? 'success' : 'error'); };
  const loadSample = async () => { await useStore.getState().loadSample(); show('Sample data loaded'); };
  const [confirmReset, setConfirmReset] = useState(false);
  const doReset = async () => { if (!confirmReset) { setConfirmReset(true); setTimeout(() => setConfirmReset(false), 3000); return; } await useStore.getState().reset(); setConfirmReset(false); show('All data cleared'); };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Settings" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <SectionLabel text="Profile" />
        <Card style={{ padding: 0, paddingHorizontal: spacing.lg }}>
          <Item icon="person-outline" label="Profile Information" onPress={() => router.push('/profile')} />
          <Item icon="card-outline" label="Manage Accounts" onPress={() => router.push('/accounts')} last />
        </Card>

        <SectionLabel text="Appearance" />
        <Card>
          <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Theme</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['light', 'dark', 'system'] as const).map(m => (
              <Pressable key={m} testID={`theme-${m}`} onPress={() => setMode(m)} style={{ flex: 1, paddingVertical: 12, borderRadius: radius.md, backgroundColor: mode === m ? colors.brandPrimary : colors.surfaceTertiary, alignItems: 'center' }}>
                <Text style={{ color: mode === m ? colors.onBrandPrimary : colors.onSurface, fontWeight: '600', fontSize: 13, textTransform: 'capitalize' }}>{m}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <SectionLabel text="Security" />
        <Card>
          <ToggleItem icon="lock-closed-outline" label="PIN Lock" value={settings.pinEnabled} onValueChange={togglePin} testID="toggle-pin" />
          {settings.pinEnabled && <ToggleItem icon="finger-print-outline" label="Biometric Unlock" value={settings.biometricEnabled} onValueChange={toggleBiometric} testID="toggle-biometric" last />}
        </Card>

        <SectionLabel text="Data & Backup" />
        <Card style={{ padding: 0, paddingHorizontal: spacing.lg }}>
          <Item icon="cloud-upload-outline" label="Export Full Backup (JSON)" onPress={doExportJSON} testID="export-json" />
          <Item icon="download-outline" label="Restore from Backup (JSON)" onPress={doImport} testID="import-json" />
          <Item icon="document-text-outline" label="Export Transactions (CSV)" onPress={() => doExportCSV('transactions')} />
          <Item icon="document-text-outline" label="Export Investments (CSV)" onPress={() => doExportCSV('investments')} />
          <Item icon="document-text-outline" label="Export Loans (CSV)" onPress={() => doExportCSV('loans')} />
          <Item icon="document-text-outline" label="Export Insurance (CSV)" onPress={() => doExportCSV('policies')} last />
        </Card>

        <SectionLabel text="Sample & Reset" />
        <Card style={{ padding: 0, paddingHorizontal: spacing.lg }}>
          <Item icon="flask-outline" label="Load Sample Data" sub="Adds demo loan, SIP, ETF, FD, insurance" onPress={loadSample} testID="load-sample" />
          <Item icon="trash-outline" label={confirmReset ? 'Tap again to confirm' : 'Delete All Data'} danger onPress={doReset} testID="reset-data" last />
        </Card>

        <SectionLabel text="Manage" />
        <Card style={{ padding: 0, paddingHorizontal: spacing.lg }}>
          <Item icon="flag-outline" label="Financial Goals" onPress={() => router.push('/goals')} />
          <Item icon="calculator-outline" label="EMI Calculator" onPress={() => router.push('/tools/emi')} last />
        </Card>

        <View style={{ alignItems: 'center', marginTop: spacing.xl }}>
          <Text style={{ color: colors.muted, fontSize: 12 }}>{counts.t} transactions · {counts.l} loans · {counts.i} investments · {counts.p} policies</Text>
          <Text style={{ color: colors.muted, fontSize: 11, marginTop: 8, textAlign: 'center', paddingHorizontal: spacing.lg }}>MY MONEY v1.0 — A personal record-keeping tool. Calculations are estimates, not official financial advice.</Text>
        </View>
      </ScrollView>
      {toast && <Toast message={toast.msg} type={toast.type} />}
    </View>
  );
}

function SectionLabel({ text }: { text: string }) {
  const { colors } = useTheme();
  return <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: spacing.xl, marginBottom: spacing.sm, marginLeft: 4 }}>{text}</Text>;
}
function Item({ icon, label, sub, onPress, last, danger, testID }: any) {
  const { colors } = useTheme();
  return (
    <Pressable testID={testID} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, gap: spacing.md, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.divider }}>
      <Ionicons name={icon} size={20} color={danger ? colors.expense : colors.onSurface} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: danger ? colors.expense : colors.onSurface, fontSize: 15, fontWeight: '500' }}>{label}</Text>
        {sub && <Text style={{ color: colors.muted, fontSize: 12 }}>{sub}</Text>}
      </View>
      {!danger && <Ionicons name="chevron-forward" size={18} color={colors.muted} />}
    </Pressable>
  );
}
function ToggleItem({ icon, label, value, onValueChange, last, testID }: any) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.divider }}>
      <Ionicons name={icon} size={20} color={colors.onSurface} />
      <Text style={{ flex: 1, color: colors.onSurface, fontSize: 15, fontWeight: '500' }}>{label}</Text>
      <Switch testID={testID} value={value} onValueChange={onValueChange} trackColor={{ true: colors.brandPrimary }} />
    </View>
  );
}
