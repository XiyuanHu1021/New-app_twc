import { Stack } from 'expo-router';

export default function JobIdLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        contentStyle: { backgroundColor: '#fff', flex: 1 },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Job Overview', headerShown: true }} />
      <Stack.Screen name="scope" options={{ headerShown: false }} />
      <Stack.Screen name="scope-entry" options={{ headerShown: false }} />
      <Stack.Screen name="classification" options={{ headerShown: false }} />
      <Stack.Screen name="documents" options={{ headerShown: false }} />
      <Stack.Screen name="competence" options={{ headerShown: false }} />
      <Stack.Screen name="scenario" options={{ headerShown: false }} />
      <Stack.Screen name="hold-rams" options={{ headerShown: false }} />
      <Stack.Screen name="setup" options={{ headerShown: false }} />
      <Stack.Screen name="hold-entry" options={{ headerShown: false }} />
      <Stack.Screen name="entry" options={{ headerShown: false }} />
      <Stack.Screen name="rescue-confirmation" options={{ headerShown: false }} />
      <Stack.Screen name="close" options={{ headerShown: false }} />
    </Stack>
  );
}
