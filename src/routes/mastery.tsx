import { createFileRoute } from '@tanstack/react-router';
import { masterySearchSchema } from '@/lib/rule-search';
import { Shell, Loading, ErrorNotice, useDashboard, MathText } from '@/components/training/shared';
import { InsightSummary, PracticeButton, useInsights } from '@/components/training/TrainingInsights';
import { arabic, metadata } from '@/lib/model';
import { accuracy, masteryLabels, masteryLevel, weaknessRules } from '@/lib/insights-model';
import { filterRules, canGenerate } from '@/lib/rule-selection';

export const Route = createFileRoute('/mastery')({
  validateSearch: masterySearchSchema,
  head: () => metadata('مصفوفة إتقان القواعد', 'مستوى كل قاعدة من نتائجك المكتملة، ونقاط الضعف والتدريب العلاجي.'),
  component: Mastery,
});
function Mastery() {
  const dashboard = useDashboard(), insights = useInsights();
  const { q = '', level = 'all' } = Route.useSearch();
  const navigate = Route.useNavigate();
  const stats = new Map(insights.data?.rules.map(s => [s.ruleId, s]));
  const weak = new Set(weaknessRules(insights.data?.rules ?? []).map(s => s.ruleId));
  const levels = [{ id: 'all', label: 'جميع القواعد' }, { id: 'review', label: 'نقاط المراجعة' }, ...Object.entries(masteryLabels).map(([id, label]) => ({ id, label }))];
  const current = levels.some(l => l.id === level) ? level : 'all';
  const rules = filterRules(dashboard.data?.rules ?? [], 0, q).filter(r => current === 'all' || (current === 'review' ? weak.has(r.id) : masteryLevel(stats.get(r.id)) === current));
  return <Shell title="مصفوفة إتقان القواعد" description="اعرف ما أتقنته، وراجع ما يحتاج إلى تدريب، دون تخمين مستواك.">
    <ErrorNotice error={dashboard.error ?? insights.error} />
    {dashboard.isPending || insights.isPending ? <Loading /> : <>
      {insights.data && <InsightSummary data={insights.data} />}
      <section className="panel">
        <h2>مستوى كل قاعدة</h2>
        <p className="form-hint">أخضر: ٨٠٪ فأكثر · برتقالي: ٥٠–٧٩٪ · أحمر: أقل من ٥٠٪ · رمادي: لم تختبرها. الأسئلة المتروكة في اختبار مكتمل تُحسب خاطئة، ولا تدخل المحاولات غير المكتملة.</p>
        <label>ابحث في مصفوفة الإتقان<input type="search" value={q} onChange={e => void navigate({ search: prev => ({ ...prev, q: e.target.value || undefined }), replace: true })} placeholder="رقم القاعدة أو اسمها أو المفهوم" /></label>
        <nav className="filter-tabs" aria-label="تصفية مستوى الإتقان">{levels.map(l => <button key={l.id} aria-pressed={current === l.id} onClick={() => void navigate({ search: prev => ({ ...prev, level: l.id }), replace: true })}>{l.label}</button>)}</nav>
        <p className="form-hint">{arabic(rules.length)} قاعدة ظاهرة</p>
        <div className="mastery-grid">{rules.map(rule => {
          const stat = stats.get(rule.id), state = masteryLevel(stat), pct = accuracy(stat ?? { total: 0, correct: 0 });
          return <article className={`mastery-card mastery-${state}`} key={rule.id} aria-label={`إتقان القاعدة ${arabic(rule.number)}`}>
            <div className="row-between"><span className="rule-number">{arabic(rule.number)}</span><span className={`mastery-badge mastery-${state}`}>{masteryLabels[state]}</span></div>
            <h3><MathText>{rule.title}</MathText></h3>
            <strong className="mastery-percent">{pct === null ? '—' : `${arabic(pct)}٪`}</strong>
            <p>{arabic(stat?.correct ?? 0)} صحيحة من {arabic(stat?.total ?? 0)} · {arabic(stat?.wrong ?? 0)} أخطاء</p>
            {stat && stat.total > 0 && stat.total < 5 && <small>مؤشر أولي: أقل من ٥ أسئلة</small>}
            {stat && stat.latestWrong > 0 && <small className="recent-error">{arabic(stat.latestWrong)} أخطاء في أحدث محاولة</small>}
            <PracticeButton count={5} ruleId={rule.id} disabled={!canGenerate(rule)} />
          </article>;
        })}</div>
        {!rules.length && <p className="note">لا توجد قواعد تطابق البحث أو التصفية.</p>}
      </section>
    </>}
  </Shell>;
}
