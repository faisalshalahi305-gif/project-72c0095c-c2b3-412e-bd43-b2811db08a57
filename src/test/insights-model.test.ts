import {describe,it,expect} from 'vitest';
import {masteryLevel,accuracy,weaknessRules,practiceCounts,timingLevel,attemptTiming,type RuleInsight} from '@/lib/insights-model';
import type {Rule} from '@/lib/model';
const stat=(overrides:Partial<RuleInsight>={}):RuleInsight=>({ruleId:'00000000-0000-4000-8000-000000000001',total:10,correct:8,wrong:2,unanswered:0,timed:0,averageSeconds:null,lastWrong:null,latestWrong:0,lastAt:null,...overrides});
describe('mastery and weakness',()=>{
 it('keeps unseen rules distinct from weak rules',()=>{expect(masteryLevel()).toBe('unseen');expect(masteryLevel({total:0,correct:0})).toBe('unseen');expect(accuracy({total:0,correct:0})).toBeNull();});
 it('uses 80 percent and 50 percent mastery boundaries',()=>{expect(masteryLevel({total:5,correct:4})).toBe('mastered');expect(masteryLevel({total:10,correct:5})).toBe('developing');expect(masteryLevel({total:10,correct:4})).toBe('weak');});
 it('includes latest errors even in mastered rules, not historic recovered errors',()=>{expect(weaknessRules([stat(),stat({latestWrong:1})])).toEqual([stat({latestWrong:1})]);});
 it('prioritizes latest errors and treats unanswered questions as errors',()=>{const a=stat({correct:2,wrong:8,unanswered:2}),b=stat({ruleId:'00000000-0000-4000-8000-000000000002',latestWrong:1});expect(weaknessRules([a,b])).toEqual([b,a]);});
 it('distributes remedial questions only among documented weak rules',()=>{const s=stat({latestWrong:1});const rule:Rule={id:s.ruleId,number:1,lesson:1,title:'الإشارات',page:5,content:'الإشارات',example:'-3 × -4 = 12',solution:'إشارتان متشابهتان نتيجتهما موجبة.',kind:'signs',approved:true};expect(practiceCounts([rule],[s],10)).toEqual({[rule.id]:10});expect(()=>practiceCounts([{...rule,approved:false}],[s],10)).toThrow();expect(()=>practiceCounts([rule],[stat()],10)).toThrow();});
});
describe('question timing',()=>{
 it('marks only durations strictly greater than 90 seconds slow',()=>{expect(timingLevel(90)).toBe('normal');expect(timingLevel(91)).toBe('slow');expect(timingLevel()).toBe('unknown');});
 it('does not count unmeasured questions as zero seconds',()=>{expect(attemptTiming({a:0,b:90,c:91,unrelated:999},['a','b','c','d'])).toEqual({measured:3,average:60,slow:1});expect(attemptTiming({},['a'])).toEqual({measured:0,average:null,slow:0});});
});
