import { parse, format, fraction } from 'mathjs';

export type AngleMode = 'DEG' | 'RAD';
export function scientificCalculate(input: string, angle: AngleMode = 'DEG', ans = 0): number {
  if (!input.trim() || input.length > 500) throw new Error('أدخل عملية صحيحة');
  const text = input.replace(/[٠-٩]/g, c => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
    .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi')
    .replace(/√\(/g, 'sqrt(').replace(/%/g, '/100');
  const functions = ['sqrt', 'nthRoot', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log10', 'log', 'abs', 'exp'];
  const symbols = [...functions, 'pi', 'e', 'Ans'];
  const node = parse(text);
  let count = 0;
  node.traverse(n => {
    if (++count > 180 || !['OperatorNode', 'ConstantNode', 'ParenthesisNode', 'FunctionNode', 'SymbolNode'].includes(n.type)) throw new Error('عملية غير مدعومة');
    if (n.type === 'SymbolNode' && !symbols.includes((n as unknown as { name: string }).name)) throw new Error('رمز غير معروف');
    if (n.type === 'ConstantNode' && typeof (n as unknown as { value: unknown }).value !== 'number') throw new Error('أدخل أرقاماً فقط');
    if (n.type === 'OperatorNode' && !['+', '-', '*', '/', '^'].includes((n as unknown as { op: string }).op)) throw new Error('عملية غير مدعومة');
  });
  const factor = angle === 'DEG' ? Math.PI / 180 : 1;
  const result: unknown = node.compile().evaluate({
    Ans: ans, sin: (x: number) => Math.sin(x * factor), cos: (x: number) => Math.cos(x * factor),
    tan: (x: number) => { if (Math.abs(Math.cos(x * factor)) < 1e-14) throw new Error('غير معرّف'); return Math.tan(x * factor); },
    asin: (x: number) => Math.asin(x) / factor, acos: (x: number) => Math.acos(x) / factor, atan: (x: number) => Math.atan(x) / factor,
  });
  if (typeof result !== 'number' || !Number.isFinite(result)) throw new Error('خطأ رياضي؛ راجع العملية');
  return Number(result.toPrecision(14));
}

export function calculatorResult(value: number, asFraction: boolean): string {
  if (asFraction && !Number.isInteger(value)) {
    const f = fraction(value);
    if (Number(f.d) <= 1000000) return `${f.s < 0n ? '-' : ''}${f.n}/${f.d}`;
  }
  return format(value, { precision: 14 });
}