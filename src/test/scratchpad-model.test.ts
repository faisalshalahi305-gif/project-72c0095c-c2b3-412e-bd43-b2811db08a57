import { describe, expect, it } from 'vitest';
import { emptyDrawing, toWorld, zoomAt, undoDrawing, redoDrawing } from '@/components/training/scratchpad-model';
describe('مسودة الحساب', () => {
  it('يكتب في مكانه الصحيح بعد التحريك والتكبير', () => {
    expect(toWorld({ x: 150, y: 90 }, { x: 50, y: -10, scale: 2 })).toEqual({ x: 50, y: 50 });
  });
  it('يبقي نقطة التكبير ثابتة ويحد الحجم', () => {
    const point = { x: 140, y: 200 }, view = { x: -80, y: 40, scale: 1 };
    expect(toWorld(point, zoomAt(view, point, 2))).toEqual(toWorld(point, view));
    expect(zoomAt(view, point, 100).scale).toBe(4);
    expect(zoomAt(view, point, .001).scale).toBe(.25);
  });
  it('يتراجع عن خط أو ممحاة ويعيده دون تغيير الموضع', () => {
    const stroke = { points: [{ x: 1, y: 2 }], size: 3, color: '#000', erase: true };
    const drawing = { ...emptyDrawing(), strokes: [stroke] };
    expect(undoDrawing(drawing).strokes).toEqual([]);
    expect(redoDrawing(undoDrawing(drawing))).toEqual(drawing);
  });
  it('ينشئ مسودة مستقلة لكل سؤال', () => {
    const first = emptyDrawing(), second = emptyDrawing();
    first.strokes.push({ points: [{ x: 4, y: 8 }], size: 4, color: '#000', erase: false });
    expect(second.strokes).toEqual([]);
    expect(second.view).toEqual({ x: 0, y: 0, scale: 1 });
  });
});
