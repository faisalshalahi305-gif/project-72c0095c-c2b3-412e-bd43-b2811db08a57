import { Link, useLocation } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArrowLeft, Check, GraduationCap, History, LayoutDashboard, ListChecks, ListOrdered, LoaderCircle, Star } from 'lucide-react';
import { toast } from 'sonner';
import type { ReactNode } from 'react';
import { AnswerMath, MathText, QuestionContent } from './MathContent';
import { getDashboard, getFavorites, toggleFavorite } from '@/lib/training.functions';
import { arabic, type Question } from '@/lib/model';
import { preferFractionAnswers } from '@/lib/math-format';
import { timingLevel } from '@/lib/insights-model';
import { documentedQuickTactic } from '@/lib/quick-tactic';

export { MathText } from './MathContent';

export function useDashboard() {
  const fn = useServerFn(getDashboard);
  return useQuery({ queryKey: ['dashboard'], queryFn: () => fn() });
}

export function useAction<T, R>(fn: (arg: { data: T }) => Promise<R>, success?: (result: R) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: T) => fn({ data }),
    onSuccess: result => {
      void queryClient.invalidateQueries();
      success?.(result);
    },
    onError: error => toast.error(error.message),
  });
}

const nav = [
  { to: '/', label: 'لوحة التدريب', icon: LayoutDashboard },
  { to: '/custom', label: 'اختبار على قواعد محددة', icon: ListChecks },
  { to: '/rules', label: 'القواعد', icon: ListOrdered },
  { to: '/mastery', label: 'مصفوفة الإتقان', icon: ListChecks },
  { to: '/favorites', label: 'الأسئلة المفضلة', icon: Star },
  { to: '/history', label: 'سجل المحاولات', icon: History },
] as const;

export function Shell({ children, title, description }: { children: ReactNode; title: string; description?: string }) {
  const location = useLocation();
  return <div className="app-shell">
    <aside className="sidebar">
      <Link to="/" className="brand">
        <div className="brand-mark"><GraduationCap size={28} /></div>
        <span>منصة إتقان القواعد<span className="brand-caption">تدريب القدرات الكمية</span></span>
      </Link>
      <div className="sidebar-label">مساحتك الدراسية</div>
      <nav>{nav.map(item => <Link key={item.to} to={item.to} className={location.pathname === item.to ? 'nav-item active' : 'nav-item'}>
        <item.icon size={20} /><span>{item.label}</span>{item.to === '/' && <span className="nav-dot" />}
      </Link>)}</nav>
      <div className="sidebar-tip">
        <div className="tip-icon"><ListOrdered size={23} /></div>
        <h3>خطوة صغيرة، فرق كبير.</h3>
        <p>كل قاعدة تتقنها تقرّبك من هدفك. تدرب بتركيز، وراجع بثقة.</p>
        <Link to="/rules">استعرض القواعد <ArrowLeft size={15} /></Link>
      </div>
      <div className="sidebar-bottom"><span className="online-dot" />مساحة شخصية · حفظ آمن</div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div className="crumb">مساحتي الدراسية <span>/</span> {title}</div>
        <div className="profile"><span>رحلتك نحو الإتقان</span><div className="avatar">إ</div></div>
      </header>
      <div className="page-content">
        <div className="page-heading">
          <div><div className="eyebrow">القدرات الكمية · الباب الأول</div><h1>{title}</h1>{description && <p>{description}</p>}</div>
          <span className="quiet-badge"><span className="online-dot" />بلا مؤقت، على راحتك</span>
        </div>
        {children}
      </div>
      <footer>منصة إتقان القواعد <span>تعلّم القاعدة. تدرّب عليها. أتقنها.</span></footer>
    </main>
  </div>;
}

export function Loading() {
  return <div className="loading"><LoaderCircle className="spin" />جاري قراءة بياناتك المحفوظة…</div>;
}

export function Empty({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <div className="empty"><ListOrdered size={38} /><h3>{title}</h3><p>{description}</p>{children}</div>;
}

export function ErrorNotice({ error }: { error: Error | null }) {
  return error ? <div role="alert" className="error-notice">{error.message}</div> : null;
}

export function FavoriteButton({ question, attemptId }: { question: Question; attemptId?: string }) {
  const fn = useServerFn(getFavorites);
  const toggle = useServerFn(toggleFavorite);
  const list = useQuery({ queryKey: ['favorites'], queryFn: () => fn() });
  const exists = list.data?.some(item => item.id === question.id) ?? false;
  const action = useAction(toggle);
  return <button aria-label={exists ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'} className={`icon-button ${exists ? 'starred' : ''}`} disabled={action.isPending} onClick={() => action.mutate({ questionId: question.id, remove: exists, ...(attemptId ? { attemptId } : {}) })}>
    <Star size={21} fill={exists ? 'currentColor' : 'none'} />
  </button>;
}

export function QuestionReview({ question, answer, attemptId, seconds }: { question: Question; answer?: number; attemptId?: string; seconds?: number }) {
  const tactic = documentedQuickTactic(question.sourceMethod);
  return <article className="review-card">
    <div className="row-between"><span className="tag">القاعدة {arabic(question.ruleNumber)} · {question.ruleTitle}</span><FavoriteButton question={question} {...(attemptId ? { attemptId } : {})} /></div>
    <div className={`question-time time-${timingLevel(seconds)}`}><span>الوقت المستغرق: {seconds === undefined ? 'غير مسجل' : `${arabic(seconds)} ثانية`}</span>{timingLevel(seconds) === 'slow' && <strong>يستحق مراجعة السرعة · أكثر من ٩٠ ثانية</strong>}</div>
    <QuestionContent question={question} heading="h3" />
    <div className="review-options">{question.options.map((option, index) => <div key={index} className={index === question.correct ? 'correct-option' : index === answer ? 'wrong-option' : ''}>
      <span>{['أ', 'ب', 'ج', 'د'][index]}</span><AnswerMath value={option} question={question} />{index === question.correct && <Check size={16} />}
    </div>)}</div>
    {answer !== undefined && <p>إجابتك: <AnswerMath value={question.options[answer] ?? 'لم تجب'} question={question} /> · الإجابة الصحيحة: <AnswerMath value={question.options[question.correct] ?? ''} question={question} /></p>}
    <details><summary>عرض طريقة الحل والمثال الموثق</summary><div className="solution">
      <strong>تطبيق خطوات القاعدة على السؤال</strong><p><MathText displayMath preferFractions={preferFractionAnswers(question)}>{question.solution}</MathText></p>
      <strong>طريقة الحل الموثقة · صفحة {arabic(question.page)}</strong><p><MathText displayMath>{question.sourceMethod}</MathText></p>
      {tactic && <section className="quick-tactic"><h4>تكتيك الحل السريع</h4><small>نص الطريقة من مثال الكتاب · صفحة {arabic(question.page)}، وليس حلاً إضافياً مولداً.</small><p><MathText displayMath>{tactic}</MathText></p></section>}
      <strong>المثال الموثق</strong><p><MathText displayMath>{question.original}</MathText></p>
    </div></details>
  </article>;
}
