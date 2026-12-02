import { forUser } from '../lib/store';
import { daysBetween, todayStr, GOAL_DATE_DEFAULT } from '../lib/calc';
import { latestWeight } from '../lib/store';

// Resan mot Aperolen 🍹: en slingrande väg där varje pass tar en framåt
const W = 320, H = 480, PAD = 52;
const pt = (t) => ({
  x: W / 2 + (W / 2 - PAD) * Math.sin(t * Math.PI * 3),
  y: H - PAD - t * (H - 2 * PAD),
});
const STOPS = [
  { t: 0, e: '🚀', label: 'Start' },
  { t: 0.25, e: '💪', label: 'Första kvarten' },
  { t: 0.5, e: '🔥', label: 'Halvvägs' },
  { t: 0.75, e: '☀️', label: 'Sommaren syns' },
];
const COLORS = ['var(--pink)', 'var(--purple)', 'var(--teal)', 'var(--orange)'];

function stats(s, id) {
  const p = s.profiles[id];
  const ent = forUser(s, id);
  const start = p.startDate || ent.map((e) => e.date).sort()[0] || todayStr();
  const end = p.goalDate || GOAL_DATE_DEFAULT;
  const weeks = Math.max(1, daysBetween(start, end) / 7);
  const planned = Math.max(1, Math.round((p.workoutGoal || 3) * weeks));
  const workouts = ent.filter((e) => e.kind === 'workout');
  const done = workouts.filter((e) => e.data.countsAsGoal).length;
  const minutes = workouts.reduce((a, e) => a + (Number(e.data.minutes) || 0), 0);
  const lost = Math.max(0, Math.round((p.startWeight - latestWeight(ent, p)) * 10) / 10);
  return { id, name: p.name || '?', start, end, planned, done, minutes, lost, pos: Math.min(1, done / planned) };
}

function common(s, ids, now) {
  const people = ids.map((id) => stats(s, id));
  if (!people.length) return null;
  const today = todayStr(now);
  const start = people.map((p) => p.start).sort()[0];
  const end = people.map((p) => p.end).sort().reverse()[0];
  const total = Math.max(1, daysBetween(start, end));
  const timePos = Math.min(1, Math.max(0, daysBetween(start, today) / total));
  const daysLeft = Math.max(0, daysBetween(today, end));
  const weeks = Math.max(1, Math.ceil(total / 7));
  const weekNow = Math.min(weeks, Math.floor(Math.max(0, daysBetween(start, today)) / 7) + 1);
  return { people, start, end, timePos, daysLeft, weeks, weekNow };
}

// Kompakt start→mål-bana för startsidan
export function JourneyMini({ s, ids, now, onClick }) {
  const c = common(s, ids, now);
  if (!c) return null;
  const { people, timePos, daysLeft, weeks, weekNow } = c;
  return (
    <button className="card journey-mini" onClick={onClick}>
      <div className="between">
        <b>🍹 Resan till Aperolen</b>
        <span className="muted small">v.{weekNow} av {weeks} · {daysLeft} dagar kvar</span>
      </div>
      <div className="jm-track">
        <span className="jm-end jm-start">🚀</span>
        <div className="jm-line">
          <div className="jm-time" style={{ width: `${timePos * 100}%` }} />
          {Array.from({ length: weeks + 1 }, (_, k) => (
            <span key={k} className={'jm-week' + (k < weekNow ? ' past' : '')} style={{ left: `${(k / weeks) * 100}%` }} />
          ))}
          <span className="jm-flag" style={{ left: `${timePos * 100}%` }}>🚩</span>
          {people.map((p, i) => (
            <span key={p.id} className="jm-runner" style={{ left: `${p.pos * 100}%`, background: COLORS[i % COLORS.length], top: people.length > 1 ? (i === 0 ? -14 : 8) : -3 }}>
              {p.name[0].toUpperCase()}
            </span>
          ))}
        </div>
        <span className="jm-end">🍹</span>
      </div>
      <div className="between small muted"><span>Start</span><span>Mål · maj 2027</span></div>
    </button>
  );
}

export default function Journey({ s, ids, now }) {
  const c = common(s, ids, now);
  if (!c) return null;
  const { people, timePos, daysLeft, weeks, weekNow } = c;
  const totalDone = people.reduce((a, p) => a + p.done, 0);
  const totalHours = Math.round(people.reduce((a, p) => a + p.minutes, 0) / 60);
  const totalLost = Math.round(people.reduce((a, p) => a + p.lost, 0) * 10) / 10;
  const avgPos = people.reduce((a, p) => a + p.pos, 0) / people.length;

  const path = Array.from({ length: 121 }, (_, i) => pt(i / 120)).map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
  const donePath = Array.from({ length: Math.max(2, Math.round(avgPos * 120) + 1) }, (_, i) => pt(i / 120)).map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
  const flag = pt(timePos);
  const goal = pt(1);

  const ahead = avgPos >= timePos;
  const msg = totalDone === 0 ? 'Vägen är lång. Aperolen är kall. Nu fan kör vi! 🍹'
    : avgPos >= 1 ? 'NI ÄR FRAMME! Skål för er! 🍹🎆'
    : ahead ? 'Ni ligger FÖRE schemat. Fan vad bra! 🔥'
    : 'Flaggan drar ifrån. Upp och kör, Aperolen väntar! 💥';

  return (
    <div className="card journey">
      <div className="between">
        <h3>🍹 Resan till Aperolen</h3>
        <span className="muted small">v.{weekNow} av {weeks} · {daysLeft} dagar kvar</span>
      </div>
      <div className="pepp nudge">{msg}</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="journey-map" role="img" aria-label="Resan mot målet">
        <path d={path} className="road" />
        <path d={path} className="road-dash" />
        <path d={donePath} className="road-done" />
        {Array.from({ length: weeks - 1 }, (_, i) => {
          const k = i + 1;
          const q = pt(k / weeks);
          return (
            <g key={'w' + k}>
              <circle cx={q.x} cy={q.y} r={k === weekNow ? 6 : 4} className={'week-dot' + (k < weekNow ? ' past' : '') + (k === weekNow ? ' now' : '')} />
              {k % 4 === 0 && <text x={q.x} y={q.y - 9} textAnchor="middle" className="week-label">v{k}</text>}
            </g>
          );
        })}
        {STOPS.map((st) => {
          const q = pt(st.t);
          return (
            <g key={st.t}>
              <circle cx={q.x} cy={q.y} r="15" className="stop" />
              <text x={q.x} y={q.y + 6} textAnchor="middle" fontSize="16">{st.e}</text>
            </g>
          );
        })}
        <g className="goal-pulse">
          <circle cx={goal.x} cy={goal.y} r="26" className="goal-ring" />
          <text x={goal.x} y={goal.y + 11} textAnchor="middle" fontSize="32">🍹</text>
        </g>
        <text x={goal.x} y={goal.y - 32} textAnchor="middle" className="map-label">Aperol · maj 2027</text>
        <g>
          <line x1={flag.x} y1={flag.y} x2={flag.x} y2={flag.y - 26} className="flagpole" />
          <text x={flag.x + 1} y={flag.y - 14} fontSize="16">🚩</text>
          <text x={flag.x + 18} y={flag.y - 26} className="map-label small">idag</text>
        </g>
        {people.map((p, i) => {
          const q = pt(p.pos);
          const dx = people.length > 1 ? (i === 0 ? -12 : 12) : 0;
          return (
            <g key={p.id} className="runner">
              <circle cx={q.x + dx} cy={q.y} r="17" fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth="3" />
              <text x={q.x + dx} y={q.y + 6} textAnchor="middle" className="runner-letter">{p.name[0].toUpperCase()}</text>
            </g>
          );
        })}
      </svg>
      <div className="journey-legend">
        {people.map((p, i) => (
          <div key={p.id} className="between">
            <span><span className="dot" style={{ background: COLORS[i % COLORS.length] }} /> <b>{p.name}{p.id === s.me ? ' (du)' : ''}</b></span>
            <span className="muted small">{p.done}/{p.planned} pass · {Math.round(p.pos * 100)}%</span>
          </div>
        ))}
      </div>
      <div className="stats3 journey-stats">
        <div><b>{totalDone}</b><span>pass ihop</span></div>
        <div><b>{totalHours} h</b><span>svett</span></div>
        <div><b>−{totalLost}</b><span>kg ihop</span></div>
      </div>
      <p className="muted small center-text">Varje prick är en vecka. Varje gympass tar er ett steg närmare. Ligg före 🚩 så är ni i fas!</p>
    </div>
  );
}
