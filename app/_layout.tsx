import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { theme } from '../lib/theme';

export default function RootLayout() {
  return <>
    <StatusBar style="dark" />
    <Stack screenOptions={{
      headerStyle: { backgroundColor: theme.bg },
      headerTintColor: theme.brown,
      contentStyle: { backgroundColor: theme.bg },
      headerShadowVisible: false
    }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ title: 'Welcome to Only Us' }} />
      <Stack.Screen name="safety" options={{ title: 'Safety Check' }} />
      <Stack.Screen name="camera" options={{ title: 'Take a photo' }} />
      <Stack.Screen name="location" options={{ title: 'Live location' }} />
    </Stack>
  </>;
}
