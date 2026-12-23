import { describe, expect, it } from 'vitest';
import { decimalFraction, mathToTex, preferFractionAnswers, presentQuestion, splitMathContent } from '@/lib/math-format';

describe('العرض الرياضي', () => {
  it('لا يبتر متغيرات الكسر ولا آخر حروف الكلمات المجاورة', () => {
    expect(splitMathContent('إذا كان س/ص = ٧/٩')).toEqual([
      { kind: 'text', value: 'إذا كان ' }, { kind: 'math', value: 'س/ص = 7/9' },
    ]);
    expect(mathToTex('س/ص = ٧/٩')).toBe('\\frac{\\text{س}}{\\text{ص}} = \\frac{7}{9}');
    expect(splitMathContent('المجموع=5 ثم الناتج/2')).toEqual([
      { kind: 'text', value: 'المجموع=' }, { kind: 'math', value: '5' }, { kind: 'text', value: ' ثم الناتج/' }, { kind: 'math', value: '2' },
    ]);
  });
  it('لا يحذف متغيرات المعطى عند استخراج قيم المقارنة', () => {
    const result = presentQuestion({ text: 'إذا كان س/ص = ٧/٩، وس وص عددين صحيحين موجبين، فقارن بين القيمة الأولى س والقيمة الثانية ص.', expression: 'compare(7,9)' });
    expect(result.expressions.map(part => part.value)).toEqual(['س/ص = ٧/٩', 'س', 'ص']);
    expect(result.prompt).toContain('وس وص عددين صحيحين موجبين');
    const reciprocal = presentQuestion({ text: 'إذا كان 1/س = 1/6 + 1/7، فقارن بين القيمة الأولى س والقيمة الثانية 13/42.', expression: 'compare(42/13,13/42)' });
    expect(reciprocal.expressions[0]?.value).toBe('1/س = 1/6 + 1/7');
    expect(reciprocal.expressions.map(part => part.value)).toEqual(['1/س = 1/6 + 1/7', 'س', '13/42']);
  });
  it('لا يعرض التعبير البرمجي بدلاً من السؤال الأصلي', () => {
    for (const question of [
      { text: 'ما مجموع أول 44 عدداً زوجياً؟', expression: '5*44' },
      { text: 'ما أكبر عدد من 12 خانة يقل بمقدار اثنين؟', expression: '10^12-2' },
    ]) expect(presentQuestion(question)).toEqual({ prompt: question.text, expressions: [] });
  });
  it('يفصل الكلمات العربية حتى داخل كتل الرياضيات المحددة', () => {
    const parts = splitMathContent('$(2/3) = الناتج النهائي$');
    expect(parts.filter(part => part.kind === 'text').map(part => part.value).join('')).toContain('الناتج النهائي');
    expect(parts.filter(part => part.kind === 'math').every(part => !/[\u0621-\u064A]{2,}/.test(part.value))).toBe(true);
  });
  it('يحافظ على الوصف العربي تحت الجذر دون معادلة مبتورة', () => {
    expect(splitMathContent('أوجد √(العدد 5 مكرراً 44 مرة في الجمع).')).toEqual([
      { kind: 'text', value: 'أوجد ' }, { kind: 'root', value: 'العدد 5 مكرراً 44 مرة في الجمع' }, { kind: 'text', value: '.' },
    ]);
  });
  it('ينظف ضوضاء الفاصلة العائمة للأعداد الكبيرة فقط', () => {
    expect(mathToTex('999999999997.9999')).toBe('999999999998');
    expect(mathToTex('123456789.12345679')).toBe('123456789.123457');
    expect(mathToTex('1.9999')).toBe('1.9999');
    expect(mathToTex('0.00000001')).toBe('0.00000001');
  });
  it('يدمج الإشارات المتكررة مع الحفاظ على معنى الأسس', () => {
    expect(mathToTex('5−−2')).toBe('5 + 2');
    expect(mathToTex('5 + - 2')).toBe('5 - 2');
    expect(mathToTex('--2')).toBe('+2');
    expect(mathToTex('2^-2')).toBe('{2}^{-2}');
  });
  it('يعرض خمسة فوق أربعة ولا يغير قيمة الإجابة المخزنة', () => {
    expect(decimalFraction('1.25')).toEqual({ numerator: 5, denominator: 4 });
    expect(mathToTex('1.25', true)).toBe('\\frac{5}{4}');
    expect(mathToTex('2.45454545', true)).toBe('\\frac{27}{11}');
    expect(mathToTex('-0.83333333', true)).toBe('-\\frac{5}{6}');
  });
  it('يحافظ على الأعداد العشرية في أسئلة التحويل والأعداد العشرية', () => {
    expect(preferFractionAnswers({ text: 'حوّل الكسر 5/4 إلى عدد عشري', expression: '5/4' })).toBe(false);
    expect(preferFractionAnswers({ text: 'أوجد قيمة 5/4', expression: '5/4' })).toBe(true);
    expect(mathToTex('1.25')).toBe('1.25');
  });
  it('يعرض الجذور والقيمة المطلقة والمتباينات والمتغيرات والصيغة العلمية', () => {
    expect(mathToTex('٣^٢ + ٥/٤')).toBe('{3}^{2} + \\frac{5}{4}');
    expect(mathToTex('x^2 + y^2')).toBe('{x}^{2} + {y}^{2}');
    expect(mathToTex('|-5| ≤ √(25)')).toBe('\\left|-5\\right| \\leq \\sqrt{\\left(25\\right)}');
    expect(mathToTex('1e-8')).toContain('\\times {10}^{');
    expect(mathToTex('\\(\\frac{5}{4}\\)')).toBe('\\frac{5}{4}');
  });
  it('لا يفقد الأقواس المربعة في خطوات الحل', () => {
    const input = '[11 × (2 + 3)] ÷ [11 × 3] = 5/3';
    expect(splitMathContent(input)).toEqual([{ kind: 'math', value: input }]);
    expect(mathToTex(input)).toContain('\\left[');
    expect(mathToTex(input)).toContain('\\frac{5}{3}');
    expect(mathToTex('+ 1) ÷ 2')).not.toContain('\\text');
  });
  it('يعرض الجذر المطلوب لا التعبير الحسابي البديل', () => {
    expect(presentQuestion({ text: 'أوجد ∛(8^24).', expression: '8^8' })).toEqual({ prompt: 'أوجد', expressions: [{ value: '∛(8^24)' }] });
  });
  it('يعزل الصيغة عن الكلمات بعد علامة المساواة', () => {
    expect(splitMathContent('2س=المجموع')).toEqual([{ kind: 'math', value: '2س=' }, { kind: 'text', value: 'المجموع' }]);
    expect(splitMathContent('x^2 + y^2')).toEqual([{ kind: 'math', value: 'x^2 + y^2' }]);
  });
  it('يعرض الكسر ببسط فوق مقام', () => {
    expect(mathToTex('2/3 + 4/(5+1)')).toContain('\\frac{2}{3}');
    expect(mathToTex('(2/3)/(4/5)')).toContain('\\frac{\\left(\\frac{2}{3}\\right)}{\\left(\\frac{4}{5}\\right)}');
  });
  it('يعرض الجذور والأسس والمتغيرات العربية', () => {
    expect(mathToTex('√(25)+∛(27)')).toContain('\\sqrt');
    expect(mathToTex('√(25)+∛(27)')).toContain('\\sqrt[3]');
    expect(mathToTex('س²+2^3')).toContain('\\text{س}');
    expect(mathToTex('س²+2^3')).toContain('^{2}');
  });
  it('يفصل نص السؤال عن الكسر', () => {
    const part = presentQuestion({ text: 'أوجد قيمة 2/3 + 4/3.', expression: '2/3+4/3' });
    expect(part.prompt).toBe('أوجد قيمة');
    expect(part.expressions[0]?.value).toBe('2/3 + 4/3');
  });
  it('يفصل قيمتي المقارنة', () => {
    const part = presentQuestion({ text: 'قارن بين القيمة الأولى 2/3 والقيمة الثانية 3/4.', expression: 'compare(2/3,3/4)' });
    expect(part.expressions.map(item => item.value)).toEqual(['2/3', '3/4']);
  });
  it('يفصل معادلة المجهول', () => {
    const part = presentQuestion({ text: 'إذا كان س/2 = 3/4، فأوجد س.', expression: '2*3/4' });
    expect(part.expressions[0]?.value).toBe('س/2 = 3/4');
    expect(part.prompt).toContain('فأوجد س');
  });
  it('يعرض المعطى والمطلوب الكسري في السؤال الشرطي', () => {
    const part = presentQuestion({ text: 'إذا كان س+2/س=10، أوجد س²+4/س².', expression: '10^2-4' });
    expect(part.expressions.map(item => item.value)).toEqual(['س+2/س=10', 'س²+4/س²']);
    expect(part.prompt).not.toContain('س²');
    expect(mathToTex(part.expressions[1]?.value ?? '')).toContain('\\frac{4}{');
  });
  it('يستخرج الكسور والأسس من الحل العربي المختلط', () => {
    const parts = splitMathContent('مجموع الفرديات = 9^2 = 81. ثم 2/7 + 4/7 = 6/7.');
    const math = parts.filter(part => part.kind === 'math').map(part => part.value);
    expect(math).toContain('9^2 = 81');
    expect(math).toContain('2/7 + 4/7 = 6/7');
    expect(mathToTex(math[1] ?? '')).toContain('\\frac{2}{7}');
  });
  it('يحافظ على النص العربي ولا يرسله إلى محلل الرياضيات', () => {
    const parts = splitMathContent('الأعداد الصحيحة من 1 إلى 10 موجبة.');
    expect(parts.filter(part => part.kind === 'text').map(part => part.value).join('')).toContain('الأعداد الصحيحة من ');
    expect(parts.filter(part => part.kind === 'text').map(part => part.value).join('')).toContain(' إلى ');
  });
});
