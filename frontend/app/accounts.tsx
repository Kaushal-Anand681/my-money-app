import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme, spacing } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { computeAccountBalance } from '@/src/store/actions';
import { Header, Card, Button, Amount } from '@/src/components/ui';
import { Ionicons } from '@expo/vector-icons';

export default function Accounts() {
  const { colors } = useTheme();
  const router = useRouter();
  const s = useStore();
  const iconMap: Record<string, any> = { cash: 'cash', savings: 'wallet', current: 'business', credit_card: 'card', other: 'ellipse' };
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <Header title="Accounts" back={() => router.back()} right={<Button label="Add" onPress={() => router.push('/add/account')} style={{ paddingVertical: 8, paddingHorizontal: 16 }} testID="accounts-add" />} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: 40 }}>
        {s.accounts.map(a => (
          <Card key={a.id} testID={`account-${a.id}`}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceTertiary, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={iconMap[a.type] || 'wallet'} size={22} color={colors.onSurface} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700' }}>{a.name}</Text>
                <Text style={{ color: colors.muted, fontSize: 12, textTransform: 'capitalize' }}>{a.type.replace('_', ' ')}{a.provider ? ` · ${a.provider}` : ''}</Text>
              </View>
              <Amount value={computeAccountBalance(s as any, a.id)} size="md" color={computeAccountBalance(s as any, a.id) >= 0 ? colors.onSurface : colors.expense} />
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
