import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../lib/supabase';
import { theme } from '../lib/theme';

export default function Index() {
  useEffect(() => {
    let active = true;
    (async () => {
      if (!supabase) { if (active) router.replace('/login'); return; }
      const { data } = await supabase.auth.getSession();
      if (active) router.replace(data.session ? '/(tabs)' : '/login');
    })();
    return () => { active = false; };
  }, []);
  return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.bg }}>
    <ActivityIndicator color={theme.rose} size="large" />
  </View>;
}
