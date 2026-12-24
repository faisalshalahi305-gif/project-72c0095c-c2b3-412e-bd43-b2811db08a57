import { Link, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Target } from 'lucide-react';
import { getInsights, startPractice } from '@/lib/insights.functions';
import { arabic } from '@/lib/model';
import { masteryLevel, weaknessRules, type Insights } from '@/lib/insights-model';
import { useAction, Loading, ErrorNotice } from './shared';

export function useInsights() {
  const fn = useServerFn(getInsights);
  return useQuery({ queryKey: ['training-insights'], queryFn: () => fn() });
}
export function PracticeButton({ count, ruleId, disabled = false }: { count: 5 | 10 | 20; ruleId?: string; disabled?: boolean }) {
  const navigate = useNavigate();
  const practice = useAction(useServerFn(startPractice), result => void navigate({ to: '/review/$id', params: { id: result.id } }));
  return <button className={ruleId ? 'secondary-button small' : 'primary-button'} disabled={disabled || practice.isPending} onClick={() => practice.mutate({ count, ...(ruleId ? { ruleId } : {}) })}>
    <Target size={16} />{practice.isPending ? 'جاري إعداد الأسئلة…' : ruleId ? 'تدريب هذه القاعدة · ٥ أسئلة' : `تدرب على أخطائي · ${arabic(count)} أسئلة`}
  </button>;
}
export function InsightSummary({ data, compact = false }: { data: Insights; compact?: boolean }) {
  const mastered = data.rules.filter(s => masteryLevel(s) === 'mastered').length;
  const tested = data.rules.filter(s => s.total > 0).length;
  const weak = weaknessRules(data.rules);
  const coverage = data.rules.length ? Math.round(mastered / data.rules.length * 100) : 0;
  return <section className="panel insight-summary" aria-label="ملخص إتقان القواعد">
    <div className="row-between"><div><span className="eyebrow">تدريب مبني على نتائجك</span><h2>إتقان القواعد ونقاط الضعف</h2></div><Link to="/mastery" className="secondary-button small">مصفوفة الإتقان<ArrowLeft size={16} /></Link></div>
    <p className="insight-intro">أتقنت {arabic(mastered)} من {arabic(data.rules.length)} قاعدة · اختبرت {arabic(tested)} قاعدة · {arabic(weak.length)} قاعدة تستحق المراجعة.</p>
    <div className="mastery-progress" role="progressbar" aria-label="نسبة القواعد المتقنة من الكتاب" aria-valuenow={coverage} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${coverage}%` }} /></div>
    <p className="form-hint">هذه نسبة تغطية قواعد الكتاب، وليست توقعاً لدرجتك في الاختبار الفعلي. الإتقان ٨٠٪ فأكثر من الإجابات الصحيحة؛ النتائج قليلة الأسئلة مؤشر أولي.</p>
    <div className="insight-actions"><PracticeButton count={10} disabled={!weak.length} /><PracticeButton count={20} disabled={!weak.length} /></div>
    {!tested ? <p className="note">أكمل أول اختبار لتظهر إحصاءاتك. القواعد التي لم تختبرها لا تُحسب ضعيفة.</p> : !weak.length ? <p className="note">لا توجد نقاط ضعف حالية في القواعد التي اختبرتها. واصل تدريب القواعد الأخرى.</p> : <p className="form-hint">التدريب يأتي من القواعد التي أخطأت فيها فقط، بأسئلة جديدة من القالب نفسه. تُراجع القاعدة إذا كانت دون ٨٠٪ أو أخطأت فيها في أحدث محاولة.</p>}
    {!compact && data.recent.length > 0 && <ScoreTrend data={data} />}
  </section>;
}
export function ScoreTrend({ data }: { data: Insights }) {
  return <section className="score-trend" aria-label="تطور آخر عشر نتائج">
    <h3>تطور آخر {arabic(data.recent.length)} اختبارات مكتملة</h3><p className="form-hint">من الأقدم إلى الأحدث · كل عمود يعرض نسبة الإجابات الصحيحة.</p>
    <ol>{data.recent.map((a, i) => {
      const percentage = a.total ? Math.round(a.score / a.total * 100) : 0;
      return <li key={a.id}><Link to="/results/$id" params={{ id: a.id }} aria-label={`${arabic(a.title)} · ${arabic(percentage)}٪ · ${arabic(a.score)} من ${arabic(a.total)}`}><strong>{arabic(percentage)}٪</strong><div className="score-bar"><span style={{ height: `${percentage}%` }} /></div><small>{arabic(i + 1)}</small></Link></li>;
    })}</ol>
  </section>;
}
export function HomeInsights() {
  const insights = useInsights();
  return <><ErrorNotice error={insights.error} />{insights.isPending ? <Loading /> : insights.data && <InsightSummary data={insights.data} />}</>;
}
