import { z } from 'zod';
import type { Rule } from './model';

export const insightRuleSchema = z.object({
  ruleId: z.string().uuid(), total: z.number().int().nonnegative(),
  correct: z.number().int().nonnegative(), wrong: z.number().int().nonnegative(),
  unanswered: z.number().int().nonnegative(), timed: z.number().int().nonnegative(),
  averageSeconds: z.number().nullable(), lastWrong: z.string().nullable(),
  latestWrong: z.number().int().nonnegative(), lastAt: z.string().nullable(),
});
export const insightsSchema = z.object({
  rules: z.array(insightRuleSchema),
  recent: z.array(z.object({ id: z.string().uuid(), title: z.string(), created_at: z.string(), total: z.number(), score: z.number() })),
});
export type RuleInsight = z.infer<typeof insightRuleSchema>;
export type Insights = z.infer<typeof insightsSchema>;
export type MasteryLevel = 'unseen' | 'weak' | 'developing' | 'mastered';
export const masteryLabels: Record<MasteryLevel, string> = {
  unseen: 'لم تُختبر', weak: 'تحتاج تدريباً', developing: 'متوسطة', mastered: 'متقنة',
};
export function masteryLevel(stat?: Pick<RuleInsight, 'total' | 'correct'>): MasteryLevel {
  if (!stat?.total) return 'unseen';
  const accuracy = stat.correct / stat.total * 100;
  return accuracy >= 80 ? 'mastered' : accuracy >= 50 ? 'developing' : 'weak';
}
export function accuracy(stat: Pick<RuleInsight, 'total' | 'correct'>) {
  return stat.total ? Math.round(stat.correct / stat.total * 100) : null;
}
export function weaknessRules(stats: RuleInsight[]) {
  return stats.filter(s => s.wrong > 0 && (masteryLevel(s) !== 'mastered' || s.latestWrong > 0))
    .sort((a, b) => b.latestWrong - a.latestWrong || b.wrong / b.total - a.wrong / a.total || b.wrong - a.wrong || (b.lastWrong ?? '').localeCompare(a.lastWrong ?? '') || a.ruleId.localeCompare(b.ruleId));
}
export function practiceCounts(rules: Rule[], stats: RuleInsight[], count: number) {
  const ids = weaknessRules(stats).filter(s => rules.some(r => r.id === s.ruleId && r.approved && r.example.trim() && r.solution.trim() && (r.template || r.kind !== 'unsupported'))).slice(0, count).map(s => s.ruleId);
  if (!ids.length) throw new Error('لا توجد قواعد متعثرة جاهزة للتدريب. أكمل اختباراً أولاً أو اختر قاعدة من مصفوفة الإتقان.');
  const counts: Record<string, number> = {};
  for (let i = 0; i < count; i++) {
    const id = ids[i % ids.length];
    if (id) counts[id] = (counts[id] ?? 0) + 1;
  }
  return counts;
}
export function timingLevel(seconds?: number) {
  return seconds === undefined ? 'unknown' : seconds > 90 ? 'slow' : seconds < 45 ? 'fast' : 'normal';
}
export function attemptTiming(times: Record<string, number>, ids: string[]) {
  const measured = ids.flatMap(id => times[id] === undefined ? [] : [times[id]!]);
  return { measured: measured.length, average: measured.length ? Math.round(measured.reduce((a, b) => a + b, 0) / measured.length) : null, slow: measured.filter(v => v > 90).length };
}