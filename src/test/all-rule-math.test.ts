import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateQuestion } from '@/lib/generator';
import { mathToTex, splitMathContent } from '@/lib/math-format';
import { ruleSchema, type Rule } from '@/lib/model';

const rules = JSON.parse(readFileSync(resolve(process.cwd(), '.lovable/imports/chapter-one/validated-rules.json'), 'utf8')) as unknown[];
const parsedRules = rules.map(rule => ruleSchema.parse(rule));

function expectRenderableMath(text: string) {
  for (const part of splitMathContent(text)) {
    if (part.kind !== 'math') continue;
    const tex = mathToTex(part.value);
    expect(tex).not.toBe(`\\text{${part.value}}`);
    if (part.value.includes('/')) expect(tex).toContain('\\frac');
    if (/\^|²|³|¹|⁴/.test(part.value)) expect(tex).toContain('^{');
  }
}

describe('التنسيق الرياضي لجميع القواعد', () => {
  it('يتحقق من القواعد الـ187 وأمثلتها وحلولها', () => {
    expect(parsedRules).toHaveLength(187);
    for (const rule of parsedRules) {
      expectRenderableMath(rule.content);
      expectRenderableMath(rule.example);
      expectRenderableMath(rule.solution);
    }
  });

  it('يتحقق من سؤال وحل مولّدين لكل قاعدة', () => {
    for (const rule of parsedRules as Rule[]) {
      const question = generateQuestion(rule);
      expectRenderableMath(question.text);
      expectRenderableMath(question.expression);
      question.options.forEach(expectRenderableMath);
      expectRenderableMath(question.solution);
    }
  });
});
