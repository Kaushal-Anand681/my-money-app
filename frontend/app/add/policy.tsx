import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme, spacing } from '@/src/theme/theme';
import { actions } from '@/src/store/actions';
import { Header, Field, Button, Chip } from '@/src/components/ui';
import { parseAmount } from '@/src/utils/format';
import { InsuranceType } from '@/src/store/types';

const TYPES: { key: InsuranceType; label: string }[] = [
  { key: 'term', label: 'Term' },
  { key: 'health', label: 'Health' },
  { key: 'life', label: 'Life' },
  { key: 'ulip', label: 'ULIP' },
  { key: 'personal_accident', label: 'Accident' },
  { key: 'car', label: 'Car' },
  { key: 'two_wheeler', label: 'Two-Wheeler' },
  { key: 'home', label: 'Home' },
  { key: 'travel', label: 'Travel' },
  { key: 'other', label: 'Other' },
];
const FREQ: { key: any; label: string }[] = [
  { key: 'yearly', label: 'Yearly' }, { key: 'half_yearly', label: 'Half-Yearly' }, { key: 'quarterly', label: 'Quarterly' }, { key: 'monthly', label: 'Monthly' }, { key: 'single', label: 'Single' },
];

export default function AddPolicy() {
  const { colors } = useTheme();
  const router = useRouter();
  const [type, setType] = useState<InsuranceType>('term');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [policyNo, setPolicyNo] = useState('');
  const [sumAssured, setSumAssured] = useState('');
  const [premium, setPremium] = useState('');
  const [freq, setFreq] = useState<any>('yearly');
  const [members, setMembers] = useState('');
  const [renewalDays, setRenewalDays] = useState('365');
  const [nominee, setNominee] = useState('');
  // ULIP
  const [fundName, setFundName] = useState('');
  const [ulipNav, setUlipNav] = useState('');
  const [ulipUnits, setUlipUnits] = useState('');

  const isULIP = type === 'ulip';
  const isHealth = type === 'health';

  const save = () => {
    if (!name.trim() || !company.trim() || parseAmount(sumAssured) <= 0) return;
    const renewal = new Date(); renewal.setDate(renewal.getDate() + (parseInt(renewalDays) || 365));
    const units = parseAmount(ulipUnits), nav = parseAmount(ulipNav);
    actions.addPolicy({
      name: name.trim(), type, company: company.trim(), policyNumber: policyNo.trim() || undefined,
      startDate: new Date().toISOString(), renewalDate: renewal.toISOString(), nextPremiumDate: renewal.toISOString(),
      premium: parseAmount(premium), premiumFrequency: freq, sumAssured: parseAmount(sumAssured),
      status: 'active', nominee: nominee.trim() || undefined,
      members: isHealth && members.trim() ? members.split(',').map(m => m.trim()) : undefined,
      ulipFundName: isULIP ? fundName.trim() || undefined : undefined,
      ulipCurrentNAV: isULIP ? nav || undefined : undefined,
      ulipUnits: isULIP ? units || undefined : undefined,
      ulipCurrentValue: isULIP ? units * nav || undefined : undefined,
      ulipTotalAllocated: isULIP ? 0 : undefined,
    });
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Add Insurance" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Type</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
          {TYPES.map(t => <Chip key={t.key} testID={`ins-type-${t.key}`} label={t.label} selected={type === t.key} onPress={() => setType(t.key)} color={colors.insurance} />)}
        </View>
        <Field label="Policy Name" testID="policy-name" value={name} onChangeText={setName} placeholder="e.g. HDFC Life Term Plan" />
        <Field label="Insurance Company" testID="policy-company" value={company} onChangeText={setCompany} placeholder="e.g. HDFC Life" />
        <Field label="Policy Number" value={policyNo} onChangeText={setPolicyNo} placeholder="Optional" />
        <Field label={isHealth ? 'Sum Insured (₹)' : 'Sum Assured / Cover (₹)'} testID="policy-cover" value={sumAssured} onChangeText={setSumAssured} placeholder="e.g. 10000000" keyboardType="decimal-pad" />
        <Field label="Premium (₹)" testID="policy-premium" value={premium} onChangeText={setPremium} placeholder="e.g. 12000" keyboardType="decimal-pad" />
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Premium Frequency</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg }}>
          {FREQ.map(f => <Chip key={f.key} label={f.label} selected={freq === f.key} onPress={() => setFreq(f.key)} color={colors.insurance} />)}
        </View>
        {isHealth && <Field label="Insured Members (comma separated)" value={members} onChangeText={setMembers} placeholder="Self, Spouse, Child" />}
        <Field label="Days Until Renewal" value={renewalDays} onChangeText={setRenewalDays} placeholder="365" keyboardType="number-pad" />
        <Field label="Nominee" value={nominee} onChangeText={setNominee} placeholder="Optional" />
        {isULIP && (
          <>
            <Text style={{ color: colors.insurance, fontSize: 14, fontWeight: '700', marginVertical: spacing.sm }}>Investment Component</Text>
            <Field label="Fund Name" value={fundName} onChangeText={setFundName} placeholder="e.g. Multi Cap Growth" />
            <Field label="Current NAV" value={ulipNav} onChangeText={setUlipNav} placeholder="e.g. 45.2" keyboardType="decimal-pad" />
            <Field label="Units Held" value={ulipUnits} onChangeText={setUlipUnits} placeholder="Optional" keyboardType="decimal-pad" />
          </>
        )}
      </ScrollView>
      <View style={{ padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider }}>
        <Button testID="save-policy" label="Save Policy" onPress={save} disabled={!name.trim() || !company.trim() || parseAmount(sumAssured) <= 0} />
      </View>
    </KeyboardAvoidingView>
  );
}
