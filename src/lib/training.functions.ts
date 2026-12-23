import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { privateSession } from './auth';
import { checked } from './data.server';
import { readRules, readAttempt } from './training.server';
import { generateBatch, grade } from './generator';
import { attemptSchema, questionSchema, questionTimesSchema } from './model';
import { countsError, distributionError, distributionSchema, equalCounts, type ExamDistribution } from './exam-distribution';

export const getRules = createServerFn({ method: 'GET' }).middleware([privateSession])
  .handler(async ({ context }) => readRules(context.db));

export const getDashboard = createServerFn({ method: 'GET' }).middleware([privateSession]).handler(async ({ context }) => {
  const db = context.db;
  const id = context.userId;
  const [rules, settings, attempts, favorites, totals, finished] = await Promise.all([
    readRules(db),
    db.from('exam_settings').select('*').eq('owner_id', id).order('slot'),
    db.from('attempts').select('id,title,score,finished,created_at,questions').eq('owner_id', id).order('created_at', { ascending: false }).order('id').limit(10),
    db.from('favorites').select('question_id', { count: 'exact', head: true }).eq('owner_id', id),
    db.from('attempts').select('id', { count: 'exact', head: true }).eq('owner_id', id),
    db.from('attempts').select('id', { count: 'exact', head: true }).eq('owner_id', id).eq('finished', true),
  ]);
  checked(favorites); checked(totals); checked(finished);
  return {
    rules,
    settings: checked(settings) ?? [],
    attempts: (checked(attempts) ?? []).map(attempt => ({
      ...attempt,
      count: questionSchema.array().parse(attempt.questions).length,
      questions: undefined,
    })),
    favoriteCount: favorites.count ?? 0,
    attemptCount: totals.count ?? 0,
    finishedCount: finished.count ?? 0,
  };
});

export const saveSettings = createServerFn({ method: 'POST' }).middleware([privateSession])
  .inputValidator(data => z.object({
    slot: z.number().int().min(1).max(10),
    first_rule: z.number().int().positive(),
    last_rule: z.number().int().positive(),
  }).and(distributionSchema).refine(value => value.last_rule >= value.first_rule, {
    message: 'نهاية النطاق يجب ألا تسبق بدايته.',
  }).parse(data))
  .handler(async ({ context, data }) => {
    const invalid = distributionError(data);
    if (invalid) throw new Error(invalid);
    const rules = await readRules(context.db);
    const selected = rules.filter(rule => rule.number >= data.first_rule && rule.number <= data.last_rule);
    if (!selected.length || !rules.some(rule => rule.number === data.first_rule) || !rules.some(rule => rule.number === data.last_rule)) {
      throw new Error('اختر أرقام قواعد موجودة.');
    }
    if (selected.length !== data.rule_count) {
      throw new Error(`النطاق المختار يضم ${selected.length} قواعد، بينما عدد القواعد المطلوب ${data.rule_count}. عدّل النطاق أو العدد بنفسك.`);
    }
    checked(await context.db.from('exam_settings').upsert({ ...data, owner_id: context.userId }));
    return { ok: true };
  });

export const startAttempt = createServerFn({ method: 'POST' }).middleware([privateSession])
  .inputValidator(data => z.object({
    slot: z.number().int().min(1).max(10).optional(),
    counts: z.record(z.string().uuid(), z.number().int().min(0).max(200)).optional(),
    distribution: distributionSchema.optional(),
    favorites: z.boolean().optional(),
  }).parse(data))
  .handler(async ({ context, data }) => {
    let title = 'اختبار على قواعد محددة';
    let questions;
    if (data.favorites) {
      title = 'اختبار الأسئلة المفضلة';
      const rows = checked(await context.db.from('favorites').select('question').eq('owner_id', context.userId).order('created_at').limit(200)) ?? [];
      questions = rows.map(row => questionSchema.parse(row.question));
      if (!questions.length) throw new Error('أضف أسئلة إلى المفضلة أولاً.');
    } else {
      const all = await readRules(context.db);
      let counts = data.counts ?? {};
      let distribution: ExamDistribution;
      if (data.slot) {
        title = `الاختبار ${data.slot}`;
        const settings = checked(await context.db.from('exam_settings').select('*').eq('owner_id', context.userId).eq('slot', data.slot).single());
        if (!settings) throw new Error('احفظ إعدادات الاختبار أولاً.');
        if (settings.rule_count === null || settings.questions_per_rule === null) {
          throw new Error('أكمل عدد القواعد وعدد الأسئلة لكل قاعدة واحفظ الإعدادات قبل البدء.');
        }
        distribution = {
          rule_count: settings.rule_count,
          question_count: settings.question_count,
          questions_per_rule: settings.questions_per_rule,
        };
        const invalid = distributionError(distribution);
        if (invalid) throw new Error(invalid);
        const selected = all.filter(rule => rule.number >= settings.first_rule && rule.number <= settings.last_rule);
        if (selected.length !== distribution.rule_count) {
          throw new Error(`النطاق المحفوظ يضم ${selected.length} قواعد، وليس ${distribution.rule_count}. صحّح الإعدادات أولاً.`);
        }
        counts = equalCounts(selected.map(rule => rule.id), distribution.questions_per_rule);
      } else {
        if (!data.distribution) throw new Error('أكمل إعدادات توزيع الأسئلة قبل إنشاء الاختبار.');
        distribution = data.distribution;
      }
      const ids = Object.keys(counts).filter(id => (counts[id] ?? 0) > 0);
      const selected = all.filter(rule => ids.includes(rule.id));
      if (selected.length !== ids.length) throw new Error('توجد قواعد غير متاحة.');
      const invalidCounts = countsError(counts, distribution);
      if (invalidCounts) throw new Error(invalidCounts);
      const missing = selected.find(rule => !rule.approved || (rule.kind === 'unsupported' && !rule.template) || !rule.solution || !rule.example);
      if (missing) throw new Error(`القاعدة ${missing.number} غير جاهزة لتوليد الأسئلة.`);
      const recent = checked(await context.db.from('attempts').select('questions').eq('owner_id', context.userId).order('created_at', { ascending: false }).limit(1)) ?? [];
      const old = recent.flatMap(row => questionSchema.array().parse(row.questions).map(question => question.text));
      questions = generateBatch(selected, counts, old);
    }
    const inserted = checked(await context.db.from('attempts').insert({
      owner_id: context.userId,
      title,
      slot: data.slot ?? null,
      questions,
    }).select('id').single());
    if (!inserted) throw new Error('تعذر إنشاء المحاولة.');
    return { id: inserted.id };
  });

export const getAttempt = createServerFn({ method: 'GET' }).middleware([privateSession])
  .inputValidator(data => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => readAttempt(context.db, context.userId, data.id));

export const answerAttempt = createServerFn({ method: 'POST' }).middleware([privateSession])
  .inputValidator(data => z.object({ id: z.string().uuid(), questionId: z.string().uuid(), answer: z.number().int().min(0).max(3), seconds: z.number().int().min(0).max(86400).optional() }).parse(data))
  .handler(async ({ context, data }) => {
    const attempt = await readAttempt(context.db, context.userId, data.id);
    if (attempt.finished) throw new Error('انتهت هذه المحاولة.');
    if (!attempt.questions.some(question => question.id === data.questionId)) throw new Error('السؤال غير موجود.');
    const progress = checked(await context.db.rpc('record_question_progress', { p_attempt_id: data.id, p_question_id: data.questionId, p_answer: data.answer, ...(data.seconds !== undefined ? { p_seconds: data.seconds } : {}) }));
    return z.object({ answers: attemptSchema.shape.answers, question_times: questionTimesSchema }).parse(progress);
  });

export const saveQuestionTime = createServerFn({ method: 'POST' }).middleware([privateSession])
  .inputValidator(data => z.object({ id: z.string().uuid(), questionId: z.string().uuid(), seconds: z.number().int().min(0).max(86400) }).parse(data))
  .handler(async ({ context, data }) => {
    checked(await context.db.rpc('record_question_progress', { p_attempt_id: data.id, p_question_id: data.questionId, p_seconds: data.seconds }));
    return { ok: true };
  });

export const finishAttempt = createServerFn({ method: 'POST' }).middleware([privateSession])
  .inputValidator(data => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const attempt = await readAttempt(context.db, context.userId, data.id);
    const score = grade(attempt.questions, attempt.answers);
    checked(await context.db.from('attempts').update({ finished: true, score }).eq('id', attempt.id).eq('owner_id', context.userId));
    return { score };
  });

export const getFavorites = createServerFn({ method: 'GET' }).middleware([privateSession]).handler(async ({ context }) => {
  const rows = checked(await context.db.from('favorites').select('question').eq('owner_id', context.userId).order('created_at', { ascending: false }).order('question_id').limit(200)) ?? [];
  return rows.map(row => questionSchema.parse(row.question));
});

export const toggleFavorite = createServerFn({ method: 'POST' }).middleware([privateSession])
  .inputValidator(data => z.object({ questionId: z.string().uuid(), attemptId: z.string().uuid().optional(), remove: z.boolean() }).parse(data))
  .handler(async ({ context, data }) => {
    if (data.remove) {
      checked(await context.db.from('favorites').delete().eq('owner_id', context.userId).eq('question_id', data.questionId));
    } else {
      if (!data.attemptId) throw new Error('المحاولة مطلوبة.');
      const attempt = await readAttempt(context.db, context.userId, data.attemptId);
      const question = attempt.questions.find(item => item.id === data.questionId);
      if (!question) throw new Error('السؤال غير موجود.');
      checked(await context.db.from('favorites').upsert({ owner_id: context.userId, question_id: question.id, question }));
    }
    return { ok: true };
  });

export const getHistory = createServerFn({ method: 'GET' }).middleware([privateSession])
  .inputValidator(data => z.object({ page: z.number().int().min(0) }).parse(data))
  .handler(async ({ context, data }) => {
    const result = await context.db.from('attempts').select('*', { count: 'exact' }).eq('owner_id', context.userId).order('created_at', { ascending: false }).order('id').range(data.page * 20, data.page * 20 + 19);
    return { rows: (checked(result) ?? []).map(row => attemptSchema.parse(row)), total: result.count ?? 0 };
  });
