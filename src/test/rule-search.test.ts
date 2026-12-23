import {it,expect} from 'vitest';
import {ruleSearchSchema,masterySearchSchema} from '@/lib/rule-search';
it('keeps numeric rule search working on direct links and reloads',()=>{expect(ruleSearchSchema.parse({q:77})).toEqual({q:'77'});expect(masterySearchSchema.parse({q:77,level:'review'})).toEqual({q:'77',level:'review'});expect(ruleSearchSchema.parse({})).toEqual({});});
