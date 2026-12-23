import { describe,it,expect } from 'vitest';
import { calculate,generateQuestion,validateQuestion,grade,generateBatch } from '@/lib/generator';
import { kinds,type Rule } from '@/lib/model';
const rule:Rule={id:'00000000-0000-4000-8000-000000000001',number:1,lesson:1,title:'الإشارات',page:5,content:'الإشارات',example:'-3 × -4 = 12',solution:'إشارتان متشابهتان نتيجتهما موجبة.',kind:'signs',approved:true};
describe('قواعد الاختبارات',()=>{
 it('يحسب العمليات وترتيبها دون تنفيذ نص برمجي',()=>{expect(calculate('(3+4)*2')).toBe(14);expect(calculate('sqrt(144)')).toBe(12);expect(calculate('gcd(18,24)')).toBe(6);expect(()=>calculate('alert(1)')).toThrow();});
 it('يوفر أربعة خيارات مختلفة وإجابة واحدة محسوبة لكل قالب',()=>{for(const kind of kinds.filter(k=>k!=='unsupported'))for(let i=0;i<20;i++){const q=generateQuestion({...rule,kind});expect(validateQuestion(q)).toBe(true);expect(new Set(q.options).size).toBe(4);}});
 it('يمنع القواعد غير المعتمدة والحلول غير الموثقة',()=>{expect(()=>generateQuestion({...rule,approved:false})).toThrow();expect(()=>generateQuestion({...rule,solution:''})).toThrow();expect(()=>generateQuestion({...rule,kind:'unsupported'})).toThrow();});
 it('يرفض خيارات لا تتضمن الإجابة الصحيحة',()=>{const q=generateQuestion(rule);expect(validateQuestion({...q,options:['999','998','997','996']})).toBe(false);});
 it('يولد العدد المحدد دون تكرار ويصحح من الإجابات المحفوظة',()=>{const qs=generateBatch([rule],{[rule.id]:20});expect(qs.length).toBe(20);expect(new Set(qs.map(q=>q.text)).size).toBe(20);const first=qs[0]!;expect(grade(qs,{[first.id]:first.correct})).toBe(1);expect(grade(qs,{})).toBe(0);});
});
