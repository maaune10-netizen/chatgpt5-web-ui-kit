import { useEffect, useRef, useState, type PointerEvent } from 'react';

/*
 * لوحة رسم بسيطة تُغذّي نفس مسار المرفقات.
 * الشكل الحيّ لـSketch لم يُلتقط؛ هذه واجهة وظيفية مصغّرة، لا ادّعاء مطابقة.
 */
export function SketchPad({ onClose, onAttach }: { onClose: () => void; onAttach: (file: File) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [empty, setEmpty] = useState(true);
  const [color, setColor] = useState('#111111');
  const [size, setSize] = useState(4);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const c = canvasRef.current;
    if (c) {
      const ctx = c.getContext('2d');
      if (ctx) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); }
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (c.width / r.width), y: (e.clientY - r.top) * (c.height / r.height) };
  };

  const start = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    last.current = point(e);
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const c = canvasRef.current!;
    const ctx = c.getContext('2d');
    if (!ctx || !last.current) return;
    const p = point(e);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
    if (empty) setEmpty(false);
  };
  const end = () => { drawing.current = false; last.current = null; };

  const clear = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (c && ctx) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); }
    setEmpty(true);
  };

  const attach = () => {
    const c = canvasRef.current;
    if (!c || empty) return;
    c.toBlob((blob) => {
      if (!blob) return;
      onAttach(new File([blob], `sketch-${Date.now()}.png`, { type: 'image/png' }));
    }, 'image/png');
  };

  return (
    <div className="fixed inset-0 z-[200] grid place-items-center" style={{ background: 'rgba(0,0,0,0.55)' }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label="Sketch" className="w-[min(720px,92vw)] overflow-hidden rounded-2xl" style={{ background: 'var(--c-raised)', border: '1px solid var(--c-line)', boxShadow: '0 10px 40px rgba(0,0,0,0.55)' }}>
        <div className="flex items-center gap-3 px-4" style={{ height: 56 }}>
          <p className="flex-1" style={{ fontSize: 16, fontWeight: 600 }}>Sketch</p>
          <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10" aria-label="Close sketch">×</button>
        </div>
        <div className="px-4 pb-2">
          <canvas
            ref={canvasRef}
            width={672}
            height={420}
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            className="w-full touch-none rounded-xl"
            style={{ display: 'block', background: '#fff', cursor: 'crosshair', aspectRatio: '8 / 5' }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 px-4 pb-4">
          <label className="flex items-center gap-2" style={{ fontSize: 13, color: 'var(--c-muted)' }}>
            Color
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Brush color" style={{ width: 32, height: 28, border: 'none', background: 'transparent' }} />
          </label>
          <label className="flex items-center gap-2" style={{ fontSize: 13, color: 'var(--c-muted)' }}>
            Size
            <input type="range" min={2} max={16} value={size} onChange={(e) => setSize(Number(e.target.value))} aria-label="Brush size" />
          </label>
          <button type="button" onClick={clear} className="rounded-full px-3" style={{ height: 32, background: 'var(--c-active)', fontSize: 13 }}>Clear</button>
          <span className="flex-1" />
          <button type="button" onClick={attach} disabled={empty} className="rounded-full px-4 font-medium disabled:opacity-40" style={{ height: 36, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 14 }}>Attach</button>
        </div>
      </div>
    </div>
  );
}
