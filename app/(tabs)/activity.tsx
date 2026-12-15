import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { supabase } from '../../lib/supabase';
import { theme } from '../../lib/theme';

export default function Activity() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    if (!supabase) return;
    let channel: any;
    (async () => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) return;
      const { data: profile } = await supabase.from('profiles').select('couple_id,role').eq('id', user.user.id).single();
      if (!profile?.couple_id) return;
      const { data } = await supabase.from('activity_logs').select('id,action,details,created_at,actor_id').eq('couple_id', profile.couple_id).order('created_at', { ascending: false }).limit(100);
      setRows(data ?? []);
      channel = supabase.channel('activity-feed').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activity_logs', filter: `couple_id=eq.${profile.couple_id}` }, payload => setRows(old => [payload.new as any, ...old])).subscribe();
    })();
    return () => { if (channel) supabase!.removeChannel(channel); };
  }, []);
  return <ScrollView contentContainerStyle={{ padding: 20 }}>
    <Text style={{ color: theme.brown, fontSize: 28, fontWeight: '600' }}>Shared Activity</Text>
    <Text style={{ color: theme.muted, marginTop: 6 }}>Only actions shared inside your Only Us space appear here.</Text>
    {rows.map(row => <View key={row.id} style={{ backgroundColor: theme.white, borderWidth: 1, borderColor: theme.border, padding: 15, borderRadius: 15, marginTop: 12 }}>
      <Text style={{ color: theme.brown, fontWeight: '600' }}>{String(row.action).replaceAll('_', ' ')}</Text>
      <Text style={{ color: theme.muted, marginTop: 5 }}>{new Date(row.created_at).toLocaleString()}</Text>
    </View>)}
    {!rows.length && <Text style={{ color: theme.muted, marginTop: 24 }}>Shared activity will appear here after the backend is configured.</Text>}
  </ScrollView>;
}
