import { useId } from 'react';
import { MOVES, MUSCLES, MUSCLE_LABEL } from '../data/moves';

// ---- geometri ----
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
const perp = (d) => [-d[1], d[0]];
const f1 = (n) => Math.round(n * 10) / 10;
const pt = (q) => `${f1(q[0])} ${f1(q[1])}`;

// Mjuk stängd form genom punkter (kvadratiska kurvor via mittpunkter)
function smooth(points) {
  const n = points.length;
  const mid = (i) => lerp(points[i % n], points[(i + 1) % n], 0.5);
  let d = `M${pt(mid(0))}`;
  for (let i = 1; i <= n; i++) d += ` Q${pt(points[i % n])} ${pt(mid(i))}`;
  return d + 'Z';
}

// Avsmalnande lem: lista av [t, halvbredd] längs a→b
function limb(a, b, prof) {
  const d = unit(a, b), v = perp(d);
  const L = prof.map(([t, w]) => [lerp(a, b, t), w]);
  const left = L.map(([p, w]) => add(p, v, w));
  const right = L.map(([p, w]) => add(p, v, -w)).reverse();
  const capA = add(L[0][0], d, -L[0][1] * 0.9), capB = add(L[L.length - 1][0], d, L[L.length - 1][1] * 0.9);
  return smooth([capA, ...left, capB, ...right]);
}

// Bål: profil [t, rygg, framsida] längs nacke→höft. perp pekar mot ryggen.
function torso(n, p, prof, t0 = -1, t1 = 9) {
  const d = unit(n, p), v = perp(d);
  const L = prof.filter(([t]) => t >= t0 && t <= t1);
  const back = L.map(([t, wb]) => add(lerp(n, p, t), v, wb));
  const front = L.map(([t, , wf]) => add(lerp(n, p, t), v, -wf)).reverse();
  return smooth([...back, ...front]);
}
const SIDE = [[-0.04, 3.6, 3.4], [0.1, 5, 5.2], [0.27, 5, 7.6], [0.42, 4.6, 5], [0.62, 4.1, 4.3], [0.82, 6.4, 4.8], [0.95, 7.6, 4.8], [1.08, 5.4, 4.2]];
const FRONT = [[-0.04, 3.6, 3.6], [0.1, 8.4, 8.4], [0.3, 7.4, 7.4], [0.5, 5.6, 5.6], [0.65, 5.4, 5.4], [0.88, 8.4, 8.4], [1.08, 7.2, 7.2]];
const THIGH = [[0, 6.6], [0.35, 5.6], [1, 3.8]];
const SHIN = [[0, 3.6], [0.3, 4.2], [0.75, 2.8], [1, 2.4]];
const UPPER = [[0, 3.1], [0.4, 2.8], [1, 2.2]];
const FORE = [[0, 2.2], [0.5, 2], [1, 1.6]];

// Alla former för en pose
function shapes(s, front) {
  const td = unit(s.n, s.p), back = perp(td);
  const sh = lerp(s.n, s.p, 0.1);
  const T = front ? FRONT : SIDE;
  const shL = front ? add(sh, back, 6.4) : sh, shR = front ? add(sh, back, -6.4) : sh;
  const hipL = front ? add(s.p, back, 4.2) : s.p, hipR = front ? add(s.p, back, -4.2) : s.p;
  const fwd = front ? [0, 0] : [-back[0], -back[1]];
  return {
    farThigh: limb(hipR, s.k2, THIGH), farShin: limb(s.k2, s.f2, SHIN),
    farUpper: limb(shR, s.e2, UPPER), farFore: limb(s.e2, s.w2, FORE),
    neck: limb(s.n, lerp(s.n, s.h, 0.7), [[0, 2.3], [1, 2]]),
    body: torso(s.n, s.p, T), top: torso(s.n, s.p, T, -1, 0.45), pants: torso(s.n, s.p, T, 0.62, 9),
    thigh: limb(hipL, s.k1, THIGH), shin: limb(s.k1, s.f1, SHIN),
    upper: limb(shL, s.e1, UPPER), fore: limb(s.e1, s.w1, FORE),
    core: torso(s.n, s.p, T.map(([t, a, b]) => [t, a * 0.8, b * 0.8]), 0.42, 0.82),
    chest: torso(s.n, s.p, T.map(([t, a, b]) => [t, a * 0.5, b]), 0.1, 0.42),
    backm: torso(s.n, s.p, T.map(([t, a, b]) => [t, a, b * 0.3]), 0.08, 0.62),
    pony: front
      ? limb(add(s.h, td, -6.5), add(s.h, td, -9.5), [[0, 3], [1, 2.2]])
      : limb(add(add(s.h, fwd, -5), td, -2), add(add(s.h, fwd, -8.5), td, 6), [[0, 2.6], [0.5, 2.4], [1, 0.8]]),
  };
}

const RED = '#ff1f4b';
const INK = { stroke: '#2a2230', strokeWidth: 0.7, strokeLinejoin: 'round' };
const RED_PARTS = {
  quads: ['thigh', 'farThigh'], hams: ['thigh', 'farThigh'], calves: ['shin', 'farShin'],
  arms: ['upper', 'fore', 'farUpper', 'farFore'], core: ['core'], obliques: ['core'], chest: ['chest'], back: ['backm'], shoulders: ['upper', 'farUpper'],
};

// Animerad, ritad tjej som visar övningen. Rött sken = där det ska bränna.
export default function MoveAnim({ move }) {
  const uid = 'mv' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const m = MOVES[move];
  if (!m) return null;
  const hot = MUSCLES[move] || [];
  const front = m.view === 'front';
  const A = shapes(m.a, front), B = shapes(m.b, front);
  const dur = `${m.dur || 2}s`;
  const anim = (attr, a, b) => (
    <animate attributeName={attr} values={`${a};${b};${a}`} keyTimes="0;0.5;1" dur={dur} repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
  );
  const g = (id) => `url(#${uid}${id})`;
  const shape = (k, fill, key = k, ink = true) => <path key={key} d={A[k]} fill={fill} {...(ink ? INK : {})}>{anim('d', A[k], B[k])}</path>;
  const circ = (a, b, r, fill, extra = {}) => (
    <circle r={r} cx={a[0]} cy={a[1]} fill={fill} {...extra}>{anim('cx', a[0], b[0])}{anim('cy', a[1], b[1])}</circle>
  );
  const dot = (key, r, fill, dx = 0, dy = 0, extra = {}) => circ(add(m.a[key], [dx, dy]), add(m.b[key], [dx, dy]), r, fill, extra);
  const faceAt = (s) => { if (front) return add(s.h, [0, 1]); const b = perp(unit(s.n, s.p)); return add(add(s.h, b, -1.3), [0, 0.4]); };
  const gluteAt = (s) => add(lerp(s.n, s.p, 0.93), perp(unit(s.n, s.p)), 4.6);
  const skinFar = g(front ? 'skin' : 'skinF'), legFar = g(front ? 'leg' : 'legF');
  const shoe = { stroke: '#2a2230', strokeWidth: 0.7 };

  return (
    <figure className="move-fig">
      <svg viewBox="0 -14 120 114" className="move-anim" role="img" aria-label="Så gör du övningen">
        <defs>
          <linearGradient id={uid + 'skin'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7d5bf" /><stop offset="1" stopColor="#dea183" /></linearGradient>
          <linearGradient id={uid + 'skinF'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e2b394" /><stop offset="1" stopColor="#c48466" /></linearGradient>
          <linearGradient id={uid + 'leg'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5a4d6b" /><stop offset="1" stopColor="#2c2436" /></linearGradient>
          <linearGradient id={uid + 'legF'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3f354d" /><stop offset="1" stopColor="#1f1927" /></linearGradient>
          <linearGradient id={uid + 'top'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff7eab" /><stop offset="1" stopColor="#e23c78" /></linearGradient>
          <radialGradient id={uid + 'hair'} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#8a5a3c" /><stop offset="1" stopColor="#4a2c1d" /></radialGradient>
          <filter id={uid + 'glow'} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" /></filter>
        </defs>
        <ellipse cx="60" cy="92.5" rx="34" ry="2.6" className="mv-shadow" />
        {m.mat && <rect x="8" y={front ? 72 : 86} width="104" height="5" rx="2.5" className="mv-mat" />}
        {m.chair && <path d="M92 62 H112 M108 62 V92 M94 62 V92" className="mv-chair" />}
        {m.chairLeft && <path d="M8 64 H32 M12 64 V92 M28 64 V92" className="mv-chair" />}
        {m.seat && <path d="M42 66 H78 M46 66 V92 M74 66 V92 M46 66 V34 H74 V66" className="mv-chair" />}
        {m.bag && <><line x1="104" y1="-14" x2="104" y2="4" className="mv-chain" /><rect x="95" y="4" width="18" height="56" rx="7" className="mv-bag" /><rect x="95" y="14" width="18" height="3" className="mv-bagband" /><rect x="95" y="48" width="18" height="3" className="mv-bagband" /></>}
        {m.bench && <path d="M78 50 H114 M84 50 V92 M110 50 V92" className="mv-chair" />}
        {m.wallRight && <line x1="94" y1="-8" x2="94" y2="92" className="mv-chair" />}
        {m.wall && <line x1="29" y1="-8" x2="29" y2="92" className="mv-chair" />}

        {/* bortre sidan */}
        {shape('farUpper', skinFar)}{shape('farFore', skinFar)}
        {dot('w2', 1.9, skinFar, 0, 0, INK)}
        {shape('farThigh', legFar)}{shape('farShin', legFar)}
        {dot('f2', 3, front ? '#fff' : '#ddd', 0, 0, shoe)}

        {/* huvud */}
        {shape('pony', g('hair'))}
        {shape('neck', g('skin'))}
        {dot('h', 6.2, g('hair'), 0, 0, INK)}
        {circ(faceAt(m.a), faceAt(m.b), 5.3, g('skin'), INK)}

        {/* kropp */}
        {shape('body', g('skin'))}
        {shape('top', g('top'))}
        {shape('pants', g('leg'))}
        {shape('thigh', g('leg'))}{shape('shin', g('leg'))}
        {dot('f1', 3.2, '#fff', 0, 0, shoe)}
        {shape('upper', g('skin'))}{shape('fore', g('skin'))}
        {dot('w1', 2, g('skin'), 0, 0, INK)}

        {/* där det ska bränna */}
        <g filter={g('glow')} opacity=".72">
          {hot.flatMap((h) => (RED_PARTS[h] || []).map((k) => shape(k, RED, h + k, false)))}
          {hot.includes('glutes') && (front
            ? <>{dot('p', 4.2, RED, -5, 1)}{dot('p', 4.2, RED, 5, 1)}</>
            : circ(gluteAt(m.a), gluteAt(m.b), 5.4, RED))}
        </g>

        {m.band && front && (
          <line x1={m.a.k1[0]} y1={m.a.k1[1]} x2={m.a.k2[0]} y2={m.a.k2[1]} className="mv-band">
            {anim('x1', m.a.k1[0], m.b.k1[0])}{anim('y1', m.a.k1[1], m.b.k1[1])}{anim('x2', m.a.k2[0], m.b.k2[0])}{anim('y2', m.a.k2[1], m.b.k2[1])}
          </line>
        )}
        {m.band && !front && dot('k1', 4.6, 'none', 0, 0, { className: 'mv-bandring' })}
        {m.db === 'two' && <>{dot('w2', 3.6, '#3b3346')}{dot('w1', 3.6, '#3b3346')}</>}
        {m.db === 'one' && dot('w1', 4.2, '#3b3346')}
        {m.db === 'hip' && dot('p', 4.4, '#3b3346', 0, -6)}
      </svg>
      {hot.length > 0 && <figcaption className="mv-cap"><span className="mv-cap-dot" /> Här ska det bränna: {[...new Set(hot.map((h) => MUSCLE_LABEL[h]))].join(', ')}</figcaption>}
    </figure>
  );
}
