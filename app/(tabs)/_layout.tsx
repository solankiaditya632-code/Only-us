import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../lib/theme';

export default function TabLayout() {
  return <Tabs screenOptions={{
    headerStyle: { backgroundColor: theme.bg }, headerShadowVisible: false,
    headerTintColor: theme.brown, tabBarStyle: { backgroundColor: theme.white, borderTopColor: theme.border, height: 62, paddingBottom: 7 },
    tabBarActiveTintColor: theme.rose, tabBarInactiveTintColor: theme.muted
  }}>
    <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color} size={size} /> }} />
    <Tabs.Screen name="memories" options={{ title: 'Memories', tabBarIcon: ({ color, size }) => <Ionicons name="images-outline" color={color} size={size} /> }} />
    <Tabs.Screen name="letters" options={{ title: 'Letters', tabBarIcon: ({ color, size }) => <Ionicons name="mail-outline" color={color} size={size} /> }} />
    <Tabs.Screen name="little-things" options={{ title: 'Little Things', tabBarIcon: ({ color, size }) => <Ionicons name="heart-outline" color={color} size={size} /> }} />
    <Tabs.Screen name="activity" options={{ title: 'Activity', tabBarIcon: ({ color, size }) => <Ionicons name="time-outline" color={color} size={size} /> }} />
  </Tabs>;
}
