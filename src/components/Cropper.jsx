import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Modal } from './ui';

// Enkel beskärning: dra i rutan för att flytta, dra i hörnet för att ändra storlek
export default function Cropper({ src, initial, onDone, onClose }) {
  const [box, setBox] = useState(initial || { x: 0.1, y: 0.1, w: 0.8, h: 0.5 });
  const wrap = useRef(null);
  const drag = useRef(null);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const start = (mode) => (e) => {
    e.preventDefault(); e.stopPropagation();
    const r = wrap.current.getBoundingClientRect();
    drag.current = { mode, r, sx: e.clientX, sy: e.clientY, b: box };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const g = drag.current; if (!g) return;
    const dx = (e.clientX - g.sx) / g.r.width, dy = (e.clientY - g.sy) / g.r.height;
    if (g.mode === 'move') setBox({ ...g.b, x: clamp(g.b.x + dx, 0, 1 - g.b.w), y: clamp(g.b.y + dy, 0, 1 - g.b.h) });
    else setBox({ ...g.b, w: clamp(g.b.w + dx, 0.08, 1 - g.b.x), h: clamp(g.b.h + dy, 0.06, 1 - g.b.y) });
  };
  const end = () => { drag.current = null; };
  const pct = (v) => `${v * 100}%`;
  return createPortal(
    <Modal title="✂️ Beskär bilden" onClose={onClose}>
      <p className="muted small">Dra rutan till maten. Dra i hörnet nere till höger för att ändra storlek.</p>
      <div className="crop-wrap" ref={wrap}>
        <img src={src} alt="" draggable={false} crossOrigin="anonymous" />
        <div className="crop-box" style={{ left: pct(box.x), top: pct(box.y), width: pct(box.w), height: pct(box.h) }}
          onPointerDown={start('move')} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
          <span className="crop-handle" onPointerDown={start('size')} onPointerMove={move} onPointerUp={end} onPointerCancel={end} />
        </div>
      </div>
      <div className="grid2">
        <button className="btn ghost" onClick={() => setBox({ x: 0, y: 0, w: 1, h: 1 })}>Hela bilden</button>
        <button className="btn" onClick={() => onDone(box)}>✅ Klar</button>
      </div>
    </Modal>,
    document.body,
  );
}
