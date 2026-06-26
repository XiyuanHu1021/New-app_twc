import { Stack } from 'expo-router';

export default function JobLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        contentStyle: { backgroundColor: '#fff' },
      }}
    >
      <Stack.Screen name="new" options={{ title: 'New Job' }} />
      <Stack.Screen name="[id]" options={{ headerShown: false }} />
    </Stack>
  );
}
