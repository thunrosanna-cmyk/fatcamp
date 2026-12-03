import { forUser } from '../lib/store';
import { daysBetween, todayStr, GOAL_DATE_DEFAULT } from '../lib/calc';
import { latestWeight } from '../lib/store';
import { usePhotoUrl } from '../lib/photos';
import { useState } from 'react';
import FacePicker from './FacePicker';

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
export const APEROL = { emoji: '🍹', title: 'Resan till Aperolen', label: 'Aperol · maj 2027', reward: 'Aperolen' };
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
  const lost = p.startWeight ? Math.max(0, Math.round((p.startWeight - latestWeight(ent, p)) * 10) / 10) : 0;
  const first = (p.name || '').trim().split(/\s+/)[0].toLowerCase();
  const face = p.avatar || Object.values(s.profiles).map((q) => q?.faces?.[id]).find(Boolean) || s.faces?.[first] || null;
  return { id, face, name: p.name || '?', start, end, planned, done, minutes, lost, pos: Math.min(1, done / planned) };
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
function Map({ c, pt, W, H, mini, road, goal: g = APEROL }) {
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
        <text x={goal.x} y={goal.y + 11 * sz} textAnchor="middle" fontSize={32 * sz}>{g.emoji}</text>
      </g>
      {!mini && <text x={goal.x} y={goal.y - 32} textAnchor="middle" className="map-label">{g.label}</text>}
      <g>
        <text x={flag.x} y={flag.y - (mini ? 10 : 16)} fontSize={16 * sz}>🚩</text>
        {!mini && <text x={flag.x + 18} y={flag.y - 26} className="map-label small">idag</text>}
      </g>
      {people.map((p, i) => {
        const q = pt(p.pos);
        const k = mini ? 0.62 : 1;
        const dx = people.length > 1 ? (i === 0 ? -15 : 15) * k : 0;
        return <Figure key={p.id} p={p} x={q.x + dx} y={q.y + 6 * k} k={k} color={COLORS[i % COLORS.length]} uid={p.id + (mini ? 'm' : '')} />;
      })}
    </svg>
  );
}

// Liten spelfigur: eget ansikte på en tecknad bikinikropp. (x, y) = fötterna
const SKIN = '#f4c7a5';
function Figure({ p, x, y, k, color, uid }) {
  const url = usePhotoUrl(p.face);
  const clip = 'fc-' + uid.replace(/[^a-z0-9]/gi, '');
  return (
    <g className="runner" transform={`translate(${x} ${y}) scale(${k})`}>
      {/* ben */}
      <path d="M-4,-17 L-5,0 M4,-17 L5,0" stroke={SKIN} strokeWidth="5" strokeLinecap="round" />
      {/* armar */}
      <path d="M-8,-33 Q-15,-25 -13,-17 M8,-33 Q15,-25 13,-17" stroke={SKIN} strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* kropp */}
      <path d="M-8,-35 Q0,-38 8,-35 L7,-18 Q0,-15 -7,-18 Z" fill={SKIN} />
      {/* bikini */}
      <path d="M-7,-22 L7,-22 L5,-16 Q0,-13 -5,-16 Z" fill={color} />
      <circle cx="-3.6" cy="-30" r="3.6" fill={color} />
      <circle cx="3.6" cy="-30" r="3.6" fill={color} />
      <path d="M-7,-30 L7,-30 M-3.6,-33 L-5,-37 M3.6,-33 L5,-37" stroke={color} strokeWidth="1.2" />
      {/* huvud */}
      <defs><clipPath id={clip}><circle cx="0" cy="-49" r="13" /></clipPath></defs>
      <circle cx="0" cy="-49" r="14.5" fill="#fff" />
      {url
        ? <image href={url} x="-13" y="-62" width="26" height="26" clipPath={`url(#${clip})`} preserveAspectRatio="xMidYMid slice" />
        : <><circle cx="0" cy="-49" r="13" fill={SKIN} /><text x="0" y="-44" textAnchor="middle" fontSize="14">😎</text></>}
      <circle cx="0" cy="-49" r="13.5" fill="none" stroke={color} strokeWidth="2.5" />
      {/* namnskylt */}
      <rect x="-20" y="3" width="40" height="13" rx="6.5" fill={color} />
      <text x="0" y="12.5" textAnchor="middle" className="runner-name" fontSize="9">{p.name.split(' ')[0].slice(0, 8)}</text>
    </g>
  );
}

const MW = 340, MH = 150, MPAD = 26;
const miniPt = (t) => ({ x: MPAD + t * (MW - 2 * MPAD), y: MH / 2 + 14 + (MH / 2 - 40) * Math.sin(t * Math.PI * 4) });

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

export function tripOf(p) {
  if (!p?.tripName) return APEROL;
  const e = p.tripEmoji || '🎯';
  const when = p.goalDate ? new Date(p.goalDate + 'T12:00:00').toLocaleDateString('sv-SE', { month: 'short', year: 'numeric' }) : '';
  return { emoji: e, title: `${p.tripName} ${e}`.trim(), label: `${p.tripName} · ${when}`, reward: p.tripName, solo: true };
}

export default function Journey({ s, ids, now, goal = APEROL }) {
  const [faceFor, setFaceFor] = useState(null);
  const c = common(s, ids, now);
  if (!c) return null;
  const { people, timePos, daysLeft, weeks, weekNow } = c;
  const totalDone = people.reduce((a, p) => a + p.done, 0);
  const totalHours = Math.round(people.reduce((a, p) => a + p.minutes, 0) / 60);
  const totalLost = Math.round(people.reduce((a, p) => a + p.lost, 0) * 10) / 10;
  const avgPos = people.reduce((a, p) => a + p.pos, 0) / people.length;
  const ahead = avgPos >= timePos;
  const solo = people.length === 1;
  const msg = goal === APEROL ? (totalDone === 0 ? 'Vägen är lång. Aperolen är kall. Nu fan kör vi! 🍹'
    : avgPos >= 1 ? 'NI ÄR FRAMME! Skål för er! 🍹🎆'
    : ahead ? 'Ni ligger FÖRE schemat. Fan vad bra! 🔥'
    : 'Flaggan drar ifrån. Upp och kör, Aperolen väntar! 💥')
    : (totalDone === 0 ? `Vägen är lång, men ${goal.reward} väntar. Nu fan kör vi! ${goal.emoji}`
    : avgPos >= 1 ? `DU ÄR FRAMME! Fan vad grym du är! ${goal.emoji}🎆`
    : ahead ? `Du ligger FÖRE schemat. Fan vad bra! 🔥`
    : `Flaggan drar ifrån. Upp och kör, ${goal.reward} väntar! 💥`);

  return (
    <div className="card journey">
      <div className="between">
        <h3>{goal === APEROL ? '🍹 Resan till Aperolen' : `🎯 ${goal.title}`}</h3>
        <span className="muted small">v.{weekNow} av {weeks} · {daysLeft} dagar kvar</span>
      </div>
      <div className="pepp nudge">{msg}</div>
      <Map c={c} pt={pt} W={W} H={H} road={22} goal={goal} />
      <div className="journey-legend">
        {people.map((p, i) => (
          <div key={p.id} className="between">
            <span><span className="dot" style={{ background: COLORS[i % COLORS.length] }} /> 👙 <b>{p.name}{p.id === s.me ? ' (du)' : ''}</b></span>
            <span className="muted small">{p.done}/{p.planned} pass · {Math.round(p.pos * 100)}%</span>
            <button className="face-btn" onClick={() => setFaceFor(p)}>📸 {p.face ? 'Byt' : 'Ansikte'}</button>
          </div>
        ))}
      </div>
      <div className="stats3 journey-stats">
        <div><b>{totalDone}</b><span>{solo ? 'pass' : 'pass ihop'}</span></div>
        <div><b>{totalHours} h</b><span>svett</span></div>
        {goal === APEROL ? <div><b>−{totalLost}</b><span>kg ihop</span></div> : <div><b>{daysLeft}</b><span>dagar kvar</span></div>}
      </div>
      {faceFor && <FacePicker target={faceFor.id} name={faceFor.id === s.me ? null : faceFor.name} onClose={() => setFaceFor(null)} />}
      <p className="muted small center-text">Varje prick är en vecka, varje stopp ett delmål. Varje pass tar {solo ? 'dig' : 'er'} framåt. Ligg före 🚩 så är {solo ? 'du' : 'ni'} i fas!</p>
    </div>
  );
}
