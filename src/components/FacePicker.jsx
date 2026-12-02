import { useRef, useState } from 'react';
import { actions, supabase } from '../lib/store';
import { uploadPhoto } from '../lib/photos';
import { Modal, celebrate } from './ui';

const VIEW = 220, OUT = 256;

// Välj ett foto, dra och zooma så ansiktet hamnar i cirkeln, spara som spelfigurens huvud
export default function FacePicker({ onClose, target, name }) {
  const [img, setImg] = useState(null); // { el, src }
  const [zoom, setZoom] = useState(1);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const drag = useRef(null);

  const load = (file) => {
    if (!file) return;
    const src = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => { setImg({ el, src }); setZoom(1); setOff({ x: 0, y: 0 }); };
    el.src = src;
  };
  // Bildens storlek i förhandsvisningen (täcker cirkeln vid zoom 1)
  const base = img ? VIEW / Math.min(img.el.naturalWidth, img.el.naturalHeight) : 1;
  const w = img ? img.el.naturalWidth * base * zoom : 0;
  const h = img ? img.el.naturalHeight * base * zoom : 0;
  const clamp = (o) => ({ x: Math.max(-(w - VIEW) / 2, Math.min((w - VIEW) / 2, o.x)), y: Math.max(-(h - VIEW) / 2, Math.min((h - VIEW) / 2, o.y)) });
  const o = clamp(off);

  const down = (e) => { drag.current = { x: e.clientX, y: e.clientY, o }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { if (drag.current) setOff({ x: drag.current.o.x + e.clientX - drag.current.x, y: drag.current.o.y + e.clientY - drag.current.y }); };
  const up = () => { drag.current = null; };

  const save = async () => {
    setBusy(true);
    const c = document.createElement('canvas');
    c.width = c.height = OUT;
    const k = OUT / VIEW;
    c.getContext('2d').drawImage(img.el, (VIEW / 2 - w / 2 + o.x) * k, (VIEW / 2 - h / 2 + o.y) * k, w * k, h * k);
    let avatar;
    if (supabase) {
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
      avatar = await uploadPhoto(blob);
    } else avatar = c.toDataURL('image/jpeg', 0.8);
    setBusy(false);
    if (!avatar) return celebrate('Kunde inte spara bilden, testa igen! 📸');
    const me = actions.getState().me;
    if (!target || target === me) actions.setProfile({ avatar });
    else actions.setProfile({ faces: { ...(actions.getState().profiles[me]?.faces || {}), [target]: avatar } });
    celebrate('Snygg figur! Nu kör vi mot Aperolen! 👙🍹');
    onClose();
  };

  return (
    <Modal title={name ? `${name}s spelfigur 👙` : 'Din spelfigur 👙'} onClose={onClose}>
      <p className="muted">Välj en bild på ansiktet. Dra och zooma så ansiktet fyller cirkeln. Bara ni två ser den.</p>
      <label className="photo-btn">
        <input type="file" accept="image/*" hidden onChange={(e) => load(e.target.files?.[0])} />
        📸 {img ? 'Välj en annan bild' : 'Välj bild eller ta selfie'}
      </label>
      {img && (
        <>
          <div className="face-crop" style={{ width: VIEW, height: VIEW }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <img src={img.src} alt="" draggable={false} style={{ width: w, height: h, transform: `translate(${VIEW / 2 - w / 2 + o.x}px, ${VIEW / 2 - h / 2 + o.y}px)` }} />
          </div>
          <label>Zoom<input type="range" min="1" max="4" step="0.02" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} /></label>
          <button className="btn big" disabled={busy} onClick={save}>{busy ? 'Sparar…' : 'Spara min figur 👙'}</button>
        </>
      )}
    </Modal>
  );
}
