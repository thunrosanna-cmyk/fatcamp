import { useEffect, useState } from 'react';
import { actions } from '../lib/store';
import { healthDay } from '../lib/derive';
import { Modal, celebrate, NumberInput } from './ui';

const RINGS = [
  { k: 'move', goal: 'moveGoal', color: '#ff2d6f', label: 'Rörelse', unit: 'kcal' },
  { k: 'exercise', goal: 'exerciseGoal', color: '#7bdc1e', label: 'Träning', unit: 'min' },
  { k: 'steps', goal: 'stepGoal', color: '#1ec9e8', label: 'Steg', unit: '' },
];
const ALL_CLOSED = ['ALLA RINGAR STÄNGDA! Fan vad bra du är! ⭕⭕⭕🔥', 'Tre ringar. Noll ursäkter. Queen! 👑', 'Ringarna är stängda, snygg du kommer bli! 💅'];

function RingSvg({ h, size = 112 }) {
  const sw = size / 9.5;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rings-svg">
      {RINGS.map((r, i) => {
        const rad = size / 2 - sw / 2 - i * (sw + 2);
        const c = 2 * Math.PI * rad;
        const pct = Math.min(1, (h[r.k] || 0) / h[r.goal]);
        return (
          <g key={r.k} transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            <circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke={r.color} strokeOpacity=".18" strokeWidth={sw} />
            <circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke={r.color} strokeWidth={sw} strokeLinecap="round"
              strokeDasharray={`${c * pct} ${c}`} style={{ transition: 'stroke-dasharray .8s ease' }} />
          </g>
        );
      })}
    </svg>
  );
}

export default function Rings({ entries, profile, date }) {
  const h = healthDay(entries, profile, date);
  const [open, setOpen] = useState(false);
  const closed = RINGS.every((r) => (h[r.k] || 0) >= h[r.goal]);
  useEffect(() => {
    if (!closed) return;
    const key = 'fatcamp:rings:' + date;
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); } catch { /* ignore */ }
    celebrate(ALL_CLOSED[Math.floor(Math.random() * ALL_CLOSED.length)], { fireworks: true });
  }, [closed, date]);
  const extra = [
    h.distance != null && `📍 ${String(h.distance).replace('.', ',')} km`,
    h.flights != null && `🪜 ${h.flights} våningar`,
    h.stand != null && `🧍‍♀️ ${h.stand} h stå`,
    h.sleep != null && `😴 ${String(h.sleep).replace('.', ',')} h sömn${h.sleep >= 7 ? ' 💯' : ''}`,
  ].filter(Boolean);
  return (
    <>
      <button className="card rings-card" onClick={() => setOpen(true)}>
        <RingSvg h={h} />
        <div className="grow">
          <b>{closed ? 'Alla ringar stängda! 🔥' : 'Dagens ringar'}</b>
          {RINGS.map((r) => (
            <div key={r.k} className="ring-row">
              <span className="dot" style={{ background: r.color }} />
              <span className="grow">{r.label}</span>
              <b>{(h[r.k] || 0).toLocaleString('sv-SE')}</b><span className="muted small">/{h[r.goal].toLocaleString('sv-SE')} {r.unit}</span>
            </div>
          ))}
          {extra.length > 0 && <div className="muted small">{extra.join(' · ')}</div>}
        </div>
      </button>
      {open && <HealthModal h={h} date={date} entries={entries} profile={profile} onClose={() => setOpen(false)} />}
    </>
  );
}

function HealthModal({ h, date, entries, profile, onClose }) {
  const cur = entries.find((e) => e.kind === 'health' && e.date === date)?.data || {};
  const [v, setV] = useState({
    steps: h.steps ? String(h.steps) : '', move: cur.move ?? '', exercise: cur.exercise ?? '', sleep: cur.sleep ?? '',
    moveGoal: String(h.moveGoal), exerciseGoal: String(h.exerciseGoal), stepGoal: String(h.stepGoal),
  });
  const f = (k) => (x) => setV({ ...v, [k]: x });
  const num = (x) => (x === '' || x == null ? null : Number(String(x).replace(',', '.')));
  const save = () => {
    if (num(v.steps) != null) actions.setDaily('steps', date, { steps: Math.round(num(v.steps)) });
    const d = { ...cur };
    ['move', 'exercise', 'sleep'].forEach((k) => { const n = num(v[k]); if (n == null) delete d[k]; else d[k] = n; });
    actions.setDaily('health', date, d);
    const goals = { moveGoal: num(v.moveGoal) || 400, exerciseGoal: num(v.exerciseGoal) || 30, stepGoal: num(v.stepGoal) || 10000 };
    if (goals.moveGoal !== profile.moveGoal || goals.exerciseGoal !== profile.exerciseGoal || goals.stepGoal !== profile.stepGoal) actions.setProfile(goals);
    celebrate('Sparat! Nu fan kör vi! 💪');
    onClose();
  };
  return (
    <Modal title="Dagens ringar ⭕" onClose={onClose}>
      <p className="muted">Synkas automatiskt med genvägen (Inställningar ⚙️). <b>Ingen Apple Watch?</b> Inga problem: rörelse räknas från dina steg och pass, och träningsminuter från passen du loggar här.</p>
      <div className="row3">
        <label>Steg<NumberInput value={v.steps} onChange={f('steps')} /></label>
        <label>Aktiva kcal<NumberInput value={v.move} onChange={f('move')} /></label>
        <label>Träning min<NumberInput value={v.exercise} onChange={f('exercise')} /></label>
      </div>
      <label>Sömn i natt (timmar)<input inputMode="decimal" value={v.sleep} onChange={(e) => f('sleep')(e.target.value)} placeholder="t.ex. 7,5" /></label>
      <h4>Mina ringmål</h4>
      <div className="row3">
        <label>Rörelse kcal<NumberInput value={v.moveGoal} onChange={f('moveGoal')} /></label>
        <label>Träning min<NumberInput value={v.exerciseGoal} onChange={f('exerciseGoal')} /></label>
        <label>Steg<NumberInput value={v.stepGoal} onChange={f('stepGoal')} /></label>
      </div>
      <button className="btn big" onClick={save}>Spara</button>
    </Modal>
  );
}
