import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { BookOpen, Play, Settings2, ShieldCheck } from 'lucide-react';
import { Shell, useDashboard, useAction, Loading, ErrorNotice, MathText } from '@/components/training/shared';
import { saveSettings, startAttempt } from '@/lib/training.functions';
import { arabic, metadata } from '@/lib/model';
import { distributionError, isConfiguredDistribution } from '@/lib/exam-distribution';

export const Route = createFileRoute('/exam/$slot')({
  head: () => metadata('إعداد الاختبار', 'حدد القواعد وعددها وإجمالي الأسئلة وعدد الأسئلة لكل قاعدة بنفسك.'),
  component: Exam,
});

function Exam() {
  const { slot } = Route.useParams();
  const number = Number(slot);
  const dashboard = useDashboard();
  const setting = dashboard.data?.settings.find(item => item.slot === number);
  const [first, setFirst] = useState<string>();
  const [last, setLast] = useState<string>();
  const [ruleCount, setRuleCount] = useState<string>();
  const [count, setCount] = useState<string>();
  const [perRule, setPerRule] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const navigate = useNavigate();
  const save = useAction(useServerFn(saveSettings));
  const start = useAction(useServerFn(startAttempt), result => void navigate({ to: '/review/$id', params: { id: result.id } }));

  const firstN = Number(first ?? setting?.first_rule ?? 1);
  const lastN = Number(last ?? setting?.last_rule ?? 1);
  const distribution = {
    rule_count: Number(ruleCount ?? setting?.rule_count ?? 0),
    question_count: Number(count ?? setting?.question_count ?? 20),
    questions_per_rule: Number(perRule ?? setting?.questions_per_rule ?? 0),
  };
  const error = distributionError(distribution);
  const rules = dashboard.data?.rules.filter(rule => rule.number >= firstN && rule.number <= lastN) ?? [];
  const rangeError = rules.length !== distribution.rule_count
    ? `النطاق يضم ${arabic(rules.length)} قواعد، بينما عدد القواعد المدخل ${arabic(distribution.rule_count)}.`
    : undefined;
  const savedMatches = Boolean(setting
    && firstN === setting.first_rule
    && lastN === setting.last_rule
    && setting.rule_count !== null
    && setting.questions_per_rule !== null
    && distribution.rule_count === setting.rule_count
    && distribution.question_count === setting.question_count
    && distribution.questions_per_rule === setting.questions_per_rule
    && isConfiguredDistribution(setting));

  function validate() {
    const message = error ?? rangeError;
    setFormError(message);
    return !message;
  }

  return <Shell title={`الاختبار ${arabic(slot)}`} description="أنت تحدد عدد القواعد وإجمالي الأسئلة وعددها في كل قاعدة؛ لن يغيّر الموقع قيمك تلقائياً.">
    <ErrorNotice error={dashboard.error} />
    {dashboard.isPending ? <Loading /> : <div className="two-column">
      <section className="panel">
        <div className="panel-title"><Settings2 /><h2>إعدادات الاختبار</h2></div>
        <form onSubmit={event => {
          event.preventDefault();
          if (!validate()) return;
          save.mutate({ slot: number, first_rule: firstN, last_rule: lastN, ...distribution });
        }}>
          <div className="form-grid">
            <label>من القاعدة<input aria-label="بداية قواعد الاختبار" type="number" min="1" max={dashboard.data?.rules.length ?? 1} value={first ?? setting?.first_rule ?? 1} onChange={event => { setFirst(event.target.value); setFormError(undefined); }} required /></label>
            <label>إلى القاعدة<input aria-label="نهاية قواعد الاختبار" type="number" min={firstN} max={dashboard.data?.rules.length ?? 1} value={last ?? setting?.last_rule ?? 1} onChange={event => { setLast(event.target.value); setFormError(undefined); }} required /></label>
          </div>
          <label>عدد القواعد<input aria-label="عدد القواعد في الاختبار" type="number" min="1" max="187" value={ruleCount ?? setting?.rule_count ?? ''} onChange={event => { setRuleCount(event.target.value); setFormError(undefined); }} placeholder="مثال: ٥" required /></label>
          <label>إجمالي الأسئلة<input aria-label="إجمالي أسئلة الاختبار" type="number" min="1" max="200" value={count ?? setting?.question_count ?? 20} onChange={event => { setCount(event.target.value); setFormError(undefined); }} placeholder="مثال: ٥٠" required /></label>
          <label>عدد الأسئلة لكل قاعدة<input aria-label="عدد الأسئلة لكل قاعدة في الاختبار" type="number" min="1" max="200" value={perRule ?? setting?.questions_per_rule ?? ''} onChange={event => { setPerRule(event.target.value); setFormError(undefined); }} placeholder="مثال: ١٠" required /></label>
          <p className="form-hint">يجب أن يساوي إجمالي الأسئلة: عدد القواعد × عدد الأسئلة لكل قاعدة، وأن يطابق عدد القواعد حجم النطاق المختار.</p>
          {formError && <div className="error-notice" role="alert">{formError}</div>}
          <button className="primary-button" disabled={save.isPending}>{save.isPending ? 'جاري الحفظ…' : 'حفظ إعدادات الاختبار'}</button>
          {save.isSuccess && savedMatches && <p className="success-note">تم حفظ الإعدادات. ستبقى كما هي عند عودتك.</p>}
        </form>
        <hr />
        <button className="primary-button" disabled={start.isPending} onClick={() => {
          if (!validate()) return;
          if (!savedMatches) { setFormError('احفظ الإعدادات الحالية أولاً، ثم ابدأ الاختبار.'); return; }
          start.mutate({ slot: number });
        }}><Play size={17} />{start.isPending ? 'جاري إعداد الأسئلة…' : 'بدء اختبار جديد'}</button>
        <p className="form-hint">لن يبدأ الاختبار قبل حفظ إعدادات مكتملة ومتطابقة. لا يوجد مؤقت.</p>
      </section>
      <section className="panel">
        <div className="panel-title"><BookOpen /><h2>قواعد هذا الاختبار <span className="count-badge">{arabic(rules.length)}</span></h2></div>
        {rules.map(rule => <div className="rule-summary" key={rule.id}>
          <span className="rule-number">{arabic(rule.number)}</span>
          <div><strong><MathText>{rule.title}</MathText></strong><small>صفحة {arabic(rule.page)} · {rule.approved ? 'جاهزة للتدريب' : 'غير جاهزة'}</small></div>
          <ShieldCheck size={19} className={rule.approved ? 'approved-icon' : 'muted-icon'} />
        </div>)}
        <div className="note">يمكنك استعراض جميع القواعد من صفحة «القواعد»، ثم ضبط هذا النطاق بنفسك.</div>
      </section>
    </div>}
  </Shell>;
}
