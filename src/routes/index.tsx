import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, Settings2, Play, Star, Sparkles, Target, History, CheckCircle2, Layers, ChartNoAxesCombined, ListOrdered } from 'lucide-react';
import { Shell, useDashboard, Loading, ErrorNotice } from '@/components/training/shared';
import { MathValue } from '@/components/training/MathContent';
import { arabic, metadata } from '@/lib/model';
import { isConfiguredDistribution } from '@/lib/exam-distribution';
import { HomeInsights } from '@/components/training/TrainingInsights';

export const Route = createFileRoute('/')({
  head: () => metadata('لوحة التدريب', 'مساحتك الشخصية للتدريب على قواعد القدرات الكمية.'),
  component: Home,
});

function Home() {
  const data = useDashboard();
  const dashboard = data.data;
  const approved = dashboard?.rules.filter(rule => rule.approved).length ?? 0;
  return <Shell title="أهلاً بك، لنقترب من هدفك." description="تدرّب على ما تعلّمته، واكتشف ما يمكنك إتقانه اليوم.">
    <section className="welcome-panel">
      <div className="welcome-copy">
        <span className="welcome-pill"><Sparkles size={15} />تدريب أذكى، إتقان أكبر</span>
        <h2>كل تدريب جديد،<br />خطوة أقرب إلى <em>الإتقان.</em></h2>
        <p>أسئلة متجددة من قواعدك، وحلول موثّقة تساعدك<br className="desktop-only" /> على فهم أخطائك. رحلتك تبدأ بقاعدة واحدة.</p>
        <Link to="/custom" className="primary-button light">أنشئ اختبارك وابدأ <ArrowLeft size={18} /></Link>
      </div>
      <div className="hero-visual" aria-hidden="true">
        <div className="orb orb-one" /><div className="orb orb-two" />
        <div className="floating-symbol symbol-one"><MathValue value="√(س)" /></div>
        <div className="floating-symbol symbol-two"><MathValue value="÷" /></div>
        <div className="study-card"><span className="study-card-icon"><ListOrdered size={29} /></span><div>قواعد الكمي</div><small>الباب الأول</small><div className="study-lines"><i /><i /><i /></div><div className="study-footer"><span>٧ دروس</span><span className="study-check"><CheckCircle2 size={18} /></span></div></div>
        <div className="mini-stat"><Target size={23} /><span>تدرّب. راجع. أتقن.</span></div>
        <div className="floating-symbol symbol-three"><MathValue value="س^2" /></div>
      </div>
    </section>
    <ErrorNotice error={data.error} />
    <section className="stats-grid">
      <Stat icon={Layers} title="القواعد المتاحة" value={dashboard?.rules.length ?? 0} note={`${arabic(approved)} قاعدة جاهزة`} />
      <Stat icon={Target} title="اختباراتك" value={10} note="إعدادات مستقلة لكل اختبار" />
      <Stat icon={ChartNoAxesCombined} title="محاولات مكتملة" value={dashboard?.finishedCount ?? 0} note="كل محاولة تحكي تقدّمك" />
      <Stat icon={Star} title="أسئلة مفضلة" value={dashboard?.favoriteCount ?? 0} note="أسئلتك المهمة، في مكان واحد" />
    </section>
    <HomeInsights />
    <section className="section-heading"><div><h2>اختباراتك التدريبية <span className="count-badge">١٠ اختبارات</span></h2><p>حدّد قواعد كل اختبار وتوزيع أسئله بنفسك، ثم تدرّب بأسئلة جديدة كل مرة.</p></div><span className="subtle-label"><Settings2 size={15} />إعدادات محفوظة تلقائياً</span></section>
    <div className="exams-grid">{Array.from({ length: 10 }, (_, index) => {
      const slot = index + 1;
      const setting = dashboard?.settings.find(item => item.slot === slot);
      const ready = Boolean(setting && isConfiguredDistribution(setting) && setting.last_rule - setting.first_rule + 1 === setting.rule_count);
      return <article className="exam-card" key={slot}>
        <div className="row-between"><div className={`exam-number tone-${index % 4}`}>{arabic(slot).padStart(2, '٠')}</div><Link className="icon-button" to="/exam/$slot" params={{ slot: String(slot) }} aria-label={`إعدادات الاختبار ${arabic(slot)}`}><Settings2 size={18} /></Link></div>
        <h3>الاختبار {arabic(slot)}</h3>
        <p>{setting ? `من القاعدة ${arabic(setting.first_rule)} إلى ${arabic(setting.last_rule)}` : 'اختر نطاق القواعد لتبدأ تدريبك'}</p>
        <div className="exam-meta"><span><ListOrdered size={14} />{arabic(setting?.question_count ?? 20)} سؤالاً</span><span className={ready ? 'ready-state' : 'waiting-state'}><i />{ready ? 'تم إعداد الاختبار' : 'بانتظار اكتمال الإعداد'}</span></div>
        <Link to="/exam/$slot" params={{ slot: String(slot) }} className={ready ? 'exam-action ready' : 'exam-action'}>{ready ? <><Play size={15} />بدء التدريب</> : <><Settings2 size={15} />إعداد الاختبار</>}<ArrowLeft size={16} /></Link>
      </article>;
    })}</div>
    <div className="section-heading"><div><h2>طريقتك الخاصة في التدريب</h2><p>خيارات مرنة تركز على ما تحتاج إليه.</p></div></div>
    <div className="quick-grid">
      <Quick to="/custom" icon={Target} title="اختبار على قواعد محددة" text="اختر قواعدك وحدد توزيع الأسئلة بنفسك." />
      <Quick to="/favorites" icon={Star} title="الأسئلة المفضلة" text="عد إلى أسئلتك المهمة واختبر نفسك بها." />
      <Quick to="/rules" icon={ListOrdered} title="فهرس القواعد" text="استعرض القواعد الـ187 وأرقامها قبل الاختيار." />
    </div>
    <section className="history-preview"><div className="section-heading"><h2>آخر محاولاتك</h2><Link to="/history">عرض السجل <ArrowLeft size={16} /></Link></div>
      {data.isPending ? <Loading /> : !dashboard?.attempts.length ? <div className="history-empty"><History size={25} /><span>رحلتك لم تبدأ بعد. أول محاولة لك ستكون هنا.</span></div> : dashboard.attempts.slice(0, 3).map(attempt => <Link className="history-row" key={attempt.id} to={attempt.finished ? '/results/$id' : '/quiz/$id'} params={{ id: attempt.id }}><strong>{arabic(attempt.title)}</strong><span>{arabic(new Date(attempt.created_at).toLocaleDateString('ar-SA'))}</span><span>{attempt.finished ? `${arabic(attempt.score)} / ${arabic(attempt.count)}` : 'متابعة المحاولة'}</span><ArrowLeft size={16} /></Link>)}
    </section>
  </Shell>;
}

function Stat({ icon: Icon, title, value, note }: { icon: typeof Layers; title: string; value: number; note: string }) {
  return <article className="stat-card"><div className="stat-icon"><Icon size={22} /></div><div><span>{title}</span><strong>{arabic(value)}</strong><small>{note}</small></div></article>;
}

function Quick({ to, icon: Icon, title, text }: { to: '/custom' | '/favorites' | '/rules'; icon: typeof Target; title: string; text: string }) {
  return <Link to={to} className="quick-card"><span className="quick-icon"><Icon size={23} /></span><h3>{title}</h3><p>{text}</p><ArrowLeft size={18} /></Link>;
}
