import {createFileRoute,Link} from '@tanstack/react-router';
import {useQuery} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {getAttempt} from '@/lib/training.functions';
import {Shell,Loading,ErrorNotice,QuestionReview} from '@/components/training/shared';
import {PracticeButton} from '@/components/training/TrainingInsights';
import {arabic,metadata} from '@/lib/model';
import {attemptTiming} from '@/lib/insights-model';
import {Trophy} from 'lucide-react';
export const Route=createFileRoute('/results/$id')({validateSearch:(s:Record<string,unknown>):{filter?:string}=>({filter:typeof s['filter']==='string'?s['filter']:'all'}),head:()=>metadata('نتيجة الاختبار والمراجعة','راجع إجاباتك وأوقات الأسئلة ونقاط الضعف وطريقة الحل الأصلية لكل سؤال.'),component:Results});
function Results(){
  const {id}=Route.useParams(),{filter='all'}=Route.useSearch();
  const fn=useServerFn(getAttempt),q=useQuery({queryKey:['attempt',id],queryFn:()=>fn({data:{id}})});
  const a=q.data,wrong=(a?.questions.length??0)-(a?.score??0),percentage=a?.questions.length?Math.round(a.score/a.questions.length*100):0;
  const timing=attemptTiming(a?.question_times??{},a?.questions.map(v=>v.id)??[]);
  const weak=new Map<string,{number:number;title:string;wrong:number;slow:number}>();
  for(const v of a?.questions??[]){
    const incorrect=a?.answers[v.id]!==v.correct,slow=(a?.question_times[v.id]??0)>90;
    if(!incorrect&&!slow)continue;
    const stat=weak.get(v.ruleId)??{number:v.ruleNumber,title:v.ruleTitle,wrong:0,slow:0};
    if(incorrect)stat.wrong++;if(slow)stat.slow++;weak.set(v.ruleId,stat);
  }
  const selected=['all','correct','wrong','slow'].includes(filter)?filter:'all';
  return <Shell title="نتيجة الاختبار والمراجعة" description="النتيجة بداية الفهم، لا نهايته. راجع حلولك وثبّت قواعدك."><ErrorNotice error={q.error}/>{q.isPending?<Loading/>:a&&!a.finished?<div className="panel"><p>لم ينته هذا الاختبار بعد.</p><Link to="/quiz/$id" params={{id}} className="primary-button">متابعة الاختبار</Link></div>:a&&<>
    <section className="result-banner"><div className="result-icon"><Trophy size={40}/></div><div><span>{arabic(a.title)}</span><h2>{percentage>=80?'تقدّم رائع، واصل الإتقان!':'كل مراجعة تصنع فرقاً.'}</h2><p>راجع طريقة الحل لكل سؤال، واحفظ الأسئلة المهمة.</p></div><div className="result-score"><strong>{arabic(percentage)}<small>٪</small></strong><span>{arabic(a.score)} من {arabic(a.questions.length)}</span></div></section>
    <div className="result-stats"><div>إجابات صحيحة<strong>{arabic(a.score)}</strong></div><div>إجابات خاطئة<strong>{arabic(wrong)}</strong></div><div>إجمالي الأسئلة<strong>{arabic(a.questions.length)}</strong></div></div>
    <section className="panel timing-summary" aria-label="تحليل وقت الأسئلة"><h2>وقت التفكير، بلا ضغط</h2><div className="timing-stats"><p>متوسط الوقت المسجل<strong>{timing.average===null?'غير مسجل':`${arabic(timing.average)} ثانية`}</strong></p><p>أسئلة تجاوزت دقيقة ونصف<strong>{arabic(timing.slow)}</strong></p><p>أسئلة لها وقت مسجل<strong>{arabic(timing.measured)} من {arabic(a.questions.length)}</strong></p></div><p className="form-hint">الوقت يجمع زياراتك للسؤال أثناء ظهور صفحة الاختبار، ولا يشمل غيابك عنها. تجاوز ٩٠ ثانية إشارة للمراجعة، وليس حكماً على مستواك. المحاولات القديمة دون وقت تظهر «غير مسجل».</p></section>
    {weak.size>0&&<section className="panel weakness-panel" aria-label="نقاط المراجعة في هذه المحاولة"><h2>قواعد تحتاج إلى مراجعة في هذه المحاولة</h2><p className="form-hint">الأخطاء والأسئلة البطيئة موضحة منفصلة؛ البطء وحده لا يجعل القاعدة ضعيفة.</p><div className="weakness-list">{[...weak].map(([ruleId,stat])=><article key={ruleId}><div><h3>القاعدة {arabic(stat.number)} · {stat.title}</h3><p>{arabic(stat.wrong)} أخطاء · {arabic(stat.slow)} أسئلة بطيئة</p></div><PracticeButton count={5} ruleId={ruleId}/></article>)}</div><div className="insight-actions">{wrong>0&&<PracticeButton count={10}/>}<Link to="/mastery" search={{level:'review'}} className="secondary-button">عرض نقاط الضعف ومصفوفة الإتقان</Link></div></section>}
    <nav className="filter-tabs">{[{id:'all',label:'جميع الأسئلة',count:a.questions.length},{id:'correct',label:'الإجابات الصحيحة',count:a.score},{id:'wrong',label:'الإجابات الخاطئة',count:wrong},{id:'slow',label:'الأسئلة البطيئة',count:timing.slow}].map(t=><Link key={t.id} to="/results/$id" params={{id}} search={{filter:t.id}} className={selected===t.id?'active':''}>{t.label} <span>{arabic(t.count)}</span></Link>)}</nav>
    {a.questions.filter(v=>selected==='all'||(selected==='slow'?(a.question_times[v.id]??0)>90:selected==='correct'?a.answers[v.id]===v.correct:a.answers[v.id]!==v.correct)).map(v=><QuestionReview key={v.id} question={v} attemptId={id} {...(a.answers[v.id]!==undefined?{answer:a.answers[v.id]}:{})} {...(a.question_times[v.id]!==undefined?{seconds:a.question_times[v.id]}:{})}/>)}
    <Link to="/" className="secondary-button">العودة إلى لوحة التدريب</Link>
  </>}</Shell>;
}
