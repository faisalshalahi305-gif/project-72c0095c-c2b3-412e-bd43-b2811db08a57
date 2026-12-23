import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { attemptSchema, ruleSchema } from './model';
import { checked } from './data.server';

export async function readRules(db: SupabaseClient<Database>) {
  const result = await db.from('book_rules').select('*').order('number').order('id').limit(500);
  return (checked(result) ?? []).map(rule => ruleSchema.parse(rule));
}

export async function readAttempt(db: SupabaseClient<Database>, userId: string, id: string) {
  const row = checked(await db.from('attempts').select('*').eq('owner_id', userId).eq('id', id).single());
  return attemptSchema.parse(row);
}
