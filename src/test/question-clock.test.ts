import {describe,it,expect} from 'vitest';
import {QuestionClock} from '@/lib/question-clock';
describe('silent cumulative question clock',()=>{
 it('does not count book revision before the first question starts',()=>{const c=new QuestionClock();expect(c.seconds('a',120000)).toBe(0);c.start('a',0,120000);expect(c.seconds('a',122000)).toBe(2);});
 it('adds revisits without charging the other question',()=>{const c=new QuestionClock();c.start('a',10,0);c.start('b',0,3500);c.start('a',13,8000);expect(c.seconds('b',8000)).toBe(4);expect(c.seconds('a',9500)).toBe(15);});
 it('pauses hidden time and resumes without losing subsecond time',()=>{const c=new QuestionClock();c.start('a',0,0);c.pause(500);c.start('a',0,10000);expect(c.seconds('a',10500)).toBe(1);});
 it('answer snapshots do not reset time or double count it',()=>{const c=new QuestionClock();c.start('a',0,0);expect(c.seconds('a',2000)).toBe(2);expect(c.seconds('a',3000)).toBe(3);c.pause(3500);expect(c.seconds('a',9000)).toBe(3);});
 it('restores saved seconds and caps duration at server maximum',()=>{const c=new QuestionClock();c.start('a',91,0);expect(c.seconds('a',1000)).toBe(92);expect(c.seconds('a',100000000)).toBe(86400);});
});
