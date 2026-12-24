import type { Question, Rule } from './model';

// The platform splits some printed rules into several training concepts.
// Keep their platform numbers and source-page references separate.
export function selectedReviewRules(questions: Question[], rules: Rule[]) {
  const ids = new Set(questions.map(question => question.ruleId));
  const selected = rules.filter(rule => ids.has(rule.id)).sort((a, b) => a.number - b.number);
  if (selected.length !== ids.size) throw new Error('تعذر العثور على إحدى قواعد الاختبار. أعد فتح المراجعة.');
  return selected;
}

export function reviewPages(rules: Rule[]) {
  const pages = new Map<number, Rule[]>();
  for (const rule of [...rules].sort((a, b) => a.number - b.number)) {
    const current = pages.get(rule.page) ?? [];
    current.push(rule);
    pages.set(rule.page, current);
  }
  return [...pages].map(([page, rules]) => ({ page, rules }));
}