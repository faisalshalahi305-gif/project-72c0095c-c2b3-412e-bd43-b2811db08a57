import { createFileRoute } from '@tanstack/react-router';
import { ListOrdered } from 'lucide-react';
import { Shell, useDashboard, Loading, ErrorNotice, MathText } from '@/components/training/shared';
import { arabic, metadata } from '@/lib/model';
import { ruleSearchSchema } from '@/lib/rule-search';
import { filterRules } from '@/lib/rule-selection';

export const Route = createFileRoute('/rules')({
  validateSearch: ruleSearchSchema,
  head: () => metadata('القواعد', 'فهرس قواعد الباب الأول كاملة، مرتبة بالأرقام من ١ إلى ١٨٧.'),
  component: Rules,
});

function Rules() {
  const dashboard = useDashboard();
  const { q = '' } = Route.useSearch();
  const navigate = Route.useNavigate();
  const visible = filterRules(dashboard.data?.rules ?? [], 0, q);
  return <Shell title="القواعد" description="أسماء قواعد الباب الأول وأرقامها، لتختار منها ما تريد في اختبارك.">
    <ErrorNotice error={dashboard.error} />
    <section className="panel rules-directory">
      <div className="panel-title"><ListOrdered /><h2>قواعد الباب الأول <span className="count-badge">{arabic(dashboard.data?.rules.length ?? 0)} قاعدة</span></h2></div>
      <label>ابحث برقم القاعدة أو اسمها أو المفهوم<input type="search" value={q} onChange={e => void navigate({ search: { q: e.target.value || undefined }, replace: true })} placeholder="مثال: ٤٥، الأس السالب، الجذور" /></label>
      <p className="form-hint">{arabic(visible.length)} قاعدة ظاهرة</p>
      {dashboard.isPending ? <Loading /> : visible.map(rule => <div className="rule-summary" key={rule.id}>
        <span className="rule-number">{arabic(rule.number)}</span>
        <div><strong><MathText>{rule.title}</MathText></strong><details className="rule-source"><summary>القانون والمثال · صفحة {arabic(rule.page)}</summary><p><MathText>{rule.content}</MathText></p><strong>المثال الأصلي</strong><p><MathText displayMath>{rule.example}</MathText></p><strong>طريقة حل الكتاب</strong><p><MathText displayMath>{rule.solution}</MathText></p></details></div>
      </div>)}
      {!dashboard.isPending && !visible.length && <p className="note">لا توجد قواعد تطابق بحثك.</p>}
    </section>
  </Shell>;
}
