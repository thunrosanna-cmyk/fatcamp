import { useState } from 'react';
import { isoWeek, todayStr } from '../lib/calc';
import { recipesForWeek } from '../data/recipes';
import { actions } from '../lib/store';
import { celebrate } from './ui';

export default function Recipes({ now }) {
  const [offset, setOffset] = useState(0);
  const week = isoWeek(todayStr(now)) + offset;
  const list = recipesForWeek(week);
  const [open, setOpen] = useState(null);
  return (
    <div className="page">
      <div className="between">
        <button className="icon-btn" onClick={() => setOpen(null) || setOffset(offset - 1)} aria-label="Förra veckan">‹</button>
        <h2 className="center-text">Veckans recept · v.{week}</h2>
        <button className="icon-btn" onClick={() => setOpen(null) || setOffset(offset + 1)} aria-label="Nästa vecka">›</button>
      </div>
      <p className="muted center-text">Proteinrikt, mättande och snällt mot kalorierna. Kör! 💪</p>
      {list.map((r, i) => (
        <div className="card recipe" key={r.name}>
          <button className="recipe-head" onClick={() => setOpen(open === i ? null : i)}>
            <span className="recipe-emoji">{r.emoji}</span>
            <span className="grow"><b>{r.name}</b><br /><span className="muted">{r.kcal} kcal · {r.protein} g protein{r.protein >= 30 ? ' 💪' : ''} · {r.min} min</span></span>
            <span>{open === i ? '▴' : '▾'}</span>
          </button>
          {open === i && (
            <div className="recipe-body">
              <h4>Du behöver</h4>
              <ul>{r.ing.map((x) => <li key={x}>{x}</li>)}</ul>
              <h4>Gör så här</h4>
              <ol>{r.steps.map((x) => <li key={x}>{x}</li>)}</ol>
              <div className="grid2">
                {['lunch', 'middag'].map((meal) => (
                  <button key={meal} className="btn ghost" onClick={() => { actions.add('food', { meal, name: r.name, kcal: r.kcal, protein: r.protein }); celebrate('Smaklig måltid! 😋'); }}>
                    Ät som {meal}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
