import { useState } from 'react';
import { isoWeek, todayStr } from '../lib/calc';
import { recipesForWeek, RECIPES } from '../data/recipes';
import { BASICS, BASIC_MEALS } from '../data/basics';
import { actions } from '../lib/store';
import { Modal, celebrate, NumberInput } from './ui';
import { recipeAI, shrink, uploadPhoto, usePhotoUrl } from '../lib/photos';
import { hasBackend } from '../config';
import { AutoText, Thumb } from './Today';
import { findPhoto, cropTo } from '../lib/crop';
import Cropper from './Cropper';

function RecipeCard({ r, open, onToggle, footer, fav, onFav, onEdit }) {
  return (
    <div className="card recipe">
      <div className="recipe-row">
      <button className="recipe-head" onClick={onToggle}>
        {r.photo ? <Thumb path={r.photo} className="recipe-thumb" /> : <span className="recipe-emoji">{r.emoji || '🥗'}</span>}
        <span className="grow"><b>{r.name}</b><br />
          <span className="muted">{r.kcal} kcal · {r.protein || 0} g protein{r.protein >= 30 ? ' 💪' : ''}{r.min ? ` · ${r.min} min` : ''}</span>
          {r.by && <><br /><span className="tag">av {r.by}</span></>}
        </span>
        <span>{open ? '▴' : '▾'}</span>
      </button>
      {onEdit && <button className="fav-btn edit-btn" onClick={onEdit} aria-label="Ändra receptet">✏️</button>}
      {onFav && <button className={'fav-btn' + (fav ? ' on' : '')} onClick={onFav} aria-label={fav ? 'Ta bort favorit' : 'Spara som favorit'}>{fav ? '❤️' : '🤍'}</button>}
      </div>
      {open && (
        <div className="recipe-body">
          {r.photo && <Thumb path={r.photo} className="recipe-img" />}
          {r.ing?.length > 0 && <><h4>Du behöver{r.portions ? ` (${r.portions} portioner)` : ''}</h4><ul>{r.ing.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
          {r.dressing?.length > 0 && <><h4>Dressing</h4><ul>{r.dressing.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
          {r.steps?.length > 0 && <><h4>Gör så här</h4><ol>{r.steps.map((x, i) => <li key={i}>{x}</li>)}</ol></>}
          <div className="grid2">
            {(r.meal ? [r.meal] : ['lunch', 'middag']).map((meal) => (
              <button key={meal} className="btn ghost" onClick={() => { actions.add('food', { meal, name: r.name, kcal: r.kcal, protein: r.protein || 0 }); celebrate('Smaklig måltid! Kör! 😋'); }}>
                Ät som {meal === 'mellis' ? 'mellanmål' : meal}
              </button>
            ))}
          </div>
          {footer}
        </div>
      )}
    </div>
  );
}

export default function Recipes({ s, now }) {
  const [offset, setOffset] = useState(0);
  const week = isoWeek(todayStr(now)) + offset;
  const list = recipesForWeek(week);
  const [open, setOpen] = useState(null);
  const [editing, setEditing] = useState(null);
  const ours = (s?.entries || []).filter((e) => e.kind === 'recipe').sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const nameOf = (id) => s?.profiles?.[id]?.name || 'Kompisen';
  const favs = s?.profiles?.[s?.me]?.favorites || [];
  const isFav = (r) => favs.includes(r.name);
  const toggleFav = (r) => {
    const on = !isFav(r);
    actions.setProfile({ favorites: on ? [...favs, r.name] : favs.filter((n) => n !== r.name) });
    if (on) celebrate('Sparad som favorit! ❤️ Bra val!');
  };
  const all = [
    ...ours.map((e) => ({ key: e.id, r: { ...e.data, by: nameOf(e.userId) } })),
    ...RECIPES.map((r) => ({ key: 'b' + r.name, r })),
    ...BASICS.map((r) => ({ key: 's' + r.name, r })),
  ];
  const [bMeal, setBMeal] = useState(() => { const h = now?.getHours?.() ?? 12; return h < 10 ? 'frukost' : h < 14 ? 'lunch' : h < 17 ? 'mellis' : 'middag'; });
  const favList = favs.map((n) => all.find((x) => x.r.name === n)).filter(Boolean);
  const card = (key, r, footer, onEdit) => (
    <RecipeCard key={key} r={r} open={open === key} onToggle={() => setOpen(open === key ? null : key)} footer={footer} fav={isFav(r)} onFav={() => toggleFav(r)} onEdit={onEdit} />
  );

  return (
    <div className="page">
      {favList.length > 0 && <>
        <h2>❤️ Mina favoriter</h2>
        {favList.map((x) => card('f' + x.key, x.r))}
      </>}
      <h2>🎯 Standardmål</h2>
      <p className="muted">Snabbt, proteinrikt och snålt på kalorier. Välj en per måltid, så landar dagen runt 1400–1500 kcal och massor av protein. 💪</p>
      <div className="prog-kinds">
        {BASIC_MEALS.map((m) => (
          <button key={m.id} className={'chip' + (bMeal === m.id ? ' on' : '')} onClick={() => setBMeal(m.id)}>{m.emoji} {m.label}</button>
        ))}
      </div>
      {BASICS.filter((r) => r.meal === bMeal).map((r) => card('s' + r.name, r))}

      <div className="between">
        <h2>🥗 Våra recept</h2>
        <button className="btn small-btn" onClick={() => setEditing({})}>＋ Lägg till</button>
      </div>
      {ours.length === 0 && <div className="card"><p className="muted">Har du ett grymt nyttigt recept? Lägg till det så ser ni båda det här. T.ex. Linneas dundersallad 🥗💥</p></div>}
      {ours.map((e) => card(e.id, { ...e.data, by: nameOf(e.userId) }, e.userId === s.me && <button className="btn ghost" onClick={() => setEditing(e)}>✏️ Ändra eller byt namn</button>, e.userId === s.me ? () => setEditing(e) : null))}

      <div className="between" style={{ marginTop: 8 }}>
        <button className="icon-btn" onClick={() => setOffset(offset - 1)} aria-label="Förra veckan">‹</button>
        <h2 className="center-text">Veckans recept · v.{week}</h2>
        <button className="icon-btn" onClick={() => setOffset(offset + 1)} aria-label="Nästa vecka">›</button>
      </div>
      <p className="muted center-text">Proteinrikt, mättande och snällt mot kalorierna. Kör! 💪</p>
      {list.map((r, i) => card('w' + i, r))}

      {editing && <EditRecipe entry={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

const UNITS = ['', 'st', 'näve', 'dl', 'msk', 'tsk', 'krm', 'g', 'kg', 'ml', 'l', 'klyfta', 'burk', 'paket', 'nypa'];
const fmtIng = (x) => [x.amount, x.unit, x.name].map((s) => String(s || '').trim()).filter(Boolean).join(' ');
// Gamla recept har ingredienser som text: "4 st morot" → { amount, unit, name }
function parseIng(line) {
  const m = String(line).trim().match(/^([\d.,/½¼¾]+)?\s*([a-zåäö]+)?\s+(.*)$/i);
  if (m && m[1] && UNITS.includes((m[2] || '').toLowerCase())) return { amount: m[1], unit: m[2].toLowerCase(), name: m[3] };
  if (m && m[1]) return { amount: m[1], unit: '', name: `${m[2] || ''} ${m[3]}`.trim() };
  return { amount: '', unit: '', name: String(line).trim() };
}
const blank = () => ({ amount: '', unit: '', name: '' });

function IngRows({ rows, setRows, placeholder }) {
  const upd = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <div className="ing-rows">
      {rows.map((r, i) => (
        <div key={i} className="ing-row">
          <input className="ing-amt" inputMode="decimal" placeholder="Antal" value={r.amount} onChange={(e) => upd(i, 'amount', e.target.value)} />
          <select className="ing-unit" value={r.unit} onChange={(e) => upd(i, 'unit', e.target.value)} aria-label="Enhet">
            {UNITS.map((u) => <option key={u} value={u}>{u || '–'}</option>)}
          </select>
          <input className="ing-name" placeholder={i === 0 ? placeholder : ''} value={r.name} onChange={(e) => upd(i, 'name', e.target.value)} />
          <button type="button" className="icon-btn small" onClick={() => setRows(rows.length > 1 ? rows.filter((_, j) => j !== i) : [blank()])} aria-label="Ta bort">✕</button>
        </div>
      ))}
      <button type="button" className="btn ghost small-btn" onClick={() => setRows([...rows, blank()])}>＋ Lägg till rad</button>
    </div>
  );
}

function EditRecipe({ entry, onClose }) {
  const d = entry.data || {};
  const [r, setR] = useState({
    emoji: d.emoji || '🥗', name: d.name || '', kcal: d.kcal ?? '', protein: d.protein ?? '', min: d.min ?? '', portions: d.portions ?? '2',
    steps: (d.steps || []).join('\n'),
  });
  const [ing, setIng] = useState(() => (d.ingRows?.length ? d.ingRows : (d.ing || []).map(parseIng)).concat(d.ing?.length || d.ingRows?.length ? [] : [blank()]));
  const [dress, setDress] = useState(() => (d.dressRows?.length ? d.dressRows : (d.dressing || []).map(parseIng)).concat(d.dressing?.length || d.dressRows?.length ? [] : [blank()]));
  const [ai, setAi] = useState(null); // { busy, msg, error }
  const [pic, setPic] = useState(d.photo ? { path: d.photo } : null); // receptbild { path, preview }
  const [lastShot, setLastShot] = useState(null); // senaste AI-fotot, kan användas som receptbild
  const addPic = async (img) => {
    setPic({ preview: img.preview, busy: true });
    const path = await uploadPhoto(img.blob);
    if (path) setPic({ path, preview: img.preview });
    else { setPic(null); setAi({ error: 'Bilden kunde inte laddas upp, testa igen 📸' }); }
  };
  const pickPic = async (file) => { if (!file) return; const img = await shrink(file, 1400); setLastShot(img); addPic(img); };
  const f = (k) => (v) => setR((x) => ({ ...x, [k]: v }));
  const valid = r.name.trim() && Number(r.kcal) > 0;
  const lines = (txt) => txt.split('\n').map((x) => x.trim()).filter(Boolean);
  const clean = (rows) => rows.filter((x) => x.name.trim());

  const fill = (res, all) => {
    setR((x) => ({
      ...x,
      kcal: String(Math.round(res.kcal_per_portion)), protein: String(Math.round(res.protein_per_portion)),
      ...(all ? { name: x.name || res.name, emoji: res.emoji || x.emoji, min: String(Math.round(res.minutes || 0) || x.min), portions: String(res.portions || x.portions), steps: x.steps || (res.steps || []).join('\n') } : {}),
    }));
    if (all) {
      if (res.ingredients?.length) setIng(res.ingredients);
      if (res.dressing?.length) setDress(res.dressing);
    }
  };
  const calc = async () => {
    const list = [...clean(ing).map(fmtIng), ...(clean(dress).length ? ['Dressing:', ...clean(dress).map(fmtIng)] : [])];
    if (!list.length) { setAi({ error: 'Skriv in några ingredienser först! 🥕' }); return; }
    setAi({ busy: true, msg: 'Räknar på receptet… 🧮✨' });
    try {
      const res = await recipeAI({ text: `${r.name || 'Recept'}, ${r.portions || 2} portioner\n${list.join('\n')}` });
      fill(res, false);
      setAi({ msg: res.comment });
    } catch (e) { setAi({ error: e.message }); }
  };
  const readImg = async (img) => {
    setAi({ busy: true, msg: 'Läser receptet och räknar kcal… 📖✨' });
    try {
      const res = await recipeAI({ image: img.base64, mediaType: 'image/jpeg' });
      fill(res, true);
      setAi({ msg: `${res.comment} Kolla att allt stämmer, sen Spara!` });
    } catch (e) { setAi({ error: e.message || 'Kunde inte läsa bilden 📸' }); }
  };
  // En knapp: bilden blir receptbild OCH AI:n läser av den och fyller i allt
  const photo = async (file) => {
    if (!file) return;
    const img = await shrink(file, 1400);
    setLastShot(img);
    readImg(img);
    // Skärmdump med text? Klipp ut bara matfotot automatiskt
    const box = await findPhoto(img.preview).catch(() => null);
    addPic(box ? await cropTo(img.preview, box) : img);
    if (box) setCropBox(box);
  };
  const [cropping, setCropping] = useState(false);
  const [cropBox, setCropBox] = useState(null);
  const picUrl = usePhotoUrl(pic?.path && !lastShot ? pic.path : null);
  const cropSrc = lastShot?.preview || picUrl;
  const doCrop = async (box) => {
    setCropping(false); setCropBox(box);
    try { addPic(await cropTo(cropSrc, box)); } catch { setAi({ error: 'Kunde inte beskära bilden 😕' }); }
  };

  const save = async () => {
    const ingRows = clean(ing), dressRows = clean(dress);
    const data = {
      emoji: r.emoji || '🥗', name: r.name.trim(), kcal: Math.round(Number(r.kcal)), protein: Math.round(Number(r.protein)) || 0, min: Math.round(Number(r.min)) || 0,
      portions: Math.round(Number(r.portions)) || 0,
      ...(pic?.path ? { photo: pic.path } : {}),
      ing: ingRows.map(fmtIng), ingRows, dressing: dressRows.map(fmtIng), dressRows, steps: lines(r.steps),
    };
    if (entry.id) await actions.remove(entry.id);
    actions.add('recipe', data);
    celebrate(entry.id ? 'Sparat! ✨' : 'Nytt recept! Masterchef-vibbar! 👩‍🍳🔥');
    onClose();
  };
  return (
    <Modal title={entry.id ? 'Ändra recept' : 'Nytt recept'} onClose={onClose}>
      {hasBackend && (
        <label className="photo-btn">
          <input type="file" accept="image/*" hidden onChange={(e) => photo(e.target.files?.[0])} />
          📸 Lägg in recept från bild
          <span className="small">Skärmdump, kokbok eller foto på rätten. AI:n fyller i namn, ingredienser, steg och kcal.</span>
        </label>
      )}
      {hasBackend && (
        <div className="recipe-pic">
          {pic ? (
            <>
              {pic.preview ? <img src={pic.preview} alt="" className="recipe-img" /> : <Thumb path={pic.path} className="recipe-img" />}
              {cropSrc && <button type="button" className="btn ghost" onClick={() => setCropping(true)}>✂️ Beskär bilden</button>}
              <div className="grid2">
                <label className="btn ghost">Byt bild<input type="file" accept="image/*" hidden onChange={(e) => pickPic(e.target.files?.[0])} /></label>
                <button type="button" className="btn ghost" onClick={() => setPic(null)}>Ta bort bild</button>
              </div>
              {pic.busy && <p className="muted small">Laddar upp… 📤</p>}
              {lastShot && !ai?.busy && <button type="button" className="btn ai-btn" onClick={() => readImg(lastShot)}>✨ Läs av bilden och fyll i receptet</button>}
            </>
          ) : (
            <>
              <label className="btn ghost">🖼️ Bara bild (utan AI)<input type="file" accept="image/*" hidden onChange={(e) => pickPic(e.target.files?.[0])} /></label>
            </>
          )}
        </div>
      )}
      {cropping && cropSrc && <Cropper src={cropSrc} initial={cropBox} onDone={doCrop} onClose={() => setCropping(false)} />}
      <div className="row-add">
        <input className="emoji-in" value={r.emoji} onChange={(e) => f('emoji')(e.target.value)} aria-label="Emoji" />
        <input placeholder="Namn, t.ex. Linneas dundersallad" value={r.name} onChange={(e) => f('name')(e.target.value)} />
      </div>
      <h4>Ingredienser</h4>
      <IngRows rows={ing} setRows={setIng} placeholder="t.ex. Morot" />
      <h4>Dressing (valfritt)</h4>
      <IngRows rows={dress} setRows={setDress} placeholder="t.ex. Olivolja" />
      <div className="row3">
        <label>Portioner<NumberInput value={r.portions} onChange={f('portions')} /></label>
        <label>Minuter<NumberInput value={r.min} onChange={f('min')} /></label>
        <span />
      </div>
      {hasBackend && <button type="button" className="btn ai-btn" disabled={ai?.busy} onClick={calc}>✨ Räkna kcal och protein åt mig</button>}
      {ai && <p className={ai.error ? 'err' : 'muted'}>{ai.error || ai.msg}</p>}
      <div className="row3">
        <label>kcal/portion<NumberInput value={r.kcal} onChange={f('kcal')} /></label>
        <label>Protein (g)<NumberInput value={r.protein} onChange={f('protein')} /></label>
        <span />
      </div>
      <label>Gör så här (ett steg per rad)<AutoText rows={4} value={r.steps} onChange={f('steps')} placeholder={'Strimla kålen\nBlanda allt med dressingen'} /></label>
      <button className="btn big" disabled={!valid || pic?.busy} onClick={save}>Spara receptet 🥗</button>
      {entry.id && <button className="btn ghost" onClick={() => { actions.remove(entry.id); onClose(); }}>Ta bort receptet</button>}
    </Modal>
  );
}
