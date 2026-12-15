import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { supabase } from '../../lib/supabase';
import { theme } from '../../lib/theme';

export default function Letters() {
  const [letters, setLetters] = useState<any[]>([]);
  async function load() {
    const { data } = await supabase!.from('letters').select('id,title,body,created_at').order('created_at', { ascending: false });
    setLetters(data ?? []);
  }
  useEffect(() => { if (supabase) load(); }, []);
  async function openLetter(letter: any) {
    Alert.alert(letter.title, letter.body);
    if (!supabase) return;
    const { data } = await supabase.auth.getUser();
    if (data.user) await supabase.from('letter_open_events').insert({ letter_id: letter.id, user_id: data.user.id });
  }
  return <ScrollView contentContainerStyle={{ padding: 20 }}>
    <Text style={{ color: theme.brown, fontSize: 28, fontWeight: '600' }}>Letters ♡</Text>
    <Text style={{ color: theme.muted, marginTop: 6 }}>Little notes to open when you need them.</Text>
    {letters.map(letter => <Pressable key={letter.id} onPress={() => openLetter(letter)} style={{ backgroundColor: theme.white, borderColor: theme.border, borderWidth: 1, borderRadius: 18, padding: 18, marginTop: 14 }}>
      <Text style={{ fontSize: 20 }}>✉</Text><Text style={{ color: theme.brown, fontWeight: '600', marginTop: 7 }}>{letter.title}</Text><Text style={{ color: theme.muted, marginTop: 5 }}>Tap to open</Text>
    </Pressable>)}
    {!letters.length && <Text style={{ color: theme.muted, marginTop: 24 }}>Your letters will appear here when added.</Text>}
  </ScrollView>;
}
