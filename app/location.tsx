import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Text } from 'react-native';
import * as Location from 'expo-location';
import { supabase } from '../lib/supabase';
import { theme } from '../lib/theme';

export default function LocationScreen() {
  const [sharing, setSharing] = useState(false);
  const [status, setStatus] = useState('Location sharing is off.');
  const watcher = useRef<Location.LocationSubscription | null>(null);

  async function start() {
    if (!supabase) return Alert.alert('Backend not connected');
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return Alert.alert('Permission denied', 'Enable location permission if you want to share your location.');
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { data: profile } = await supabase.from('profiles').select('couple_id').eq('id', auth.user.id).single();
    if (!profile?.couple_id) return Alert.alert('Connect your partner', 'Set up your private couple space first.');
    setSharing(true);
    setStatus('Sharing is active. You can stop at any time.');
    watcher.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, timeInterval: 15000, distanceInterval: 25 },
      async loc => {
        await supabase!.from('live_locations').upsert({
          user_id: auth.user!.id, couple_id: profile.couple_id,
          latitude: loc.coords.latitude, longitude: loc.coords.longitude,
          updated_at: new Date().toISOString(), sharing: true
        });
      }
    );
  }

  async function stop() {
    watcher.current?.remove();
    watcher.current = null;
    setSharing(false);
    setStatus('Location sharing is off.');
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      if (data.user) await supabase.from('live_locations').update({ sharing: false }).eq('user_id', data.user.id);
    }
  }

  useEffect(() => () => { watcher.current?.remove(); }, []);

  return <ScrollView contentContainerStyle={{ padding: 22 }}>
    <Text style={{ color: theme.brown, fontSize: 28, fontWeight: '600' }}>Live Location</Text>
    <Text style={{ color: theme.muted, marginTop: 8, lineHeight: 22 }}>Your location is shared only after you tap Start. Sharing is visible and can be stopped at any time. This starter uses foreground location only.</Text>
    <Text style={{ color: sharing ? theme.green : theme.muted, marginTop: 24, fontWeight: '600' }}>{status}</Text>
    <Pressable onPress={sharing ? stop : start} style={{ backgroundColor: sharing ? theme.danger : theme.rose, padding: 16, borderRadius: 14, marginTop: 18 }}>
      <Text style={{ color: theme.white, textAlign: 'center', fontWeight: '700' }}>{sharing ? 'Stop sharing now' : 'Start sharing my location'}</Text>
    </Pressable>
    <Text style={{ color: theme.muted, marginTop: 18 }}>Location sharing does not run secretly in the background. Add background sharing only with a clearly visible ongoing indicator and platform permission flow.</Text>
  </ScrollView>;
}
