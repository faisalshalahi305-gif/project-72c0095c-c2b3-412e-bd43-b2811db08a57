import { Fragment, useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { hasArabicProse, mathToTex, preferFractionAnswers, presentQuestion, splitMathContent } from '@/lib/math-format';
import type { Question } from '@/lib/model';

export function MathValue({ value, display = false, preferFractions = false }: { value: string; display?: boolean; preferFractions?: boolean }) {
  const prose = hasArabicProse(value);
  const html = useMemo(() => prose ? '' : katex.renderToString(`\\displaystyle ${mathToTex(value, preferFractions)}`, {
    displayMode: display,
    throwOnError: false,
    strict: false,
    output: 'htmlAndMathml',
  }), [value, display, preferFractions, prose]);
  if (prose) return <MathText displayMath={display} preferFractions={preferFractions}>{value}</MathText>;
  return <span dir="ltr" className={display ? 'math-display' : 'math-inline'} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function MathText({ children, displayMath = false, preferFractions = false }: { children: string; displayMath?: boolean; preferFractions?: boolean }) {
  const parts = useMemo(() => splitMathContent(children), [children]);
  return <span className="math-text" dir="rtl">{parts.map((part, index) => part.kind === 'math'
    ? <MathValue key={`${part.value}-${index}`} value={part.value} display={displayMath} preferFractions={preferFractions} />
    : part.kind === 'root' ? <span className="prose-radical" dir="ltr" key={`${part.value}-${index}`} aria-label={part.rootIndex ? 'الجذر التكعيبي' : 'الجذر التربيعي'}>
      {part.rootIndex && <sup>{part.rootIndex}</sup>}<span className="radical-sign" aria-hidden="true">√</span><span className="prose-radicand" dir="rtl"><MathText preferFractions={preferFractions}>{part.value}</MathText></span>
    </span>
    : <Fragment key={`${part.value}-${index}`}>{part.value}</Fragment>)}</span>;
}

export function AnswerMath({ value, question }: { value: string; question?: Pick<Question, 'text' | 'expression' | 'ruleTitle'> }) {
  return <span className="answer-math"><MathText preferFractions={question ? preferFractionAnswers(question) : false}>{value}</MathText></span>;
}

export function QuestionContent({ question, heading = 'h1' }: { question: Pick<Question, 'text' | 'expression'>; heading?: 'h1' | 'h3' }) {
  const presentation = presentQuestion(question);
  const Heading = heading;
  return <div className="question-content">
    <Heading className="question-prompt" dir="rtl"><MathText>{presentation.prompt}</MathText></Heading>
    {presentation.expressions.length > 0 && <div className="equation-box" aria-label="المعادلة">
      {presentation.expressions.map((expression, index) => <div className="equation-item" key={`${expression.value}-${index}`}>
        {expression.label && <span className="equation-label">{expression.label}</span>}
        <MathValue value={expression.value} display />
      </div>)}
    </div>}
  </div>;
}
