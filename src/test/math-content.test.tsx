import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AnswerMath, MathText, MathValue, QuestionContent } from '@/components/training/MathContent';

describe('عرض النص الرياضي المختلط', () => {
  it('يبقي الكلمات العربية متصلة وخارج KaTeX في المعادلة والجذر', () => {
    const { container } = render(<MathValue value="√(العدد 5 مكرراً 44 مرة في الجمع)" display />);
    expect(container.querySelector('.prose-radicand')?.textContent).toContain('العدد');
    expect(container.textContent).toContain('مكرراً');
    for (const node of container.querySelectorAll('.katex')) expect(node.textContent).not.toMatch(/العدد|مكرراً|الجمع/);
    expect(container.querySelector('.katex-error')).toBeNull();
  });
  it('يعرض السؤال اللفظي دون صندوق التعبير البرمجي', () => {
    const { container } = render(<QuestionContent question={{ text: 'ما مجموع أول 44 عدداً زوجياً؟', expression: '5*44' }} />);
    expect(container.textContent).toContain('عدداً زوجياً');
    expect(container.querySelector('.equation-box')).toBeNull();
  });
  it('يعرض الخيار خمسة على أربعة مثل المعادلة العلمية', () => {
    const { container } = render(<AnswerMath value="1.25" question={{ text: 'أوجد قيمة 5/4', expression: '5/4', ruleTitle: 'الكسور' }} />);
    const fraction = container.querySelector('mfrac');
    expect(fraction?.children[0]?.textContent).toBe('5');
    expect(fraction?.children[1]?.textContent).toBe('4');
  });
  it('يعرض الجذور والأسس والمتباينات في الخيارات دون نص خام', () => {
    const { container } = render(<AnswerMath value="√(25) + 2^3 ≤ 5/4" />);
    expect(container.querySelector('msqrt')).not.toBeNull();
    expect(container.querySelector('msup')).not.toBeNull();
    expect(container.querySelector('mfrac')).not.toBeNull();
    expect(container.querySelector('.katex-error')).toBeNull();
  });
  it('يفصل معادلات الحل ويعرض الناتج الكسري بالتنسيق نفسه', () => {
    const { container } = render(<MathText displayMath preferFractions>نجمع البسطين: 2/4 + 3/4 = 5/4. الناتج النهائي: 1.25.</MathText>);
    expect(container.querySelectorAll('.math-display')).toHaveLength(2);
    expect(container.querySelectorAll('mfrac')).toHaveLength(4);
  });
  it('يرسم الكسر والأس بعناصرهما العلمية داخل الحل', () => {
    const { container } = render(<MathText>الناتج 2/7 + 4/7 = 6/7، والأس 3^2 = 9.</MathText>);
    expect(container.querySelector('mfrac')).not.toBeNull();
    expect(container.querySelector('msup')).not.toBeNull();
    expect(container.textContent).toContain('الناتج');
  });
});
