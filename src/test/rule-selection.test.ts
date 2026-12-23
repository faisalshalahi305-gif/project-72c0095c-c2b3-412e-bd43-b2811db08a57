import { describe, expect, it } from 'vitest';
import { filterRules, selectByRange } from '@/lib/rule-selection';
import type { Rule } from '@/lib/model';

const rules: Rule[] = [
  { id: '00000000-0000-4000-8000-000000000001', number: 160, lesson: 6, title: 'الجذور', page: 45, content: 'الجذر التربيعي للعدد 169', example: '√4', solution: '2', kind: 'root', approved: true },
  { id: '00000000-0000-4000-8000-000000000002', number: 161, lesson: 7, title: 'الفرق بين مربعين', page: 47, content: 'المربعات', example: '4−1', solution: '3', kind: 'difference_squares', approved: true },
  { id: '00000000-0000-4000-8000-000000000003', number: 169, lesson: 7, title: 'المضاعف المشترك', page: 49, content: 'المضاعفات', example: '2،3', solution: '6', kind: 'lcm', approved: true },
];

describe('اختيار القواعد', () => {
  it('يحدد كل قاعدة داخل النطاق بما فيه الطرفان', () => {
    const selected = selectByRange(rules, 160, 169, 1);
    expect(Object.values(selected)).toEqual([1, 1, 1]);
  });
  it('يحدد بالموضوع أو الدرس أو الرقم', () => {
    expect(filterRules(rules, 0, 'الجذور').map(rule => rule.number)).toEqual([160]);
    expect(filterRules(rules, 7, '').map(rule => rule.number)).toEqual([161, 169]);
    expect(filterRules(rules, 0, '169').map(rule => rule.number)).toEqual([169]);
    expect(filterRules(rules, 0, '١٦٩').map(rule => rule.number)).toEqual([169]);
  });
  it('يرفض النطاق المعكوس', () => {
    expect(() => selectByRange(rules, 169, 160, 1)).toThrow();
  });
});
