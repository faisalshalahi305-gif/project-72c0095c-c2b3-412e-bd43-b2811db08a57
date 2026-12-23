import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { privateSession } from './auth';
import { checked } from './data.server';
import { insightsSchema, practiceCounts } from './insights-model';
import { readRules } from './training.server';
import { generateFreshPractice } from './insights.server';

export const getInsights = createServerFn({ method: 'GET' }).middleware([privateSession])
  .handler(async ({ context }) => insightsSchema.parse(checked(await context.db.rpc('get_training_insights'))));

export const startPractice = createServerFn({ method: 'POST' }).middleware([privateSession])
  .inputValidator(data => z.object({ count: z.union([z.literal(5), z.literal(10), z.literal(20)]), ruleId: z.string().uuid().optional() }).parse(data))
  .handler(async ({ context, data }) => {
    const all = await readRules(context.db);
    let counts: Record<string, number>;
    if (data.ruleId) {
      const rule = all.find(r => r.id === data.ruleId && r.approved && r.example.trim() && r.solution.trim() && (r.template || r.kind !== 'unsupported'));
      if (!rule) throw new Error('هذه القاعدة ليست جاهزة لتوليد الأسئلة.');
      counts = { [rule.id]: data.count };
    } else {
      if (data.count === 5) throw new Error('اختر ١٠ أو ٢٠ سؤالاً لاختبار الأخطاء.');
      const insights = insightsSchema.parse(checked(await context.db.rpc('get_training_insights')));
      counts = practiceCounts(all, insights.rules, data.count);
    }
    const selected = all.filter(r => (counts[r.id] ?? 0) > 0);
    const questions = await generateFreshPractice(context.db, selected, counts);
    const title = data.ruleId ? `تدريب القاعدة ${selected[0]?.number ?? ''}` : 'تدرب على أخطائي';
    const row = checked(await context.db.from('attempts').insert({ owner_id: context.userId, title, questions }).select('id').single());
    if (!row) throw new Error('تعذر إنشاء التدريب.');
    return { id: row.id };
  });