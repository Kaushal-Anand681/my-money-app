import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState, useMemo } from 'react';
import { LogBox, StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useIconFonts } from '@/src/hooks/use-icon-fonts';
import { ThemeContext, lightColors, darkColors, ThemeMode } from '@/src/theme/theme';
import { useStore } from '@/src/store/store';
import { actions } from '@/src/store/actions';
import { LockGate } from '@/src/components/lock-gate';

LogBox.ignoreAllLogs(true);
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useIconFonts();
  const scheme = useColorScheme();
  const hydrated = useStore(s => s.hydrated);
  const hydrate = useStore(s => s.hydrate);
  const settingsMode = useStore(s => s.settings.theme);
  const pinEnabled = useStore(s => s.settings.pinEnabled);
  const [mode, setMode] = useState<ThemeMode>('system');
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => { hydrate(); }, []);
  useEffect(() => { if (hydrated) setMode(settingsMode); }, [hydrated, settingsMode]);
  useEffect(() => { if (hydrated) { actions.updateSettings({ theme: mode }); actions.snapshotNetWorth(); } }, [mode, hydrated]);
  useEffect(() => { if (loaded || error) SplashScreen.hideAsync(); }, [loaded, error]);

  const isDark = mode === 'dark' || (mode === 'system' && scheme === 'dark');
  const colors = isDark ? darkColors : lightColors;
  const ctx = useMemo(() => ({ colors, mode, setMode, isDark }), [colors, mode, isDark]);

  if (!loaded && !error) return null;
  if (!hydrated) return null;

  const locked = pinEnabled && !unlocked;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeContext.Provider value={ctx}>
          <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.surface} />
          {locked ? (
            <LockGate onUnlock={() => setUnlocked(true)} />
          ) : (
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="add" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
              <Stack.Screen name="set-pin" options={{ presentation: 'modal' }} />
            </Stack>
          )}
        </ThemeContext.Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
