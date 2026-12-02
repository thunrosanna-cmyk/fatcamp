import Insights from './Insights';
import { streak, dayStats } from '../lib/derive';
import { todayStr } from '../lib/calc';
import { useState } from 'react';
import { actions } from '../lib/store';
import { celebrate } from './ui';

// Puls & rutin: fokus på hur bra allt går, inte på vågen
export default function Routine({ entries, profile, now }) {
  const today = todayStr(now);
  const st = streak(entries, today);
  const month = today.slice(0, 7);
  const workouts = entries.filter((e) => e.kind === 'workout');
  const monthWorkouts = workouts.filter((e) => e.date.startsWith(month)).length;
  const minutes = workouts.reduce((a, e) => a + (Number(e.data.minutes) || 0), 0);
  const foodDays = new Set(entries.filter((e) => e.kind === 'food').map((e) => e.date)).size;
  const off = entries.filter((e) => e.kind === 'dayoff');
  const count = (r) => off.filter((e) => e.data.reason === r).length;
  const waterDays = entries.filter((e) => e.kind === 'water' && e.data.glasses >= 4).length;
  return (
    <div className="page">
      <h2 className="center-text">💓 Puls & rutin</h2>
      <p className="muted center-text">Det är vanorna som gör jobbet. Så här bra går det! 🔥</p>
      <Habits entries={entries} profile={profile} today={today} />
      <FoodHype entries={entries} profile={profile} today={today} />
      <div className="routine-grid">
        <div className="card rt"><b>{st}</b><span>dagar i rad 🔥</span></div>
        <div className="card rt"><b>{monthWorkouts}</b><span>pass i {new Date(today + 'T12:00:00').toLocaleDateString('sv-SE', { month: 'long' })} 💪</span></div>
        <div className="card rt"><b>{Math.round(minutes / 60)} h</b><span>svett totalt 💦</span></div>
        <div className="card rt"><b>{foodDays}</b><span>dagar med mat loggad ⭐</span></div>
        <div className="card rt"><b>{waterDays}</b><span>dagar med 1 liter vatten 💧</span></div>
        <div className="card rt"><b>{count('sjuk')} · {count('bakis')} · {count('vila')}</b><span>🤒 sjuk · 🥴 bakis · 😴 vila</span></div>
      </div>
      <Insights entries={entries} profile={profile} now={now} />
    </div>
  );
}

const HYPE = [
  [86, ['Matmaskin. Ingen kan stoppa dig! 👑', 'Disciplin på elitnivå. Fan vad bra du är! 🔥', 'Det här är vinnarbeteende. Snygg du kommer bli! 😍']],
  [60, ['Stark vecka! Lite till så är du ostoppbar 💪', 'Du håller i det nyttiga. Kaxigt bra! 🔥']],
  [30, ['Bra start! Varje dag inom målet räknas. Kör! 💥', 'Halvvägs till matmaskin. Nästa dag tar vi! 🥗']],
  [0, ['Ny dag, nytt läge. Logga och kör! 🔥', 'Inga ursäkter, bara nästa måltid. Nu fan kör vi! 💪']],
];

// Matpepp: hur bra du håller i det nyttiga
function FoodHype({ entries, profile, today }) {
  const start = [profile.startDate, ...entries.map((e) => e.date)].filter(Boolean).sort()[0] || today;
  const days = [];
  const d = new Date(today + 'T12:00:00');
  for (let i = 0; i < 7; i++) { days.unshift(todayStr(d)); d.setDate(d.getDate() - 1); }
  const info = days.map((ds) => {
    const s = dayStats(entries, profile, ds);
    const logged = s.foods.length > 0;
    const off = entries.find((e) => e.kind === 'dayoff' && e.date === ds);
    return { ds, logged, off: off && !logged ? ({ sjuk: '🤒', bakis: '🥴', vila: '😴' })[off.data.reason] || '😴' : null, ok: logged && s.remaining >= -100, prot: logged && s.protein >= s.proteinGoal };
  });
  const done = info.filter((x) => x.ds >= start && !x.off && (x.ds < today || x.ok));
  const den = Math.max(1, done.length);
  const okN = info.filter((x) => x.ok).length;
  const protN = info.filter((x) => x.prot).length;
  // Dagar i rad inom kalorimålet (idag räknas om den redan är inom)
  let run = 0;
  for (let i = info.length - 1; i >= 0; i--) {
    if (info[i].ok) run++;
    else if (info[i].ds === today || info[i].off) continue;
    else break;
  }
  const pct = done.length ? Math.round((okN / done.length) * 100) : 0;
  const lines = HYPE.find(([min]) => pct >= min)[1];
  const line = lines[(new Date(today).getDate() + okN) % lines.length];
  return (
    <div className="card food-hype">
      <div className="between"><h3>🥗 Matkoll senaste 7 dagarna</h3><span className="fh-pct">{pct}%</span></div>
      <div className="fh-days">
        {info.map((x) => (
          <div key={x.ds} className={'fh-day ' + (x.ok ? 'ok' : x.logged ? 'over' : x.off ? 'off' : x.ds === today ? 'today' : 'none')}>
            <span>{x.ok ? (x.prot ? '💪' : '✓') : x.logged ? '↑' : x.off || ''}</span>
            <small>{new Date(x.ds + 'T12:00:00').toLocaleDateString('sv-SE', { weekday: 'narrow' })}</small>
          </div>
        ))}
      </div>
      <div className="fh-hype">{line}</div>
      <div className="fh-stats">
        <div><b>{okN}/{den}</b><span>inom kcal</span></div>
        <div><b>{protN}/{den}</b><span>proteinmål 🍗</span></div>
        <div><b>{run}</b><span>dagar i rad 🔥</span></div>
      </div>
      <p className="muted small">✓ inom kalorierna · 💪 inom kalorierna + proteinmålet · ↑ över (helt okej, nästa dag kör vi!)</p>
    </div>
  );
}

// Dagens rutiner: bockas av automatiskt när du loggat, eller för hand
const AUTO = [
  { id: 'mat', e: '🍽️', label: 'Logga maten' },
  { id: 'kcal', e: '🎯', label: 'Inom kalorierna' },
  { id: 'protein', e: '🍗', label: 'Proteinmålet' },
  { id: 'vatten', e: '💧', label: '1 liter vatten' },
  { id: 'rorelse', e: '💪', label: 'Träning eller stegmål' },
];
const DONE_PEP = ['Alla rutiner klara! Fan vad bra du är! 🏆', 'Full pott idag. Ostoppbar! 👑', 'Allt avbockat. Snygg du kommer bli! 😍'];
const TICK_PEP = ['Check! 🔥', 'Snyggt! ✅', 'En till! 💪', 'Kör! 💥'];

export function habitStatus(entries, profile, date) {
  const s = dayStats(entries, profile, date);
  const water = entries.find((e) => e.kind === 'water' && e.date === date)?.data.glasses || 0;
  const manual = entries.find((e) => e.kind === 'habits' && e.date === date)?.data.done || [];
  const auto = {
    mat: s.foods.length > 0,
    kcal: s.foods.length > 0 && s.remaining >= -100,
    protein: s.protein >= s.proteinGoal,
    vatten: water >= 4,
    rorelse: s.workouts.length > 0 || s.steps >= (Number(profile.stepGoal) || 10000),
  };
  const own = (profile.habits || []).map((h) => ({ id: 'own:' + h, e: '✨', label: h }));
  const items = [...AUTO, ...own].map((h) => ({ ...h, auto: !!auto[h.id], done: !!auto[h.id] || manual.includes(h.id) }));
  return { items, manual };
}

function Habits({ entries, profile, today }) {
  const { items, manual } = habitStatus(entries, profile, today);
  const [adding, setAdding] = useState(false);
  const [txt, setTxt] = useState('');
  const n = items.filter((x) => x.done).length;
  const toggle = (h) => {
    if (h.auto) { celebrate('Den här bockas av automatiskt när du loggat 😉'); return; }
    const on = !manual.includes(h.id);
    const next = on ? [...manual, h.id] : manual.filter((x) => x !== h.id);
    actions.setDaily('habits', today, { done: next });
    if (on) celebrate(n + 1 === items.length ? DONE_PEP[Math.floor(Math.random() * DONE_PEP.length)] : TICK_PEP[Math.floor(Math.random() * TICK_PEP.length)], n + 1 === items.length ? { fireworks: true } : undefined);
  };
  const addOwn = (e) => {
    e.preventDefault();
    const v = txt.trim();
    if (!v || (profile.habits || []).includes(v)) return;
    actions.setProfile({ habits: [...(profile.habits || []), v] });
    setTxt(''); setAdding(false);
  };
  const removeOwn = (label) => actions.setProfile({ habits: (profile.habits || []).filter((x) => x !== label) });
  return (
    <div className="card habits">
      <div className="between"><h3>✅ Dagens rutiner</h3><span className="hb-count">{n}/{items.length}</span></div>
      <div className="hb-bar"><div style={{ width: `${(n / items.length) * 100}%` }} /></div>
      <div className="hb-list">
        {items.map((h) => (
          <div key={h.id} className={'hb-item' + (h.done ? ' done' : '')}>
            <button className="hb-check" onClick={() => toggle(h)} aria-label={h.label}>{h.done ? '✓' : ''}</button>
            <span className="grow" onClick={() => toggle(h)}>{h.e} {h.label}{h.auto && <small> · auto</small>}</span>
            {h.id.startsWith('own:') && <button className="icon-btn small" onClick={() => removeOwn(h.label)} aria-label="Ta bort rutin">✕</button>}
          </div>
        ))}
      </div>
      {adding ? (
        <form className="row-add" onSubmit={addOwn}>
          <input autoFocus placeholder="t.ex. Stretcha 10 min, Vitaminer, 8 h sömn" value={txt} onChange={(e) => setTxt(e.target.value)} />
          <button className="btn">Lägg till</button>
        </form>
      ) : <button className="btn ghost small-btn" onClick={() => setAdding(true)}>＋ Egen rutin</button>}
    </div>
  );
}
