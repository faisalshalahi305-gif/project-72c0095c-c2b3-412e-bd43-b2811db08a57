import {createFileRoute,useNavigate,Link} from '@tanstack/react-router';
import {useQuery,useQueryClient,useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {useState,useEffect,useRef} from 'react';
import {ArrowLeft,ArrowRight,GraduationCap} from 'lucide-react';
import {getAttempt,answerAttempt,finishAttempt,saveQuestionTime} from '@/lib/training.functions';
import {Loading,ErrorNotice,FavoriteButton} from '@/components/training/shared';
import {ScientificCalculator} from '@/components/training/ScientificCalculator';
import {Scratchpad} from '@/components/training/Scratchpad';
import {emptyDrawing} from '@/components/training/scratchpad-model';
import type {Drawing} from '@/components/training/scratchpad-model';
import {AnswerMath,QuestionContent} from '@/components/training/MathContent';
import {arabic,metadata,type Attempt} from '@/lib/model';
import {QuestionClock} from '@/lib/question-clock';
export const Route=createFileRoute('/quiz/$id')({head:()=>metadata('جلسة التدريب','اختبار هادئ دون مؤقت مع حفظ إجاباتك ومراجعة الحلول بعد الانتهاء.'),component:Quiz});
function Quiz(){
  const {id}=Route.useParams();
  const fn=useServerFn(getAttempt),q=useQuery({queryKey:['attempt',id],queryFn:()=>fn({data:{id}})});
  const nav=useNavigate(),qc=useQueryClient();
  const [drafts,setDrafts]=useState<Record<string,Drawing>>({});
  const [index,setIndex]=useState(0),[ending,setEnding]=useState(false);
  const clock=useRef(new QuestionClock());
  const a=q.data,question=a?.questions[index];
  const current=useRef(question);current.current=question;
  const saved=useRef(a?.question_times??{});saved.current=a?.question_times??{};
  const timeFn=useServerFn(saveQuestionTime),answerFn=useServerFn(answerAttempt),finishFn=useServerFn(finishAttempt);
  function cacheTime(questionId:string,seconds:number){
    qc.setQueryData<Attempt>(['attempt',id],old=>old?{...old,question_times:{...old.question_times,[questionId]:Math.max(old.question_times[questionId]??0,seconds)}}:old);
  }
  async function persistTime(){
    const item=current.current;if(!item)return;
    const seconds=clock.current.seconds(item.id,performance.now());
    await timeFn({data:{id,questionId:item.id,seconds}});cacheTime(item.id,seconds);
  }
  useEffect(()=>{
    if(!question||a?.finished)return;
    if(!document.hidden)clock.current.start(question.id,saved.current[question.id]??0,performance.now());
    return ()=>clock.current.pause(performance.now());
  },[id,question?.id,a?.finished]);
  const answer=useMutation({mutationFn:async (value:number)=>{
    if(!question)throw new Error('السؤال غير موجود.');
    const seconds=clock.current.seconds(question.id,performance.now());
    const result=await answerFn({data:{id,questionId:question.id,answer:value,seconds}});
    qc.setQueryData<Attempt>(['attempt',id],old=>old?{...old,...result}:old);
  }});
  const move=useMutation({mutationFn:async (target:number|'home'|'finish')=>{
    clock.current.pause(performance.now());
    try{
      await persistTime();
      if(target==='finish'){
        await finishFn({data:{id}});
        await qc.invalidateQueries();
        await nav({to:'/results/$id',params:{id}});
      }else if(target==='home'){
        await qc.invalidateQueries({queryKey:['dashboard']});
        await nav({to:'/'});
      }else setIndex(target);
    }catch(error){
      if(current.current&&!document.hidden)clock.current.start(current.current.id,saved.current[current.current.id]??0,performance.now());
      throw error;
    }
  }});
  const visibility=useMutation({mutationFn:persistTime});
  const visibilityRef=useRef(visibility.mutate);visibilityRef.current=visibility.mutate;
  useEffect(()=>{
    const onVisibility=()=>{
      if(!current.current||a?.finished)return;
      if(document.hidden){clock.current.pause(performance.now());visibilityRef.current();}
      else clock.current.start(current.current.id,saved.current[current.current.id]??0,performance.now());
    };
    document.addEventListener('visibilitychange',onVisibility);
    return ()=>document.removeEventListener('visibilitychange',onVisibility);
  },[id,a?.finished]);
  const busy=answer.isPending||move.isPending||visibility.isPending;
  if(q.isPending)return <Loading/>;
  if(!a||!question)return <ErrorNotice error={q.error}/>;
  if(a.finished)return <div className="empty"><h2>اكتملت هذه المحاولة</h2><Link to="/results/$id" params={{id}}>عرض النتيجة</Link></div>;
  const answered=Object.keys(a.answers).length;
  return <div className="quiz-page"><header className="quiz-header"><div className="brand"><div className="brand-mark"><GraduationCap/></div><span>منصة إتقان القواعد</span></div><span>{arabic(a.title)}</span><button disabled={busy} onClick={()=>move.mutate('home')} className="secondary-button">حفظ والعودة</button></header><div className="quiz-container">
    <ErrorNotice error={answer.error??move.error??visibility.error}/>
    <nav className="quiz-top-controls" aria-label="التنقل بين الأسئلة"><button className="secondary-button" disabled={index===0||busy} onClick={()=>move.mutate(index-1)}><ArrowRight size={17}/>السابق</button><span className="tag">السؤال {arabic(index+1)} من {arabic(a.questions.length)}</span>{index<a.questions.length-1?<button className="primary-button" disabled={busy} onClick={()=>move.mutate(index+1)}>السؤال التالي<ArrowLeft size={17}/></button>:<button className="primary-button" disabled={busy} onClick={()=>setEnding(true)}>إنهاء الاختبار</button>}</nav>
    <div className="progress"><div style={{width:`${answered/a.questions.length*100}%`}}/></div><section className="question-panel"><div className="row-between"><span className="eyebrow">القاعدة {arabic(question.ruleNumber)} · {question.ruleTitle}</span><FavoriteButton question={question} attemptId={id}/></div><QuestionContent question={question}/><div className="answer-options">{question.options.map((option,i)=><button key={i} className={a.answers[question.id]===i?'answer selected':'answer'} disabled={busy} onClick={()=>answer.mutate(i)}><span className="answer-letter">{['أ','ب','ج','د'][i]}</span><AnswerMath value={option} question={question}/><span className="radio-circle"/></button>)}</div><Scratchpad key={`${id}:${question.id}`} drawing={drafts[question.id]??emptyDrawing()} onChange={drawing=>setDrafts(old=>({...old,[question.id]:drawing}))}/><ScientificCalculator/></section>
    <div className="question-map">{a.questions.map((v,i)=><button aria-label={`الانتقال للسؤال ${arabic(i+1)}`} key={v.id} className={`${i===index?'current ':''}${a.answers[v.id]!==undefined?'answered':''}`} disabled={busy||i===index} onClick={()=>move.mutate(i)}>{arabic(i+1)}</button>)}</div><p className="quiz-note">خذ وقتك. يمكنك مراجعة إجاباتك قبل إنهاء الاختبار.</p>
    {ending&&<div className="modal-backdrop"><section className="confirm-panel"><h2>هل أنت مستعد لعرض النتيجة؟</h2><p>أجبت عن {arabic(answered)} من {arabic(a.questions.length)} سؤالاً. الأسئلة دون إجابة تُحسب خاطئة.</p><div className="row-between"><button className="secondary-button" disabled={busy} onClick={()=>setEnding(false)}>العودة للاختبار</button><button className="primary-button" disabled={busy} onClick={()=>move.mutate('finish')}>{move.isPending?'جاري حفظ النتيجة…':'إنهاء وعرض النتيجة'}</button></div></section></div>}
  </div></div>;
}
