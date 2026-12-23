import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import type { Rule } from './model';
import { generateBatch } from './generator';
import { checked } from './data.server';
import { z } from 'zod';

export async function generateFreshPractice(db: SupabaseClient<Database>, rules: Rule[], counts: Record<string, number>) {
  const seen = new Set<string>();
  for (let attempt = 0; attempt < 10; attempt++) {
    const questions = generateBatch(rules, counts, [...seen]);
    const repeated = z.array(z.string()).parse(checked(await db.rpc('find_seen_training_questions', { p_texts: questions.map(q => q.text) })));
    if (!repeated.length) return questions;
    for (const text of repeated) seen.add(text);
  }
  throw new Error('لم تتوفر أسئلة جديدة كافية لهذه القواعد. جرّب عدداً أقل أو تدرّب على قاعدة أخرى من المصفوفة.');
}