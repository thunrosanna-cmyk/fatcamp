import { useState } from 'react';
import { shrink, uploadPhoto } from '../lib/photos';
import { hasBackend } from '../config';

const LINES = ['Ju fulare desto bättre! 😂', 'Svett = fett som gråter 💦', 'Den där blicken. Odödlig! 🫠', 'Snygg du kommer bli! 🔥'];

// Svettig selfie efter passet. onChange(path) när bilden är uppladdad.
export default function SweatyPhoto({ onChange }) {
  const [st, setSt] = useState(null); // { preview, busy, error }
  if (!hasBackend) return null;
  const pick = async (file) => {
    if (!file) return;
    try {
      const img = await shrink(file, 900);
      setSt({ preview: img.preview, busy: true });
      onChange(null, true);
      const path = await uploadPhoto(img.blob);
      setSt({ preview: img.preview, busy: false, error: path ? null : 'Kunde inte ladda upp, testa igen! 📸' });
      onChange(path, false);
    } catch {
      setSt({ error: 'Kunde inte läsa bilden, testa igen! 📸' });
      onChange(null, false);
    }
  };
  return (
    <div className="sweaty">
      <label className="photo-btn sweaty-btn">
        <input type="file" accept="image/*" capture="user" hidden onChange={(e) => pick(e.target.files?.[0])} />
        💦 {st?.preview ? 'Ta en ny' : 'Svettig selfie. Fulast vinner! 😂'}
      </label>
      {st && (
        <div className="photo-card">
          {st.preview && <img src={st.preview} alt="Svettig selfie" />}
          <div className="grow">
            {st.busy && <p className="muted">Laddar upp svetten… 💦</p>}
            {!st.busy && !st.error && <p><b>{LINES[Math.floor(Math.random() * LINES.length)]}</b></p>}
            {st.error && <p className="err">{st.error}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
