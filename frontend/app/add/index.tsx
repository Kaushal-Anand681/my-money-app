import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme, spacing, radius } from '@/src/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/src/components/ui';

const OPTIONS: { key: string; label: string; icon: any; color: string; route: string }[] = [
  { key: 'expense', label: 'Add Expense', icon: 'arrow-up-circle', color: '#FF3B30', route: '/add/expense' },
  { key: 'income', label: 'Add Income', icon: 'arrow-down-circle', color: '#34C759', route: '/add/income' },
  { key: 'investment', label: 'Add Investment', icon: 'trending-up', color: '#AF52DE', route: '/add/investment' },
  { key: 'loan', label: 'Add Loan', icon: 'cash', color: '#007AFF', route: '/add/loan' },
  { key: 'loan-payment', label: 'Loan Payment', icon: 'wallet', color: '#007AFF', route: '/add/loan-payment' },
  { key: 'policy', label: 'Add Insurance', icon: 'shield-checkmark', color: '#FF9500', route: '/add/policy' },
  { key: 'premium', label: 'Insurance Premium', icon: 'shield', color: '#FF9500', route: '/add/premium' },
  { key: 'goal', label: 'Add Goal', icon: 'flag', color: '#32D74B', route: '/add/goal' },
  { key: 'account', label: 'Add Account', icon: 'card', color: '#8E8E93', route: '/add/account' },
];

export default function AddIndex() {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Quick Add" back={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
        {OPTIONS.map(o => (
          <Pressable key={o.key} testID={`quick-${o.key}`} onPress={() => router.replace(o.route as any)} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceSecondary, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, gap: spacing.md }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: o.color + '22', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={o.icon} size={22} color={o.color} />
            </View>
            <Text style={{ flex: 1, color: colors.onSurface, fontSize: 15, fontWeight: '600' }}>{o.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
