import { supabase } from './supabase';

export async function logActivity(
  coupleId: string,
  actorId: string,
  action: string,
  details: Record<string, unknown> = {}
) {
  if (!supabase) return;
  const { error } = await supabase.from('activity_logs').insert({
    couple_id: coupleId, actor_id: actorId, action, details
  });
  if (error) console.warn('Activity log failed:', error.message);
}
