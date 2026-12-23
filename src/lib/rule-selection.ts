import type { Rule } from './model';

export function canGenerate(rule: Rule) {
  return rule.approved && Boolean(rule.template || rule.kind !== 'unsupported');
}

export function filterRules(rules: Rule[], lesson: number, query: string) {
  const term = query.trim().toLocaleLowerCase('ar').replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
  const numeric = /^\d+$/.test(term);
  return rules.filter(rule => {
    const inLesson = !lesson || rule.lesson === lesson;
    const haystack = `${rule.title} ${rule.content}`.toLocaleLowerCase('ar');
    return inLesson && (!term || (numeric ? rule.number === Number(term) : haystack.includes(term)));
  });
}

export function selectByRange(rules: Rule[], first: number, last: number, perRule: number) {
  if (!Number.isInteger(first) || !Number.isInteger(last) || first < 1 || last < first || perRule < 1) {
    throw new Error('اكتب نطاقاً صحيحاً وعدد أسئلة لا يقل عن واحد.');
  }
  const selected = rules.filter(rule => rule.number >= first && rule.number <= last && canGenerate(rule));
  if (!selected.length) throw new Error('لا توجد قواعد جاهزة للتوليد في هذا النطاق.');
  return Object.fromEntries(selected.map(rule => [rule.id, perRule]));
}
