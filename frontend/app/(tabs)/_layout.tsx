import { Tabs, useRouter } from 'expo-router';
import { View, Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, spacing, radius } from '@/src/theme/theme';

function FAB({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      testID="quick-add-fab"
      onPress={onPress}
      style={{ position: 'absolute', right: 20, bottom: 70 + insets.bottom + 8, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.brandPrimary, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 }}
    >
      <Ionicons name="add" size={30} color={colors.onBrandPrimary} />
    </Pressable>
  );
}

export default function TabsLayout() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.onSurface,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: {
            backgroundColor: colors.surfaceSecondary,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            height: 60 + insets.bottom,
            paddingTop: 6,
            paddingBottom: insets.bottom,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        }}
      >
        <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'home' : 'home-outline'} color={color} size={22} /> }} />
        <Tabs.Screen name="transactions" options={{ title: 'Transactions', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'swap-vertical' : 'swap-vertical-outline'} color={color} size={22} /> }} />
        <Tabs.Screen name="portfolio" options={{ title: 'Portfolio', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'briefcase' : 'briefcase-outline'} color={color} size={22} /> }} />
        <Tabs.Screen name="reports" options={{ title: 'Reports', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'stats-chart' : 'stats-chart-outline'} color={color} size={22} /> }} />
      </Tabs>
      <FAB onPress={() => router.push('/add')} />
    </View>
  );
}
