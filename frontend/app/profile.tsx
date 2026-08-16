import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme, spacing } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { Header, Field, Button, Chip, Toast } from '@/src/components/ui';
import { parseAmount } from '@/src/utils/format';

export default function Profile() {
  const { colors } = useTheme();
  const router = useRouter();
  const profile = useStore(s => s.profile);
  const [name, setName] = useState(profile.name || '');
  const [dob, setDob] = useState(profile.dob || '');
  const [gender, setGender] = useState(profile.gender || '');
  const [city, setCity] = useState(profile.city || '');
  const [income, setIncome] = useState(profile.monthlyIncome ? String(profile.monthlyIncome) : '');
  const [household, setHousehold] = useState(profile.householdIncome ? String(profile.householdIncome) : '');
  const [toast, setToast] = useState(false);

  const save = () => {
    actions.updateProfile({ name, dob, gender, city, monthlyIncome: parseAmount(income) || undefined, householdIncome: parseAmount(household) || undefined });
    setToast(true); setTimeout(() => { setToast(false); router.back(); }, 900);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Profile" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        <Text style={{ color: colors.muted, fontSize: 13, marginBottom: spacing.md }}>All fields are optional. Skip anything you prefer not to share.</Text>
        <Field label="Name" testID="profile-name" value={name} onChangeText={setName} placeholder="Your name" />
        <Field label="Date of Birth" value={dob} onChangeText={setDob} placeholder="DD/MM/YYYY" />
        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' }}>Gender</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.lg }}>
          {['Male', 'Female', 'Other'].map(g => <Chip key={g} label={g} selected={gender === g} onPress={() => setGender(g)} />)}
        </View>
        <Field label="City" value={city} onChangeText={setCity} placeholder="Your city" />
        <Field label="Monthly Income (₹)" value={income} onChangeText={setIncome} placeholder="Optional" keyboardType="decimal-pad" />
        <Field label="Household Income (₹)" value={household} onChangeText={setHousehold} placeholder="Optional" keyboardType="decimal-pad" />
      </ScrollView>
      <View style={{ padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider }}>
        <Button testID="save-profile" label="Save Profile" onPress={save} />
      </View>
      {toast && <Toast message="Profile saved" />}
    </KeyboardAvoidingView>
  );
}
