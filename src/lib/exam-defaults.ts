import type {Rule} from './model';
export function defaultExamRanges(rules:Rule[]){
 const eligible=rules.filter(r=>r.approved&&(r.template||r.kind!=='unsupported'));
 return Array.from({length:10},(_,i)=>{
  const start=Math.floor(i*eligible.length/10),end=Math.max(start,Math.floor((i+1)*eligible.length/10)-1);
  return {slot:i+1,first_rule:eligible[start]?.number??1,last_rule:eligible[end]?.number??1,question_count:20};
 });
}
