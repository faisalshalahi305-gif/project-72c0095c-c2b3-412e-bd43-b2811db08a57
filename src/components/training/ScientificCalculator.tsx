import { useRef, useState } from 'react';
import { Calculator, ChevronDown, ChevronUp } from 'lucide-react';
import { scientificCalculate, calculatorResult } from './calculator-model';
import type { AngleMode } from './calculator-model';

const scientificKeys = [
  ['a/b', '/', 'كسر'], ['√', 'sqrt(', 'الجذر التربيعي'], ['ⁿ√', 'nthRoot(', 'الجذر النوني'], ['x²', '^2', 'تربيع'], ['xʸ', '^', 'أس'],
  ['sin', 'sin(', 'sin'], ['cos', 'cos(', 'cos'], ['tan', 'tan(', 'tan'], ['log', 'log10(', 'log'], ['ln', 'log(', 'ln'],
  ['(', '(', 'فتح قوس'], [')', ')', 'إغلاق قوس'], ['π', 'pi', 'باي'], ['e', 'e', 'الثابت e'], ['%', '%', 'نسبة مئوية'],
  ['sin⁻¹', 'asin(', 'جيب عكسي'], ['cos⁻¹', 'acos(', 'جيب تمام عكسي'], ['tan⁻¹', 'atan(', 'ظل عكسي'], ['|x|', 'abs(', 'قيمة مطلقة'], ['Ans', 'Ans', 'آخر نتيجة'],
] as const;

export function ScientificCalculator() {
  const [open, setOpen] = useState(false);
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [ans, setAns] = useState(0);
  const [angle, setAngle] = useState<AngleMode>('DEG');
  const [asFraction, setAsFraction] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  function insert(value: string) {
    const start = input.current?.selectionStart ?? expression.length;
    const end = input.current?.selectionEnd ?? start;
    setExpression(expression.slice(0, start) + value + expression.slice(end));
    setError(''); setResult(null);
    requestAnimationFrame(() => { input.current?.focus(); input.current?.setSelectionRange(start + value.length, start + value.length); });
  }
  function equals() {
    try { const value = scientificCalculate(expression, angle, ans); setResult(value); setAns(value); setError(''); }
    catch (e) { setResult(null); setError(e instanceof Error ? e.message : 'راجع العملية'); }
  }
  return <section className="scientific-calculator" aria-label="الحاسبة العلمية">
    <button type="button" className="calculator-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
      <span><Calculator size={20}/>الحاسبة العلمية</span><span>{open ? 'إغلاق' : 'فتح'}{open ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}</span>
    </button>
    {open && <div className="calculator-body">
      <div className="calculator-mode"><span>SCIENTIFIC</span><button type="button" aria-label="وحدة الزوايا" onClick={() => setAngle(angle === 'DEG' ? 'RAD' : 'DEG')}>{angle}</button></div>
      <div className="calculator-screen" dir="ltr">
        <input ref={input} aria-label="عملية الحاسبة" value={expression} readOnly inputMode="none" autoComplete="off" spellCheck={false} placeholder="0"/>
        <output aria-label="نتيجة الحاسبة" aria-live="polite">{error || (result === null ? '0' : calculatorResult(result, asFraction))}</output>
      </div>
      <div className="calculator-scientific-keys" dir="ltr">{scientificKeys.map(([label, value, name]) => <button type="button" key={name} aria-label={name} onClick={() => insert(value)}>{label}</button>)}</div>
      <div className="calculator-number-keys" dir="ltr">
        {['7','8','9','DEL','AC','4','5','6','×','÷','1','2','3','+','−','0','.','±','S⇔D','='].map(key => <button type="button" key={key} aria-label={key === '=' ? 'يساوي' : key} className={key === '=' ? 'calculator-equals' : key === 'AC' || key === 'DEL' ? 'calculator-clear' : ''} onClick={() => {
          if (key === '=') equals();
          else if (key === 'AC') { setExpression(''); setResult(null); setError(''); }
          else if (key === 'DEL') { const end = input.current?.selectionEnd ?? expression.length; const start = input.current?.selectionStart ?? end; setExpression(expression.slice(0, start === end ? Math.max(0, start - 1) : start) + expression.slice(end)); setResult(null); setError(''); }
          else if (key === 'S⇔D') setAsFraction(!asFraction);
          else if (key === '±') { setExpression(expression ? `-(${expression})` : '-'); setResult(null); setError(''); }
          else insert(key);
        }}>{key}</button>)}
      </div>
      <p className="calculator-help">a/b للكسور · S⇔D للكسر والعشري · للجذر النوني اكتب nthRoot(27,3) · أغلق الأقواس ثم اضغط =</p>
    </div>}
  </section>;
}