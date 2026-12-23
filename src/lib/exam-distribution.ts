import { z } from 'zod';
import { arabic } from './model';

export type ExamDistribution = {
  rule_count: number;
  question_count: number;
  questions_per_rule: number;
};

export type PartialExamDistribution = {
  [Key in keyof ExamDistribution]?: number | null;
};

export const distributionSchema = z.object({
  rule_count: z.number().int().min(1).max(187),
  question_count: z.number().int().min(1).max(200),
  questions_per_rule: z.number().int().min(1).max(200),
});

export function distributionError(value: PartialExamDistribution): string | null {
  const parsed = distributionSchema.safeParse(value);
  if (!parsed.success) return 'أكمل عدد القواعد وإجمالي الأسئلة وعدد الأسئلة لكل قاعدة بأرقام صحيحة موجبة.';
  const { rule_count, question_count, questions_per_rule } = parsed.data;
  const expected = rule_count * questions_per_rule;
  if (question_count !== expected) {
    return `الأرقام غير متطابقة: ${arabic(rule_count)} قواعد × ${arabic(questions_per_rule)} أسئلة لكل قاعدة = ${arabic(expected)} سؤالاً، بينما إجمالي الأسئلة ${arabic(question_count)}. صحّح القيم بنفسك قبل المتابعة.`;
  }
  return null;
}

export function countsError(counts: Record<string, number>, distribution: ExamDistribution): string | null {
  const invalid = distributionError(distribution);
  if (invalid) return invalid;
  const selected = Object.entries(counts).filter(([, count]) => count > 0);
  if (selected.length !== distribution.rule_count) {
    return `حدد ${arabic(distribution.rule_count)} قواعد بالضبط؛ لديك الآن ${arabic(selected.length)} قواعد محددة.`;
  }
  if (selected.some(([, count]) => count !== distribution.questions_per_rule)) {
    return `اجعل عدد الأسئلة في كل قاعدة محددة ${arabic(distribution.questions_per_rule)} بالضبط، دون توزيع تلقائي أو ناقص.`;
  }
  const total = selected.reduce((sum, [, count]) => sum + count, 0);
  if (total !== distribution.question_count) {
    return `مجموع الأسئلة المحددة ${arabic(total)} لا يساوي إجمالي الأسئلة ${arabic(distribution.question_count)}.`;
  }
  return null;
}

export function equalCounts(ruleIds: string[], questionsPerRule: number): Record<string, number> {
  return Object.fromEntries(ruleIds.map(id => [id, questionsPerRule]));
}

export function isConfiguredDistribution(value: PartialExamDistribution): boolean {
  return distributionError(value) === null;
}
