import { useState } from 'react';
import { isoWeek, todayStr } from '../lib/calc';
import { recipesForWeek, RECIPES } from '../data/recipes';
import { actions } from '../lib/store';
import { Modal, celebrate, NumberInput } from './ui';

function RecipeCard({ r, open, onToggle, footer, fav, onFav }) {
  return (
    <div className="card recipe">
      <div className="recipe-row">
      <button className="recipe-head" onClick={onToggle}>
        <span className="recipe-emoji">{r.emoji || '🥗'}</span>
        <span className="grow"><b>{r.name}</b><br />
          <span className="muted">{r.kcal} kcal · {r.protein || 0} g protein{r.protein >= 30 ? ' 💪' : ''}{r.min ? ` · ${r.min} min` : ''}</span>
          {r.by && <><br /><span className="tag">av {r.by}</span></>}
        </span>
        <span>{open ? '▴' : '▾'}</span>
      </button>
      {onFav && <button className={'fav-btn' + (fav ? ' on' : '')} onClick={onFav} aria-label={fav ? 'Ta bort favorit' : 'Spara som favorit'}>{fav ? '❤️' : '🤍'}</button>}
      </div>
      {open && (
        <div className="recipe-body">
          {r.ing?.length > 0 && <><h4>Du behöver</h4><ul>{r.ing.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
          {r.steps?.length > 0 && <><h4>Gör så här</h4><ol>{r.steps.map((x, i) => <li key={i}>{x}</li>)}</ol></>}
          <div className="grid2">
            {['lunch', 'middag'].map((meal) => (
              <button key={meal} className="btn ghost" onClick={() => { actions.add('food', { meal, name: r.name, kcal: r.kcal, protein: r.protein || 0 }); celebrate('Smaklig måltid! Kör! 😋'); }}>
                Ät som {meal}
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
  ];
  const favList = favs.map((n) => all.find((x) => x.r.name === n)).filter(Boolean);
  const card = (key, r, footer) => (
    <RecipeCard key={key} r={r} open={open === key} onToggle={() => setOpen(open === key ? null : key)} footer={footer} fav={isFav(r)} onFav={() => toggleFav(r)} />
  );

  return (
    <div className="page">
      {favList.length > 0 && <>
        <h2>❤️ Mina favoriter</h2>
        {favList.map((x) => card('f' + x.key, x.r))}
      </>}
      <div className="between">
        <h2>🥗 Våra recept</h2>
        <button className="btn small-btn" onClick={() => setEditing({})}>＋ Lägg till</button>
      </div>
      {ours.length === 0 && <div className="card"><p className="muted">Har du ett grymt nyttigt recept? Lägg till det så ser ni båda det här. T.ex. Linneas dundersallad 🥗💥</p></div>}
      {ours.map((e) => card(e.id, { ...e.data, by: nameOf(e.userId) }, e.userId === s.me && <button className="btn ghost" onClick={() => setEditing(e)}>Ändra receptet</button>))}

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

function EditRecipe({ entry, onClose }) {
  const d = entry.data || {};
  const [r, setR] = useState({
    emoji: d.emoji || '🥗', name: d.name || '', kcal: d.kcal ?? '', protein: d.protein ?? '', min: d.min ?? '',
    ing: (d.ing || []).join('\n'), steps: (d.steps || []).join('\n'),
  });
  const f = (k) => (v) => setR({ ...r, [k]: v });
  const valid = r.name.trim() && Number(r.kcal) > 0;
  const lines = (t) => t.split('\n').map((x) => x.trim()).filter(Boolean);
  const save = async () => {
    const data = { emoji: r.emoji || '🥗', name: r.name.trim(), kcal: Math.round(Number(r.kcal)), protein: Math.round(Number(r.protein)) || 0, min: Math.round(Number(r.min)) || 0, ing: lines(r.ing), steps: lines(r.steps) };
    if (entry.id) await actions.remove(entry.id);
    actions.add('recipe', data);
    celebrate(entry.id ? 'Sparat! ✨' : 'Nytt recept! Masterchef-vibbar! 👩‍🍳🔥');
    onClose();
  };
  return (
    <Modal title={entry.id ? 'Ändra recept' : 'Nytt recept'} onClose={onClose}>
      <div className="row-add">
        <input className="emoji-in" value={r.emoji} onChange={(e) => f('emoji')(e.target.value)} aria-label="Emoji" />
        <input placeholder="Namn, t.ex. Linneas dundersallad" value={r.name} onChange={(e) => f('name')(e.target.value)} />
      </div>
      <div className="row3">
        <label>kcal/portion<NumberInput value={r.kcal} onChange={f('kcal')} /></label>
        <label>Protein (g)<NumberInput value={r.protein} onChange={f('protein')} /></label>
        <label>Minuter<NumberInput value={r.min} onChange={f('min')} /></label>
      </div>
      <label>Ingredienser (en per rad)<textarea rows={5} value={r.ing} onChange={(e) => f('ing')(e.target.value)} placeholder={'200 g kyckling\nSpenat\nFeta'} /></label>
      <label>Gör så här (ett steg per rad)<textarea rows={4} value={r.steps} onChange={(e) => f('steps')(e.target.value)} placeholder={'Stek kycklingen\nBlanda allt'} /></label>
      <button className="btn big" disabled={!valid} onClick={save}>Spara receptet 🥗</button>
      {entry.id && <button className="btn ghost" onClick={() => { actions.remove(entry.id); onClose(); }}>Ta bort receptet</button>}
    </Modal>
  );
}
