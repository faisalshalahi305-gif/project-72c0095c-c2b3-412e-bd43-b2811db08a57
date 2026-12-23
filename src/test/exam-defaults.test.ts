import {describe,it,expect} from 'vitest';
import {defaultExamRanges} from '@/lib/exam-defaults';
import {calculate,generateQuestion,validateQuestion} from '@/lib/generator';
import type {Rule} from '@/lib/model';
const rule:Rule={id:'00000000-0000-4000-8000-000000000001',number:1,lesson:1,title:'الفرق بين مربعين',page:47,content:'فرق مربعين',example:'102² − 98² = 800',solution:'(102−98) × (102+98) = 800',kind:'unsupported',approved:true,template:{variables:{a:{min:20,max:100},b:{min:1,max:12}},text:'أوجد قيمة: {{ {a}+{b} }}² − {a}²',expression:'({a}+{b})^2-{a}^2',steps:'({a}+{b}−{a}) × ({{ {a}+{b} }}+{a})',comparison:false}};
describe('جاهزية الاختبارات والقوالب الموثقة',()=>{
 it('يقارن العمليات الأربع على الكسر لاختيار أكبر قيمة',()=>{expect(calculate('max(1+1/4,1/(1/4),1-1/4,1*(1/4))')).toBe(4);expect(calculate('min(4,3,2,1)')).toBe(1);});
 it('يجهز عشرة اختبارات بعشرين سؤالاً تغطي جميع القواعد بالترتيب',()=>{const rules=Array.from({length:73},(_,i)=>({...rule,number:i+1}));const settings=defaultExamRanges(rules);expect(settings).toHaveLength(10);expect(settings.every(s=>s.question_count===20)).toBe(true);expect(settings[0]?.first_rule).toBe(1);expect(settings[9]?.last_rule).toBe(73);for(let i=1;i<10;i++)expect(settings[i]?.first_rule).toBe((settings[i-1]?.last_rule??0)+1);});
 it('يطبق القالب الحسابي الخاص بالقاعدة دون استبداله بمهارة أخرى',()=>{for(let i=0;i<30;i++){const q=generateQuestion(rule);expect(validateQuestion(q)).toBe(true);expect(q.text).not.toContain('{');expect(q.expression).toMatch(/^\(\d+\+\d+\)\^2-\d+\^2$/);expect(q.original).toBe('102² − 98² = 800');}});
 it('يدعم الجذر التكعيبي والقيمة المطلقة والباقي وترتيب الأسس',()=>{expect(calculate('cbrt(0.000125)')).toBe(0.05);expect(calculate('abs(-8)')).toBe(8);expect(calculate('mod(26,4)')).toBe(2);expect(calculate('-2^2')).toBe(-4);expect(calculate('2^(-2)')).toBe(0.25);expect(calculate('2^3^2')).toBe(512);});
 it('يعرض المقارنات الأربعة ويحدد الإجابة الصحيحة',()=>{const q=generateQuestion({...rule,template:{variables:{a:{min:1,max:20}},text:'قارن بين {a} و {{ {a}+1 }}',expression:'compare({a},{a}+1)',steps:'القيمة الثانية تزيد بمقدار واحد.',comparison:true}});expect(q.options).toEqual(['القيمة الأولى أكبر','القيمة الثانية أكبر','القيمتان متساويتان','المعطيات غير كافية']);expect(q.correct).toBe(1);expect(validateQuestion(q)).toBe(true);});
});
