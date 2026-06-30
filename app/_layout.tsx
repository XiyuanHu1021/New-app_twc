import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useJobStore } from '../store/jobStore';
import { useUserStore } from '../store/userStore';

function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);

  useEffect(() => {
    const onLogin = segments[0] === 'login';
    if (!isAuthenticated && !onLogin) {
      router.replace('/login');
    } else if (isAuthenticated && onLogin) {
      router.replace('/');
    }
  }, [isAuthenticated, segments, router]);

  return <>{children}</>;
}

export default function RootLayout() {
  const hydrate = useJobStore((s) => s.hydrate);
  const hydrateUser = useUserStore((s) => s.hydrate);
  const isJobHydrated = useJobStore((s) => s.isHydrated);
  const isUserHydrated = useUserStore((s) => s.isHydrated);

  useEffect(() => {
    void Promise.all([hydrate(), hydrateUser()]);
  }, [hydrate, hydrateUser]);

  if (!isJobHydrated || !isUserHydrated) {
    return (
      <SafeAreaProvider>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#0066cc" />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <AuthGate>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: '#fff' },
            contentStyle: { backgroundColor: '#fff' },
          }}
        >
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="create-job" options={{ title: 'New Job' }} />
          <Stack.Screen name="job" options={{ headerShown: false }} />
        </Stack>
      </AuthGate>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
});
