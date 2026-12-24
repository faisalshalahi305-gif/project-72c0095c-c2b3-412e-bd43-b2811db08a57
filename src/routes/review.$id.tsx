import { createFileRoute, Link, notFound, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { BookOpen, Play, ZoomIn, ZoomOut } from 'lucide-react';
import { z } from 'zod';
import { Shell, Loading } from '@/components/training/shared';
import { getAttempt, getRules } from '@/lib/training.functions';
import { selectedReviewRules, reviewPages } from '@/lib/book-review';
import { arabic, metadata } from '@/lib/model';
import { bookPages } from '@/lib/book-pages';

function reviewOptions(id: string) {
  return queryOptions({
    queryKey: ['book-review', id],
    queryFn: async () => {
      const [attempt, rules] = await Promise.all([getAttempt({ data: { id } }), getRules()]);
      return { attempt, rules: selectedReviewRules(attempt.questions, rules) };
    },
  });
}

export const Route = createFileRoute('/review/$id')({
  // Anonymous private sessions are browser-owned, just like the quiz's session.
  ssr: false,
  head: () => metadata('مراجعة القواعد قبل الاختبار', 'راجع قواعد اختبارك من صفحات كتاب التأسيس الأصلية بالشرح والأمثلة قبل بدء الأسئلة.'),
  loader: async ({ params, context }) => {
    if (!z.string().uuid().safeParse(params.id).success) throw notFound();
    await context.queryClient.ensureQueryData(reviewOptions(params.id));
  },
  pendingComponent: Loading,
  errorComponent: ReviewError,
  notFoundComponent: () => <Shell title="المراجعة غير موجودة"><Link to="/" className="secondary-button">العودة للرئيسية</Link></Shell>,
  component: Review,
});

function ReviewError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return <Shell title="تعذر تحميل مراجعة القواعد"><p role="alert">لم تكتمل قراءة القواعد. حاول مرة أخرى قبل بدء الاختبار.</p><button className="secondary-button" onClick={() => { void router.invalidate(); reset(); }}>المحاولة مجدداً</button></Shell>;
}

function Review() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(reviewOptions(id));
  const [zoomed, setZoomed] = useState<Record<number, boolean>>({});
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const pages = reviewPages(data.rules);
  return <Shell title="مراجعة القواعد قبل الاختبار" description="خذ وقتك في مراجعة الشرح والأمثلة من الكتاب نفسه، ثم ابدأ الأسئلة عندما تكون مستعداً.">
    <section className="panel book-review-intro">
      <div className="panel-title"><BookOpen /><h2>{arabic(data.attempt.title)}</h2></div>
      <p>{arabic(data.rules.length)} قاعدة مختارة · {arabic(data.attempt.questions.length)} سؤالاً · لا يُحسب وقت المراجعة ضمن وقت الأسئلة.</p>
      <p className="form-hint">أرقام القائمة هي أرقام القواعد في المنصة. قد يجمع الكتاب عدة منها تحت قاعدة واحدة بترقيم مختلف. نعرض الصفحة الأصلية كاملة حتى لا ينقطع الشرح أو المثال؛ وجود قواعد أخرى فيها لا يضيفها إلى اختبارك.</p>
      <ol className="book-review-rule-list" aria-label="القواعد المختارة بالترتيب">{data.rules.map(rule => <li key={rule.id}><span className="tag">القاعدة {arabic(rule.number)}</span><span>{rule.title}</span><small>صفحة {arabic(rule.page)}</small></li>)}</ol>
    </section>
    {pages.map(({ page, rules }, index) => {
      const asset = bookPages[page];
      return <section className="panel book-review-page" key={page} aria-label={`صفحة ${arabic(page)} من كتاب التأسيس`}>
        <div className="book-review-page-heading"><div><h2>كتاب التأسيس · صفحة {arabic(page)}</h2><p>لقواعد المنصة: {rules.map(rule => arabic(rule.number)).join('، ')}</p></div><button className="secondary-button small" aria-pressed={Boolean(zoomed[page])} onClick={() => setZoomed(current => ({ ...current, [page]: !current[page] }))}>{zoomed[page] ? <ZoomOut size={17} /> : <ZoomIn size={17} />}{zoomed[page] ? 'تصغير الصفحة' : 'تكبير الصفحة'}</button></div>
        {!asset || failed[page] ? <p role="alert" className="error-notice">تعذر عرض صفحة الكتاب الأصلية. أعد تحميل الصفحة للمحاولة مجدداً.</p> : <div className={zoomed[page] ? 'book-page-image expanded' : 'book-page-image'} tabIndex={0} role="region" aria-label={`صورة صفحة ${arabic(page)}؛ يمكن تمريرها بعد التكبير`}><img src={asset.url} width={asset.width} height={asset.height} alt={`صفحة ${arabic(page)} الأصلية من كتاب التأسيس، بالشرح والأمثلة والحلول`} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'auto'} onError={() => setFailed(current => ({ ...current, [page]: true }))} /></div>}
      </section>;
    })}
    <div className="book-review-start"><p>انتهيت من المراجعة؟ تبدأ الأسئلة عند انتقالك للاختبار فقط.</p><Link to={data.attempt.finished ? '/results/$id' : '/quiz/$id'} params={{ id }} className="primary-button" preload={false}><Play size={17} />{data.attempt.finished ? 'عرض النتيجة' : 'ابدأ الاختبار الآن'}</Link><Link to="/" className="secondary-button">العودة للرئيسية</Link></div>
  </Shell>;
}