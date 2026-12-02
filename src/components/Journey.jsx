import { forUser } from '../lib/store';
import { daysBetween, todayStr, GOAL_DATE_DEFAULT } from '../lib/calc';
import { latestWeight } from '../lib/store';

// Resan mot Aperolen 🍹: en slingrande väg där varje pass tar en framåt
const W = 320, H = 620, PAD = 56;
const pt = (t) => ({
  x: W / 2 + (W / 2 - PAD) * Math.sin(t * Math.PI * 3),
  y: H - PAD - t * (H - 2 * PAD),
});
// Delmål: första dagen varje månad
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const MONTH_EMOJI = ['🎆', '💘', '🌷', '🐣', '☀️', '🌴', '🏖️', '🍉', '🍂', '🎃', '🕯️', '🎄'];
function monthStops(start, end) {
  const total = Math.max(1, daysBetween(start, end));
  const out = [];
  let [y, m] = start.split('-').map(Number);
  for (let k = 1; k < 40; k++) {
    m += 1; if (m > 12) { m = 1; y += 1; }
    const d = `${y}-${String(m).padStart(2, '0')}-01`;
    if (d >= end) break;
    out.push({ t: daysBetween(start, d) / total, e: MONTH_EMOJI[m - 1], label: MONTHS[m - 1], n: k, date: d });
  }
  return out;
}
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
  return { people, start, end, timePos, daysLeft, weeks, weekNow, today, months: monthStops(start, end) };
}


// Gemensam karta: används både på startsidan (vågrät) och i Resan (lodrät)
function Map({ c, pt, W, H, mini, road }) {
  const { people, timePos, weeks, weekNow, months, today } = c;
  const avgPos = people.reduce((a, p) => a + p.pos, 0) / people.length;
  const line = (to) => Array.from({ length: Math.max(2, Math.round(to * 160) + 1) }, (_, i) => pt(i / 160)).map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
  const path = line(1);
  const flag = pt(timePos);
  const goal = pt(1), st = pt(0);
  const sz = mini ? 0.62 : 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="journey-map" role="img" aria-label="Resan mot målet">
      <path d={path} className="road" style={{ strokeWidth: road }} />
      <path d={path} className="road-dash" />
      <path d={line(avgPos)} className="road-done" style={{ strokeWidth: road * 0.45 }} />
      {Array.from({ length: weeks - 1 }, (_, i) => {
        const k = i + 1;
        const q = pt(k / weeks);
        return (
          <g key={'w' + k}>
            <circle cx={q.x} cy={q.y} r={(k === weekNow ? 6 : 4) * (mini ? 0.6 : 1)} className={'week-dot' + (k < weekNow ? ' past' : '') + (k === weekNow ? ' now' : '')} />
            {!mini && k % 4 === 0 && <text x={q.x} y={q.y - 9} textAnchor="middle" className="week-label">v{k}</text>}
          </g>
        );
      })}
      <text x={st.x} y={st.y + 7 * sz} textAnchor="middle" fontSize={22 * sz}>🚀</text>
      {months.map((m) => {
        const q = pt(m.t);
        const reached = m.date <= today;
        return (
          <g key={m.date} className={reached ? 'mstone reached' : 'mstone'}>
            <circle cx={q.x} cy={q.y} r={16 * sz} className="stop" />
            <text x={q.x} y={q.y + 6 * sz} textAnchor="middle" fontSize={16 * sz}>{m.e}</text>
            <text x={q.x} y={q.y + (mini ? 22 : 30)} textAnchor="middle" className="map-label small">{mini ? m.label : `Delmål ${m.n} · ${m.label}`}</text>
          </g>
        );
      })}
      <g className="goal-pulse">
        <circle cx={goal.x} cy={goal.y} r={26 * sz} className="goal-ring" />
        <text x={goal.x} y={goal.y + 11 * sz} textAnchor="middle" fontSize={32 * sz}>🍹</text>
      </g>
      {!mini && <text x={goal.x} y={goal.y - 32} textAnchor="middle" className="map-label">Aperol · maj 2027</text>}
      <g>
        <text x={flag.x} y={flag.y - (mini ? 10 : 16)} fontSize={16 * sz}>🚩</text>
        {!mini && <text x={flag.x + 18} y={flag.y - 26} className="map-label small">idag</text>}
      </g>
      {people.map((p, i) => {
        const q = pt(p.pos);
        const sz = mini ? 0.8 : 1;
        const dx = people.length > 1 ? (i === 0 ? -14 : 14) * sz : 0;
        const r = 19 * sz;
        return (
          <g key={p.id} className="runner">
            <circle cx={q.x + dx} cy={q.y - r * 0.6} r={r} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth="3" />
            <text x={q.x + dx} y={q.y - r * 0.6 + 7 * sz} textAnchor="middle" fontSize={20 * sz}>👙</text>
            <rect x={q.x + dx - 22 * sz} y={q.y + r * 0.45} width={44 * sz} height={15 * sz} rx={7 * sz} fill={COLORS[i % COLORS.length]} />
            <text x={q.x + dx} y={q.y + r * 0.45 + 11 * sz} textAnchor="middle" className="runner-name" fontSize={10 * sz}>{p.name.split(' ')[0].slice(0, 8)}</text>
          </g>
        );
      })}
    </svg>
  );
}

const MW = 340, MH = 130, MPAD = 26;
const miniPt = (t) => ({ x: MPAD + t * (MW - 2 * MPAD), y: MH / 2 + 4 + (MH / 2 - 30) * Math.sin(t * Math.PI * 4) });

// Kompakt, krokig start→mål-bana för startsidan
export function JourneyMini({ s, ids, now, onClick }) {
  const c = common(s, ids, now);
  if (!c) return null;
  const next = c.months.find((m) => m.date > c.today);
  return (
    <button className="card journey-mini" onClick={onClick}>
      <div className="between">
        <b>🍹 Resan till Aperolen</b>
        <span className="muted small">v.{c.weekNow}/{c.weeks} · {c.daysLeft} dgr kvar</span>
      </div>
      <Map c={c} pt={miniPt} W={MW} H={MH} mini road={12} />
      {next && <div className="muted small center-text">Nästa delmål: {next.e} 1 {next.label}, om {daysBetween(c.today, next.date)} dagar. Kör! 🔥</div>}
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
      <Map c={c} pt={pt} W={W} H={H} road={22} />
      <div className="journey-legend">
        {people.map((p, i) => (
          <div key={p.id} className="between">
            <span><span className="dot" style={{ background: COLORS[i % COLORS.length] }} /> 👙 <b>{p.name}{p.id === s.me ? ' (du)' : ''}</b></span>
            <span className="muted small">{p.done}/{p.planned} pass · {Math.round(p.pos * 100)}%</span>
          </div>
        ))}
      </div>
      <div className="stats3 journey-stats">
        <div><b>{totalDone}</b><span>pass ihop</span></div>
        <div><b>{totalHours} h</b><span>svett</span></div>
        <div><b>−{totalLost}</b><span>kg ihop</span></div>
      </div>
      <p className="muted small center-text">Varje prick är en vecka, varje stopp ett delmål. Varje gympass tar er framåt. Ligg före 🚩 så är ni i fas!</p>
    </div>
  );
}
