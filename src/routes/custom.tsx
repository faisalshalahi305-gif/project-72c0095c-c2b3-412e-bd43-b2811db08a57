import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ListFilter, RotateCcw, Settings2 } from 'lucide-react';
import { toast } from 'sonner';
import { Shell, useDashboard, useAction, Loading, ErrorNotice, MathText } from '@/components/training/shared';
import { startAttempt } from '@/lib/training.functions';
import { arabic, metadata, lessons } from '@/lib/model';
import { canGenerate, filterRules, selectByRange } from '@/lib/rule-selection';
import { countsError, distributionError } from '@/lib/exam-distribution';

export const Route = createFileRoute('/custom')({
  head: () => metadata('اختبار على قواعد محددة', 'اختر القواعد وحدد عددها وإجمالي الأسئلة وعدد الأسئلة لكل قاعدة بنفسك.'),
  component: Custom,
});

function Custom() {
  const dashboard = useDashboard();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [lesson, setLesson] = useState(0);
  const [query, setQuery] = useState('');
  const [first, setFirst] = useState(1);
  const [last, setLast] = useState(187);
  const [ruleCount, setRuleCount] = useState('');
  const [questionCount, setQuestionCount] = useState('');
  const [perRule, setPerRule] = useState('');
  const [formError, setFormError] = useState<string>();
  const navigate = useNavigate();
  const action = useAction(useServerFn(startAttempt), result => void navigate({ to: '/review/$id', params: { id: result.id } }));
  const allRules = dashboard.data?.rules ?? [];
  const visibleRules = filterRules(allRules, lesson, query);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const distribution = {
    rule_count: Number(ruleCount),
    question_count: Number(questionCount),
    questions_per_rule: Number(perRule),
  };

  function mergeSelection(selection: Record<string, number>) {
    setCounts(current => ({ ...current, ...selection }));
    setFormError(undefined);
  }

  function validatePerRule() {
    const invalid = distributionError({ ...distribution, rule_count: 1, question_count: distribution.questions_per_rule });
    if (invalid) { toast.error('أدخل عدد الأسئلة لكل قاعدة أولاً.'); return false; }
    return true;
  }

  function chooseRange() {
    if (!validatePerRule()) return;
    try {
      const selection = selectByRange(allRules, first, last, distribution.questions_per_rule);
      mergeSelection(selection);
      toast.success(`تم تحديد ${arabic(Object.keys(selection).length)} قواعد.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'تعذر تحديد النطاق.');
    }
  }

  function chooseVisible() {
    if (!validatePerRule()) return;
    const selected = visibleRules.filter(canGenerate);
    if (!selected.length) { toast.error('لا توجد قواعد جاهزة للتوليد في هذا الموضوع.'); return; }
    mergeSelection(Object.fromEntries(selected.map(rule => [rule.id, distribution.questions_per_rule])));
    toast.success(`تم تحديد ${arabic(selected.length)} قواعد.`);
  }

  function createAttempt() {
    const invalid = countsError(counts, distribution);
    setFormError(invalid ?? undefined);
    if (invalid) { toast.error(invalid); return; }
    action.mutate({ counts, distribution });
  }

  return <Shell title="اختبار على قواعد محددة" description="اختر قواعدك وحدد بنفسك عدد القواعد وإجمالي الأسئلة وتكرار السؤال من كل قاعدة.">
    <ErrorNotice error={dashboard.error} />
    <section className="panel selection-panel">
      <div className="panel-title"><Settings2 /><h2>توزيع أسئلة الاختبار</h2></div>
      <div className="form-grid range-selector">
        <label>عدد القواعد<input aria-label="عدد قواعد الاختبار المخصص" type="number" min="1" max="187" value={ruleCount} onChange={event => { setRuleCount(event.target.value); setFormError(undefined); }} placeholder="مثال: ٥" required /></label>
        <label>إجمالي الأسئلة<input aria-label="إجمالي أسئلة الاختبار المخصص" type="number" min="1" max="200" value={questionCount} onChange={event => { setQuestionCount(event.target.value); setFormError(undefined); }} placeholder="مثال: ٥٠" required /></label>
        <label>عدد الأسئلة لكل قاعدة<input aria-label="عدد الأسئلة لكل قاعدة محددة" type="number" min="1" max="200" value={perRule} onChange={event => { setPerRule(event.target.value); setFormError(undefined); }} placeholder="مثال: ١٠" required /></label>
      </div>
      <p className="form-hint">لن يحسب الموقع أي قيمة نيابة عنك. يجب أن يساوي الإجمالي حاصل ضرب عدد القواعد في عدد الأسئلة لكل قاعدة.</p>
      {formError && <div className="error-notice" role="alert">{formError}</div>}
    </section>
    <section className="panel selection-panel">
      <div className="panel-title"><ListFilter /><h2>اختيار سريع للقواعد</h2></div>
      <div className="form-grid">
        <label>من القاعدة رقم<input aria-label="بداية نطاق القواعد" type="number" min="1" max="187" value={first} onChange={event => setFirst(Number(event.target.value))} /></label>
        <label>إلى القاعدة رقم<input aria-label="نهاية نطاق القواعد" type="number" min={first} max="187" value={last} onChange={event => setLast(Number(event.target.value))} /></label>
      </div>
      <button className="secondary-button" onClick={chooseRange}>تحديد النطاق</button>
      <hr />
      <label>ابحث بالموضوع أو اسم القاعدة أو رقمها<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="مثال: قابلية القسمة، الكسور، ١٦٠" /></label>
      <div className="lesson-filters" aria-label="اختيار الدرس">
        <button className={!lesson ? 'active' : ''} onClick={() => setLesson(0)}>جميع الدروس</button>
        {lessons.map((name, index) => <button key={name} className={lesson === index + 1 ? 'active' : ''} onClick={() => setLesson(index + 1)}>{name}</button>)}
      </div>
      <div className="selection-actions">
        <button className="secondary-button" disabled={!visibleRules.length} onClick={chooseVisible}>تحديد القواعد الظاهرة</button>
        <button className="secondary-button" disabled={!total} onClick={() => setCounts({})}><RotateCcw size={15} />مسح الاختيار</button>
      </div>
    </section>
    <div className="panel">
      <div className="row-between"><h2>القواعد المتاحة <span className="count-badge">{arabic(visibleRules.length)} ظاهرة</span></h2><span className="tag">المجموع: {arabic(total)} سؤالاً</span></div>
      {dashboard.isPending ? <Loading /> : visibleRules.map(rule => <div className="custom-row" key={rule.id}>
        <input className="rule-checkbox" type="checkbox" aria-label={`تحديد القاعدة ${arabic(rule.number)}`} disabled={!canGenerate(rule)} checked={(counts[rule.id] ?? 0) > 0} onChange={event => setCounts({ ...counts, [rule.id]: event.target.checked ? distribution.questions_per_rule : 0 })} />
        <span className="rule-number">{arabic(rule.number)}</span>
        <div><strong><MathText>{rule.title}</MathText></strong><small>{lessons[rule.lesson - 1]} · {canGenerate(rule) ? 'جاهزة للتوليد' : 'غير جاهزة'}</small></div>
        <label>عدد الأسئلة<input aria-label={`عدد أسئلة القاعدة ${arabic(rule.number)}`} type="number" min="0" max="200" disabled={!canGenerate(rule)} value={counts[rule.id] ?? 0} onChange={event => setCounts({ ...counts, [rule.id]: Math.max(0, Number(event.target.value)) })} /></label>
      </div>)}
      <div className="sticky-action"><span>{arabic(total)} سؤالاً · بلا مؤقت</span><button className="primary-button" disabled={action.isPending} onClick={createAttempt}>{action.isPending ? 'جاري إعداد الأسئلة…' : 'إنشاء الاختبار'}</button></div>
    </div>
  </Shell>;
}
