import { Stack } from 'expo-router';

export default function AscLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="patients" />
      <Stack.Screen name="consultations" />
    </Stack>
  );
}