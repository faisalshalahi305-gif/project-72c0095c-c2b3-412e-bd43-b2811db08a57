import { describe, expect, it } from 'vitest';
import { scientificCalculate, calculatorResult } from '@/components/training/calculator-model';

describe('Standard scientific calculator', () => {
  it('adds fractions and toggles rational/decimal results', () => {
    const n = scientificCalculate('1/2+1/3');
    expect(n).toBeCloseTo(5/6, 13);
    expect(calculatorResult(n, true)).toBe('5/6');
    expect(calculatorResult(n, false)).not.toBe('5/6');
  });
  it('computes square and nth roots', () => {
    expect(scientificCalculate('sqrt(81)')).toBe(9);
    expect(scientificCalculate('nthRoot(27,3)')).toBe(3);
  });
  it('respects powers, negative exponents and parentheses', () => {
    expect(scientificCalculate('2^3^2')).toBe(512);
    expect(scientificCalculate('2^-3')).toBe(.125);
    expect(scientificCalculate('(2+3)*4')).toBe(20);
  });
  it('cleans decimal arithmetic', () => expect(scientificCalculate('0.1+0.2')).toBe(.3));
  it('supports degree and radian modes', () => {
    expect(scientificCalculate('sin(30)')).toBeCloseTo(.5);
    expect(scientificCalculate('sin(pi/2)', 'RAD')).toBe(1);
    expect(scientificCalculate('asin(1)')).toBe(90);
  });
  it('handles percentage, logs, absolute values and Ans', () => {
    expect(scientificCalculate('200*10%')).toBe(20);
    expect(scientificCalculate('log10(100)')).toBe(2);
    expect(scientificCalculate('abs(-4)+Ans', 'DEG', 3)).toBe(7);
  });
  it('rejects undefined operations and non-calculator expressions', () => {
    for (const text of ['1/0','sqrt(-1)','tan(90)','a=2','import("x")','[1,2]','2!']) expect(() => scientificCalculate(text)).toThrow();
  });
});