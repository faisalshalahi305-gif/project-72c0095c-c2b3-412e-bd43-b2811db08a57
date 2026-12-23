import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Pencil, Eraser, Hand, Undo2, Redo2, Trash2, ZoomIn, ZoomOut, RotateCcw, Maximize2, Minimize2, ChevronDown, ChevronUp } from 'lucide-react';
import { emptyDrawing, toWorld, zoomAt, undoDrawing, redoDrawing } from './scratchpad-model';
import type { Drawing, Point } from './scratchpad-model';

const colors = [{ name: 'أسود', value: '#172033' }, { name: 'أزرق', value: '#2563eb' }, { name: 'أحمر', value: '#dc2626' }, { name: 'أخضر', value: '#15803d' }, { name: 'بنفسجي', value: '#7c3aed' }];
export function Scratchpad({ drawing, onChange }: { drawing: Drawing; onChange: (drawing: Drawing) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(drawing);
  latest.current = drawing;
  const [tool, setTool] = useState<'pen' | 'eraser' | 'hand'>('pen');
  const [color, setColor] = useState(colors[0]!.value);
  const [size, setSize] = useState(3);
  const [expanded, setExpanded] = useState(false);
  const [collapsed, setCollapsed] = useState(true);
  const [clearConfirm, setClearConfirm] = useState(false);
  const pointers = useRef(new Map<number, Point>());
  const active = useRef<number | null>(null);
  const gesture = useRef(false);
  function update(next: Drawing) { latest.current = next; onChange(next); }

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    function paint() {
      if (!el) return;
      const rect = el.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      el.width = Math.round(rect.width * dpr); el.height = Math.round(rect.height * dpr);
      const ctx = el.getContext('2d');
      if (!ctx) return;
      const { view, strokes } = latest.current;
      ctx.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, dpr * view.x, dpr * view.y);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const stroke of strokes) {
        const start = stroke.points[0];
        if (!start) continue;
        ctx.globalCompositeOperation = stroke.erase ? 'destination-out' : 'source-over';
        ctx.strokeStyle = stroke.color; ctx.fillStyle = stroke.color; ctx.lineWidth = stroke.size;
        if (stroke.points.length === 1) {
          ctx.beginPath(); ctx.arc(start.x, start.y, stroke.size / 2, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.beginPath(); ctx.moveTo(start.x, start.y);
          for (const point of stroke.points.slice(1)) ctx.lineTo(point.x, point.y);
          ctx.stroke();
        }
      }
    }
    paint();
    const observer = new ResizeObserver(paint); observer.observe(el);
    return () => observer.disconnect();
  }, [drawing, collapsed, expanded]);

  function point(event: ReactPointerEvent<HTMLCanvasElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  function down(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId);
    const p = point(event); pointers.current.set(event.pointerId, p);
    if (pointers.current.size > 1) { gesture.current = true; active.current = null; return; }
    gesture.current = false; active.current = event.pointerId;
    if (tool === 'hand') return;
    const d = latest.current;
    update({ ...d, undone: [], strokes: [...d.strokes, { points: [toWorld(p, d.view)], color, size: tool === 'eraser' ? size * 7 : size, erase: tool === 'eraser' }] });
  }
  function move(event: ReactPointerEvent<HTMLCanvasElement>) {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const p = point(event), d = latest.current;
    if (pointers.current.size > 1) {
      const other = [...pointers.current.entries()].find(([id]) => id !== event.pointerId)?.[1];
      if (other) {
        const before = { x: (previous.x + other.x) / 2, y: (previous.y + other.y) / 2 };
        const after = { x: (p.x + other.x) / 2, y: (p.y + other.y) / 2 };
        const oldDistance = Math.hypot(previous.x - other.x, previous.y - other.y);
        const newDistance = Math.hypot(p.x - other.x, p.y - other.y);
        const view = zoomAt(d.view, before, oldDistance > 0 ? newDistance / oldDistance : 1);
        update({ ...d, view: { ...view, x: view.x + after.x - before.x, y: view.y + after.y - before.y } });
      }
    } else if (!gesture.current && active.current === event.pointerId) {
      if (tool === 'hand') update({ ...d, view: { ...d.view, x: d.view.x + p.x - previous.x, y: d.view.y + p.y - previous.y } });
      else {
        const last = d.strokes.at(-1);
        if (last) update({ ...d, strokes: [...d.strokes.slice(0, -1), { ...last, points: [...last.points, toWorld(p, d.view)] }] });
      }
    }
    pointers.current.set(event.pointerId, p);
  }
  function up(event: ReactPointerEvent<HTMLCanvasElement>) {
    pointers.current.delete(event.pointerId);
    if (active.current === event.pointerId) active.current = null;
    if (!pointers.current.size) gesture.current = false;
  }
  function zoom(factor: number) {
    const rect = canvas.current?.getBoundingClientRect();
    update({ ...drawing, view: zoomAt(drawing.view, { x: (rect?.width ?? 300) / 2, y: (rect?.height ?? 360) / 2 }, factor) });
  }
  return <section className={`scratchpad ${expanded ? 'scratchpad-expanded' : ''}`} aria-label="مسودة الحساب">
    <div className="scratchpad-heading"><div><h3>مسودة الحساب</h3><p>اكتب واحسب هنا، دون تغيير إجابتك</p></div><div className="scratchpad-heading-actions">
      <button type="button" className="scratch-tool" aria-label={expanded ? 'تصغير المسودة' : 'توسيع المسودة'} onClick={() => { setExpanded(!expanded); setCollapsed(false); }}>{expanded ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}</button>
      <button type="button" className="scratch-tool" aria-label={collapsed ? 'إظهار المسودة' : 'إخفاء المسودة'} aria-expanded={!collapsed} onClick={() => { setCollapsed(!collapsed); setExpanded(false); }}>{collapsed ? <ChevronDown size={18}/> : <ChevronUp size={18}/>}</button>
    </div></div>
    {!collapsed && <>
      <div className="scratchpad-paper"><canvas ref={canvas} aria-label="لوحة الكتابة والحساب" data-testid="scratchpad-canvas" data-strokes={drawing.strokes.length} data-scale={drawing.view.scale} data-x={drawing.view.x} data-y={drawing.view.y} className={`scratchpad-canvas scratchpad-${tool}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}/>{!drawing.strokes.length && <div className="scratchpad-placeholder" aria-hidden="true"><Pencil size={26}/><span>مساحة أفكارك وحساباتك</span><small>اختر القلم وابدأ الكتابة</small></div>}</div>
      <div className="scratchpad-toolbar" role="group" aria-label="أدوات المسودة">
        <div className="scratchpad-tools">{([{ id: 'pen', label: 'قلم', icon: Pencil }, { id: 'eraser', label: 'ممحاة', icon: Eraser }, { id: 'hand', label: 'تحريك', icon: Hand }] as const).map(({ id, label, icon: Icon }) => <button type="button" className="scratch-tool" aria-pressed={tool === id} key={id} onClick={() => setTool(id)}><Icon size={18}/>{label}</button>)}</div>
        <div className="scratchpad-colors" role="group" aria-label="ألوان القلم">{colors.map(c => <button type="button" key={c.value} aria-label={`لون ${c.name}`} aria-pressed={color === c.value} className="scratch-color" style={{ '--ink': c.value } as React.CSSProperties} onClick={() => { setColor(c.value); setTool('pen'); }}/>)}</div>
        <label className="scratchpad-size">حجم القلم<input aria-label="حجم القلم" type="range" min="1" max="16" value={size} onChange={e => setSize(Number(e.target.value))}/><span>{size}</span></label>
        <div className="scratchpad-tools"><button type="button" className="scratch-tool" aria-label="تراجع عن آخر خط" disabled={!drawing.strokes.length} onClick={() => update(undoDrawing(drawing))}><Undo2 size={18}/></button><button type="button" className="scratch-tool" aria-label="إعادة آخر خط" disabled={!drawing.undone.length} onClick={() => update(redoDrawing(drawing))}><Redo2 size={18}/></button><button type="button" className="scratch-tool" aria-label="مسح المسودة" disabled={!drawing.strokes.length} onClick={() => setClearConfirm(true)}><Trash2 size={18}/></button></div>
        <div className="scratchpad-tools"><button type="button" className="scratch-tool" aria-label="تصغير الكتابة" disabled={drawing.view.scale <= .25} onClick={() => zoom(1 / 1.25)}><ZoomOut size={18}/></button><output aria-label="نسبة التكبير">{Math.round(drawing.view.scale * 100)}٪</output><button type="button" className="scratch-tool" aria-label="تكبير الكتابة" disabled={drawing.view.scale >= 4} onClick={() => zoom(1.25)}><ZoomIn size={18}/></button><button type="button" className="scratch-tool" aria-label="إعادة موضع اللوحة" onClick={() => update({ ...drawing, view: emptyDrawing().view })}><RotateCcw size={18}/></button></div>
      </div>
      {clearConfirm && <div className="scratchpad-confirm"><span>مسح مسودة هذا السؤال بالكامل؟</span><button type="button" className="secondary-button small" onClick={() => setClearConfirm(false)}>إلغاء المسح</button><button type="button" className="primary-button small" onClick={() => { update(emptyDrawing()); setClearConfirm(false); }}>تأكيد المسح</button></div>}
      <p className="scratchpad-note">للتحرك اختر اليد، أو استخدم إصبعين للتحريك والتكبير. تبقى مسودة كل سؤال أثناء تنقلك هنا، وتُمسح عند مغادرة الاختبار أو تحديث الصفحة.</p>
    </>}
  </section>;
}
