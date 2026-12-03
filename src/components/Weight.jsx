import Period from './Period';
import { useState } from 'react';
import { actions, sortByDate } from '../lib/store';
import { calorieTarget, daysBetween, todayStr } from '../lib/calc';
import { pepp } from '../lib/pepp';
import { Modal, Bar, celebrate, NumberInput } from './ui';

export function WeightChart({ points, start, goal, startDate, goalDate }) {
  if (points.length < 1) return null;
  const W = 320, H = 160, P = 24;
  const dates = [startDate, ...points.map((p) => p.date), goalDate].filter(Boolean).sort();
  const d0 = dates[0], d1 = dates[dates.length - 1];
  const span = Math.max(1, daysBetween(d0, d1));
  const vals = [start, goal, ...points.map((p) => p.kg)];
  const lo = Math.min(...vals) - 1, hi = Math.max(...vals) + 1;
  const x = (d) => P + (daysBetween(d0, d) / span) * (W - 2 * P);
  const y = (v) => P / 2 + ((hi - v) / (hi - lo)) * (H - P);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)},${y(p.kg).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Viktkurva">
      <line x1={x(startDate || d0)} y1={y(start)} x2={x(goalDate)} y2={y(goal)} className="chart-plan" />
      <line x1={P} x2={W - P} y1={y(goal)} y2={y(goal)} className="chart-goal" />
      <text x={W - P} y={y(goal) - 4} textAnchor="end" className="chart-label">Mål {goal} kg 🏁</text>
      <path d={path} className="chart-line" />
      {points.map((p) => <circle key={p.id} cx={x(p.date)} cy={y(p.kg)} r="3.5" className="chart-dot" />)}
    </svg>
  );
}

export default function Weight({ entries, profile, now, embedded }) {
  const date = todayStr(now);
  const ws = sortByDate(entries.filter((e) => e.kind === 'weight'));
  const points = ws.map((e) => ({ id: e.id, date: e.date, kg: e.data.kg }));
  const current = points.length ? points[points.length - 1].kg : profile.startWeight;
  const prev = points.length > 1 ? points[points.length - 2].kg : profile.startWeight;
  const lost = Math.round((profile.startWeight - current) * 10) / 10;
  const total = profile.startWeight - profile.goalWeight;
  const t = calorieTarget(profile, current, date);
  const [open, setOpen] = useState(false);
  const lastMeasure = {};
  sortByDate(entries.filter((e) => e.kind === 'measure')).forEach((e) => Object.assign(lastMeasure, e.data));
  const firstDate = profile.startDate || points[0]?.date || date;
  const weeksLeft = Math.max(0, Math.round(t.daysLeft / 7));

  return (
    <div className={embedded ? 'page embedded' : 'page'}>
      <div className="card hero">
        <div className="hero-num">{t.kgLeft}<span> kg kvar</span></div>
        <div>{lost > 0 ? `Du har redan tappat ${lost} kg! 🥳` : 'Resan har börjat, och varje dag räknas! ✨'}</div>
        <Bar value={Math.max(0, lost)} max={total || 1} color="linear-gradient(90deg,var(--pink),var(--orange))" />
        <div className="between muted"><span>{profile.startWeight} kg</span><span>{Math.round(Math.max(0, lost) / (total || 1) * 100)}%</span><span>{profile.goalWeight} kg</span></div>
      </div>

      <div className="grid2">
        <div className="card tile"><div className="tile-emoji">⏳</div><b>{t.daysLeft}</b><span className="muted">dagar ({weeksLeft} veckor) kvar</span></div>
        <div className="card tile"><div className="tile-emoji">⚖️</div><b>{current} kg</b><span className="muted">senaste vägning</span></div>
      </div>

      {points.length > 0 && current !== prev && (
        <div className={'pepp ' + (current < prev ? 'win' : 'love')}>{current < prev ? pepp.weightDown() : pepp.weightUp()}</div>
      )}

      <button className="btn big" onClick={() => setOpen(true)}>＋ Ny vägning eller mått</button>

      <Period entries={entries} now={now} />

      <Measures entries={entries} profile={profile} />

      <div className="card">
        <h3>Kurvan</h3>
        {points.length ? (
          <WeightChart points={points} start={profile.startWeight} goal={profile.goalWeight} startDate={firstDate} goalDate={profile.goalDate} />
        ) : <p className="muted">Väg dig så ritar vi din resa här! Tips: samma tid, en gång i veckan. 📈</p>}
        <p className="muted small">Den streckade linjen är planen. Vågen hoppar alltid lite, trenden är det som räknas 💖</p>
      </div>

      {ws.length > 0 && (
        <div className="card">
          <h3>Vägningar</h3>
          {[...ws].reverse().slice(0, 12).map((e) => (
            <div className="item" key={e.id}>
              <span className="grow">{new Date(e.date + 'T12:00:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })}</span>
              <b>{e.data.kg} kg</b>
              <button className="icon-btn small" onClick={() => actions.remove(e.id)} aria-label="Ta bort">✕</button>
            </div>
          ))}
        </div>
      )}

      {open && <WeighIn date={date} last={current} lastMeasure={lastMeasure} onClose={() => setOpen(false)} />}
    </div>
  );
}

const MEASURES = [
  { k: 'waist', label: 'Midja', emoji: '⏳' },
  { k: 'hip', label: 'Rumpa', emoji: '🍑' },
  { k: 'thigh', label: 'Lår', emoji: '🦵' },
];

function WeighIn({ date: today, last, lastMeasure, onClose }) {
  const [kg, setKg] = useState(String(last || ''));
  const [date, setDate] = useState(today);
  const [m, setM] = useState({});
  const [showM, setShowM] = useState(false);
  const save = (e) => {
    e.preventDefault();
    const v = Math.round(Number(kg) * 10) / 10;
    const meas = {};
    MEASURES.forEach(({ k }) => { const n = Math.round(Number(m[k]) * 10) / 10; if (n > 10) meas[k] = n; });
    const hasM = Object.keys(meas).length > 0;
    if (!(v > 30) && !hasM) return;
    if (v > 30) actions.add('weight', { kg: v }, date);
    if (hasM) actions.add('measure', meas, date);
    const shrunk = hasM && MEASURES.some(({ k }) => meas[k] && lastMeasure[k] && meas[k] < lastMeasure[k]);
    celebrate(shrunk ? 'Centimetrarna rasar! Fan vad bra! 📏🔥' : v > 30 && v < last ? 'NERÅT! Snygg du kommer bli! 😍' : 'Inmätt. Nu fan kör vi! 💪');
    onClose();
  };
  return (
    <Modal title="Ny mätning ⚖️📏" onClose={onClose}>
      <form className="profile-form" onSubmit={save}>
        <label>Vikt (kg, valfritt)<NumberInput value={kg} onChange={setKg} placeholder="kg" /></label>
        <label>Datum<input type="date" value={date} max={today} onChange={(e) => setDate(e.target.value || today)} /></label>
        {!showM ? (
          <button type="button" className="btn ghost" onClick={() => setShowM(true)}>📏 Lägg till mått (midja, rumpa, lår)</button>
        ) : (
          <div className="row3">
            {MEASURES.map(({ k, label, emoji }) => (
              <label key={k}>{emoji} {label} (cm)
                <NumberInput value={m[k] || ''} onChange={(v) => setM({ ...m, [k]: v })} placeholder={lastMeasure[k] ? String(lastMeasure[k]) : 'cm'} />
              </label>
            ))}
          </div>
        )}
        <button className="btn big">Spara 💪</button>
      </form>
    </Modal>
  );
}

function Measures({ entries, profile }) {
  const list = sortByDate(entries.filter((e) => e.kind === 'measure'));
  if (!list.length) return null;
  const first = {}, latest = {};
  list.forEach((e) => MEASURES.forEach(({ k }) => {
    if (e.data[k]) { if (first[k] == null) first[k] = e.data[k]; latest[k] = e.data[k]; }
  }));
  const total = MEASURES.reduce((s, { k }) => s + (first[k] && latest[k] ? first[k] - latest[k] : 0), 0);
  return (
    <div className="card">
      <h3>📏 Mått</h3>
      {total > 0 && <div className="pepp win">−{Math.round(total * 10) / 10} cm totalt! Fan vad bra! 🔥</div>}
      {MEASURES.filter(({ k }) => latest[k]).map(({ k, label, emoji }) => {
        const diff = Math.round((first[k] - latest[k]) * 10) / 10;
        const goal = Number(profile['goal_' + k]) || 0;
        return (
          <div key={k} className="measure-row">
            <div className="between">
              <span>{emoji} <b>{label}</b></span>
              <span><b>{latest[k]} cm</b> {diff > 0 && <span className="tag">−{diff}</span>}{goal ? <span className="muted small"> · mål {goal}</span> : null}</span>
            </div>
            {goal > 0 && first[k] > goal && <Bar value={first[k] - latest[k]} max={first[k] - goal} color="var(--purple)" />}
          </div>
        );
      })}
      <p className="muted small">Sätt mål för måtten under ⚙️ → Mina mål.</p>
    </div>
  );
}
