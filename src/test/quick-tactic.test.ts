import {it,expect} from 'vitest';
import {documentedQuickTactic} from '@/lib/quick-tactic';
it('quotes only an explicit documented shortcut without composing a method',()=>{const source='15/9 * 27/25 = (3*5*3*9)/(9*5*5). باختصار العوامل المشتركة نحصل على 9/5.';expect(documentedQuickTactic(source)).toBe(source);expect(documentedQuickTactic('نجمع العددين ثم نضع الإشارة المشتركة.')).toBeNull();expect(documentedQuickTactic('')).toBeNull();});
