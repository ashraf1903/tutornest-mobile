import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorState, LoadingState } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { AppStoreProvider, useAppStore } from '@/features/store/AppStore';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function HydrationGate() {
  const { status, retry } = useAppStore();
  useEffect(() => {
    if (status.kind !== 'loading') SplashScreen.hideAsync().catch(() => undefined);
  }, [status.kind]);

  if (status.kind === 'loading') {
    return <Screen scroll={false}><LoadingState /></Screen>;
  }
  if (status.kind === 'error') {
    return <Screen scroll={false}><ErrorState message={status.message} onRetry={retry} /></Screen>;
  }
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F5F3FF' }, animation: 'slide_from_right' }} />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <StatusBar style="dark" />
        <HydrationGate />
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}
