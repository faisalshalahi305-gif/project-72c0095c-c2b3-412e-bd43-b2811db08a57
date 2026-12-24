import { describe, expect, it } from 'vitest';
import { selectedReviewRules, reviewPages } from '@/lib/book-review';
import type { Question, Rule } from '@/lib/model';
import { bookPages } from '@/lib/book-pages';

const rules = [
  { id: 'three', number: 3, page: 5 },
  { id: 'one', number: 1, page: 5 },
  { id: 'thirteen', number: 13, page: 6 },
] as Rule[];
const questions = [{ ruleId: 'thirteen' }, { ruleId: 'three' }, { ruleId: 'one' }, { ruleId: 'three' }] as Question[];

describe('original book review', () => {
  it('has an original image for every page referenced by the 187 training rules', () => {
    for (let page = 5; page <= 52; page++) {
      expect(bookPages[page]?.url).toMatch(/page-\d+\.webp$/);
      expect(bookPages[page]?.width).toBeGreaterThan(1000);
    }
  });
  it('shows only selected rules once in ascending platform order', () => {
    expect(selectedReviewRules(questions, [...rules, { id: 'extra', number: 2, page: 5 } as Rule]).map(r => r.number)).toEqual([1, 3, 13]);
  });
  it('keeps the original page reference without treating platform numbers as printed rule numbers', () => {
    expect(reviewPages(selectedReviewRules(questions, rules)).map(group => ({ page: group.page, numbers: group.rules.map(r => r.number) }))).toEqual([{ page: 5, numbers: [1, 3] }, { page: 6, numbers: [13] }]);
  });
  it('fails explicitly instead of silently dropping a missing selected rule', () => {
    expect(() => selectedReviewRules([{ ruleId: 'missing' }] as Question[], rules)).toThrow('تعذر العثور');
  });
});