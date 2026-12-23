import { describe, expect, it } from 'vitest';
import { countsError, distributionError, equalCounts } from '@/lib/exam-distribution';

describe('توزيع أسئلة الاختبار', () => {
  it('يقبل مثال خمس قواعد وخمسين سؤالاً وعشرة لكل قاعدة', () => {
    const distribution = { rule_count: 5, question_count: 50, questions_per_rule: 10 };
    const counts = equalCounts(['1', '2', '3', '4', '5'], 10);
    expect(distributionError(distribution)).toBeNull();
    expect(countsError(counts, distribution)).toBeNull();
  });

  it('يرفض إجمالاً لا يطابق عدد القواعد وأسئلة كل قاعدة', () => {
    expect(distributionError({ rule_count: 5, question_count: 49, questions_per_rule: 10 })).toContain('غير متطابقة');
  });

  it('يرفض القيم الناقصة بدلاً من حسابها تلقائياً', () => {
    expect(distributionError({ rule_count: 5, question_count: 50 })).toContain('أكمل');
  });

  it('يرفض عدد قواعد محدداً يخالف إعداد المستخدم', () => {
    const distribution = { rule_count: 5, question_count: 50, questions_per_rule: 10 };
    expect(countsError(equalCounts(['1', '2', '3', '4'], 10), distribution)).toContain('حدد ٥');
  });

  it('يرفض اختلاف تكرار الأسئلة بين القواعد', () => {
    const distribution = { rule_count: 2, question_count: 20, questions_per_rule: 10 };
    expect(countsError({ first: 10, second: 9 }, distribution)).toContain('كل قاعدة');
  });
});
