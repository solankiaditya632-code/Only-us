import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../../lib/supabase';
import { theme } from '../../lib/theme';

export default function Memories() {
  const [items, setItems] = useState<any[]>([]);
  async function load() {
    if (!supabase) return;
    const { data } = await supabase.from('memories').select('id,caption,created_at,storage_path').order('created_at', { ascending: false });
    setItems(data ?? []);
  }
  useEffect(() => { load(); }, []);
  async function addPhoto() {
    if (!supabase) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return Alert.alert('Permission needed', 'Allow photo access to choose a picture.');
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (result.canceled) return;
    const asset = result.assets[0];
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const response = await fetch(asset.uri);
    const blob = await response.blob();
    const path = `${auth.user.id}/${Date.now()}.jpg`;
    const upload = await supabase.storage.from('shared-photos').upload(path, blob, { contentType: 'image/jpeg' });
    if (upload.error) return Alert.alert('Upload failed', upload.error.message);
    const saved = await supabase.from('memories').insert({ owner_id: auth.user.id, storage_path: path, caption: 'A little memory' });
    if (saved.error) Alert.alert('Save failed', saved.error.message);
    else { Alert.alert('Saved', 'Your shared memory was added.'); load(); }
  }
  return <ScrollView contentContainerStyle={{ padding: 20 }}>
    <Text style={{ color: theme.brown, fontSize: 28, fontWeight: '600' }}>Memories ♡</Text>
    <Text style={{ color: theme.muted, marginTop: 6 }}>A shared collection of moments.</Text>
    <Pressable onPress={addPhoto} style={{ backgroundColor: theme.rose, padding: 15, borderRadius: 15, marginTop: 18 }}>
      <Text style={{ color: theme.white, textAlign: 'center', fontWeight: '700' }}>＋ Add a memory photo</Text>
    </Pressable>
    {items.map(item => <View key={item.id} style={{ padding: 16, marginTop: 12, backgroundColor: theme.white, borderRadius: 16, borderColor: theme.border, borderWidth: 1 }}>
      <Text style={{ color: theme.brown, fontWeight: '600' }}>{item.caption || 'A little memory'}</Text>
      <Text style={{ color: theme.muted, marginTop: 5 }}>{new Date(item.created_at).toLocaleString()}</Text>
    </View>)}
    {!items.length && <Text style={{ color: theme.muted, marginTop: 24 }}>Your shared memories will appear here.</Text>}
  </ScrollView>;
}
