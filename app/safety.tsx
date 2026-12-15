import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput } from 'react-native';
import { supabase } from '../lib/supabase';
import { theme } from '../lib/theme';

export default function Safety() {
  const [status, setStatus] = useState('I am okay');
  const [note, setNote] = useState('');
  async function send() {
    if (!supabase) return Alert.alert('Backend not connected');
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { data: profile } = await supabase.from('profiles').select('couple_id').eq('id', data.user.id).single();
    if (!profile?.couple_id) return Alert.alert('Not connected', 'Connect your partner first.');
    const { error } = await supabase.from('safety_checkins').insert({ couple_id: profile.couple_id, user_id: data.user.id, status, note });
    if (error) Alert.alert('Could not send', error.message);
    else Alert.alert('Check-in shared', 'Your check-in has been saved in your shared space.');
  }
  return <ScrollView contentContainerStyle={{ padding: 22 }}>
    <Text style={{ color: theme.brown, fontSize: 28, fontWeight: '600' }}>Safety Check ♡</Text>
    <Text style={{ color: theme.muted, marginTop: 8 }}>A voluntary check-in. This is not an alcohol or medical test.</Text>
    {['I am okay', 'I have been drinking and need a safe ride', 'I feel unwell and need help', 'Please contact me'].map(item =>
      <Pressable key={item} onPress={() => setStatus(item)} style={{ padding: 15, borderRadius: 14, marginTop: 12, backgroundColor: status === item ? theme.blush : theme.white, borderWidth: 1, borderColor: theme.border }}>
        <Text style={{ color: theme.brown }}>{status === item ? '◉ ' : '○ '}{item}</Text>
      </Pressable>
    )}
    <TextInput value={note} onChangeText={setNote} placeholder="Optional note" multiline style={{ backgroundColor: theme.white, borderWidth: 1, borderColor: theme.border, borderRadius: 14, padding: 14, marginTop: 14, minHeight: 70 }} />
    <Pressable onPress={send} style={{ backgroundColor: theme.rose, padding: 16, borderRadius: 14, marginTop: 14 }}><Text style={{ color: theme.white, textAlign: 'center', fontWeight: '700' }}>Share check-in</Text></Pressable>
    <Text style={{ color: theme.muted, marginTop: 18, lineHeight: 21 }}>If someone may be in immediate danger, contact local emergency services or a trusted adult. Do not drive after drinking or get into a vehicle with an impaired driver.</Text>
  </ScrollView>;
}
