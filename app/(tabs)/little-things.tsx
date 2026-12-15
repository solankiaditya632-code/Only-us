import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput } from 'react-native';
import { supabase } from '../../lib/supabase';
import { theme } from '../../lib/theme';

export default function LittleThings() {
  const [url, setUrl] = useState('');
  const [reaction, setReaction] = useState('♡');
  async function shareReel() {
    if (!supabase) return;
    if (!/^https:\/\/(www\.)?instagram\.com\/reel\//i.test(url.trim())) return Alert.alert('Check the link', 'Paste a valid Instagram Reel URL.');
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { error } = await supabase.from('shared_reels').insert({ added_by: data.user.id, url: url.trim() });
    if (error) Alert.alert('Could not share', error.message);
    else { setUrl(''); Alert.alert('Added', 'The Reel link was added to your shared space. Open it in Instagram to watch.'); }
  }
  return <ScrollView contentContainerStyle={{ padding: 20 }}>
    <Text style={{ color: theme.brown, fontSize: 28, fontWeight: '600' }}>Little Things ♡</Text>
    <Text style={{ color: theme.muted, marginTop: 6 }}>Small ways to feel connected.</Text>
    <Text style={{ color: theme.brown, fontSize: 20, fontWeight: '600', marginTop: 24 }}>Our reactions</Text>
    <Text style={{ color: theme.brown, fontSize: 34, marginTop: 10 }}>{reaction}</Text>
    <Text style={{ color: theme.muted, marginTop: 5 }}>Choose a reaction to share in person or in your conversation.</Text>
    <Pressable onPress={() => setReaction('♡')} style={{ padding: 12, backgroundColor: theme.blush, borderRadius: 12, marginTop: 12 }}><Text style={{ color: theme.brown }}>♡ Heart</Text></Pressable>
    <Pressable onPress={() => setReaction('🥰')} style={{ padding: 12, backgroundColor: theme.blush, borderRadius: 12, marginTop: 8 }}><Text style={{ color: theme.brown }}>🥰 Love</Text></Pressable>
    <Pressable onPress={() => setReaction('😂')} style={{ padding: 12, backgroundColor: theme.blush, borderRadius: 12, marginTop: 8 }}><Text style={{ color: theme.brown }}>😂 Laugh</Text></Pressable>
    <Text style={{ color: theme.brown, fontSize: 20, fontWeight: '600', marginTop: 28 }}>Watch Together</Text>
    <Text style={{ color: theme.muted, marginTop: 6 }}>Share a Reel link. Playback opens in Instagram and may not sync perfectly.</Text>
    <TextInput value={url} onChangeText={setUrl} placeholder="Paste Instagram Reel URL" autoCapitalize="none" style={{ backgroundColor: theme.white, borderWidth: 1, borderColor: theme.border, padding: 14, borderRadius: 12, marginTop: 12 }} />
    <Pressable onPress={shareReel} style={{ backgroundColor: theme.rose, padding: 15, borderRadius: 14, marginTop: 10 }}><Text style={{ color: theme.white, textAlign: 'center', fontWeight: '700' }}>Share Reel</Text></Pressable>
  </ScrollView>;
}
