import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { theme } from '../../lib/theme';

function Tile({ title, subtitle, onPress }: { title: string; subtitle: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={{ backgroundColor: theme.white, borderRadius: 18, padding: 18, borderColor: theme.border, borderWidth: 1, marginTop: 12 }}>
    <Text style={{ fontSize: 18, color: theme.brown, fontWeight: '600' }}>{title}</Text>
    <Text style={{ color: theme.muted, marginTop: 5 }}>{subtitle}</Text>
  </Pressable>;
}

export default function Home() {
  const [email, setEmail] = useState('your little world');
  useEffect(() => { supabase?.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? 'your little world')); }, []);
  async function missMe() {
    if (!supabase) return;
    const { data: user } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from('profiles').select('couple_id').eq('id', user.user?.id).single();
    if (!profile?.couple_id || !user.user) return Alert.alert('Connect your partner', 'Create or join a couple space in your account settings first.');
    const { error } = await supabase.from('notifications').insert({
      couple_id: profile.couple_id, sender_id: user.user.id, kind: 'miss_me', message: 'Someone is thinking of you ♡'
    });
    if (error) Alert.alert('Could not send', error.message);
    else Alert.alert('Sent ♡', 'Your partner can see this in Only Us. Push delivery needs notification setup.');
  }
  return <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
    <Text style={{ color: theme.muted, marginTop: 8 }}>A little space for two</Text>
    <Text style={{ fontSize: 32, color: theme.brown, fontWeight: '600', marginTop: 4 }}>Only Us ♡</Text>
    <Text style={{ color: theme.muted, marginTop: 6 }}>Signed in as {email}</Text>
    <View style={{ backgroundColor: theme.blush, borderRadius: 22, padding: 20, marginTop: 20 }}>
      <Text style={{ color: theme.brown, fontSize: 21, fontWeight: '600' }}>Our little world</Text>
      <Text style={{ color: theme.brown, marginTop: 7 }}>Save the small moments that make your story yours.</Text>
      <Pressable onPress={missMe} style={{ alignSelf: 'flex-start', backgroundColor: theme.rose, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 11, marginTop: 16 }}>
        <Text style={{ color: theme.white, fontWeight: '700' }}>Miss Me? ♡</Text>
      </Pressable>
    </View>
    <Tile title="Daily Moments" subtitle="Share a photo if you feel like it." onPress={() => router.push('/camera')} />
    <Tile title="Safety Check" subtitle="Check in and choose whether to share your location." onPress={() => router.push('/safety')} />
    <Tile title="Live Location" subtitle="Start or stop voluntary location sharing." onPress={() => router.push('/location')} />
    <Tile title="Watch Together" subtitle="Share a Reel link and react together." onPress={() => router.push('/(tabs)/little-things')} />
    <Pressable onPress={async () => { await supabase?.auth.signOut(); router.replace('/login'); }} style={{ padding: 16, marginTop: 20 }}>
      <Text style={{ textAlign: 'center', color: theme.muted }}>Log out</Text>
    </Pressable>
  </ScrollView>;
}
