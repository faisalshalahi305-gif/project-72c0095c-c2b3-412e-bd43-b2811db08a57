export type Point = { x: number; y: number };
export type View = Point & { scale: number };
export type Stroke = { points: Point[]; color: string; size: number; erase: boolean };
export type Drawing = { strokes: Stroke[]; undone: Stroke[]; view: View };
export const emptyDrawing = (): Drawing => ({ strokes: [], undone: [], view: { x: 0, y: 0, scale: 1 } });
export function toWorld(point: Point, view: View): Point {
  return { x: (point.x - view.x) / view.scale, y: (point.y - view.y) / view.scale };
}
export function zoomAt(view: View, point: Point, factor: number): View {
  const scale = Math.min(4, Math.max(.25, view.scale * factor));
  const world = toWorld(point, view);
  return { x: point.x - world.x * scale, y: point.y - world.y * scale, scale };
}
export function undoDrawing(drawing: Drawing): Drawing {
  const last = drawing.strokes.at(-1);
  return last ? { ...drawing, strokes: drawing.strokes.slice(0, -1), undone: [...drawing.undone, last] } : drawing;
}
export function redoDrawing(drawing: Drawing): Drawing {
  const last = drawing.undone.at(-1);
  return last ? { ...drawing, strokes: [...drawing.strokes, last], undone: drawing.undone.slice(0, -1) } : drawing;
}
