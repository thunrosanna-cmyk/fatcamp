import { MOVES, MUSCLES, MUSCLE_LABEL } from '../data/moves';

const P = (q) => `${q[0]} ${q[1]}`;
const L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const seg = (s, a, b, t0 = 0, t1 = 1) => `M${P(L(s[a], s[b], t0))} L${P(L(s[a], s[b], t1))}`;

// Delar av kroppen: [nyckel, från, till, bredd, klass, t0, t1]
const PARTS = {
  farThigh: ['p', 'k2', 10.5, 'leg far'], farShin: ['k2', 'f2', 7.5, 'leg far'],
  farUpper: ['n', 'e2', 5.5, 'skin far'], farFore: ['e2', 'w2', 4.5, 'skin far'],
  torso: ['n', 'p', 13, 'skin'], top: ['n', 'p', 14.5, 'top', 0.02, 0.45], waist: ['n', 'p', 14, 'leg', 0.78, 1],
  thigh: ['p', 'k1', 11, 'leg'], shin: ['k1', 'f1', 8, 'leg'],
  upper: ['n', 'e1', 5.5, 'skin'], fore: ['e1', 'w1', 4.5, 'skin'],
};
// Var det ska kännas → vilka delar som lyser rött
const HOT = {
  quads: ['farThigh', 'thigh'], hams: ['farThigh', 'thigh'], calves: ['farShin', 'shin'],
  core: [['n', 'p', 10, 0.45, 0.85]], back: [['n', 'p', 10, 0.1, 0.55]], chest: [['n', 'p', 10, 0.08, 0.4]],
  shoulders: [['n', 'e1', 6, 0, 0.5], ['n', 'e2', 6, 0, 0.5]], arms: ['upper', 'fore', 'farUpper', 'farFore'],
};

// Animerad, ritad tjej som visar övningen. Rött = där det ska bränna.
export default function MoveAnim({ move }) {
  const m = MOVES[move];
  if (!m) return null;
  const hot = MUSCLES[move] || [];
  const front = m.view === 'front';
  const dur = `${m.dur || 2}s`;
  const anim = (attr, a, b) => (
    <animate attributeName={attr} values={`${a};${b};${a}`} keyTimes="0;0.5;1" dur={dur} repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
  );
  const part = (key, [from, to, w, cls, t0 = 0, t1 = 1], extra = '') => {
    const a = seg(m.a, from, to, t0, t1), b = seg(m.b, from, to, t0, t1);
    return <path key={key + extra} d={a} className={'mv-' + cls.split(' ').join(' mv-')} strokeWidth={w}>{anim('d', a, b)}</path>;
  };
  const dot = (key, r, cls, dx = 0, dy = 0) => (
    <circle r={r} cx={m.a[key][0] + dx} cy={m.a[key][1] + dy} className={cls}>
      {anim('cx', m.a[key][0] + dx, m.b[key][0] + dx)}
      {anim('cy', m.a[key][1] + dy, m.b[key][1] + dy)}
    </circle>
  );
  const red = hot.flatMap((h) => (HOT[h] || []).map((x, i) => {
    if (typeof x === 'string') { const [f, t, w] = PARTS[x]; return part(h + x, [f, t, w - 2.5, 'hot'], '-r'); }
    const [f, t, w, t0, t1] = x; return part(h + i, [f, t, w, 'hot', t0, t1], '-r');
  }));
  const farKeys = ['farThigh', 'farShin', 'farUpper', 'farFore'];

  return (
    <figure className="move-fig">
      <svg viewBox="0 -14 120 114" className="move-anim" role="img" aria-label="Så gör du övningen">
        <line x1="4" y1="92" x2="116" y2="92" className="mv-floor" />
        {m.mat && <rect x="8" y={front ? 72 : 86} width="104" height="5" rx="2.5" className="mv-mat" />}
        {m.chair && <path d="M92 62 H112 M108 62 V92 M94 62 V92" className="mv-chair" />}
        {m.chairLeft && <path d="M8 64 H32 M12 64 V92 M28 64 V92" className="mv-chair" />}
        {m.wall && <line x1="29" y1="-8" x2="29" y2="92" className="mv-chair" />}
        {/* bortre sidan */}
        {farKeys.map((k) => part(k, front ? [PARTS[k][0], PARTS[k][1], PARTS[k][2], PARTS[k][3].replace(' far', '')] : PARTS[k]))}
        {dot('f2', 3.6, front ? 'mv-shoe' : 'mv-shoe mv-far-shoe')}
        {/* huvud: knut, hår, ansikte */}
        {dot('h', 3.6, 'mv-hair', 0, -8)}
        {dot('h', 7.4, 'mv-hair')}
        {dot('h', 6.2, 'mv-face', front ? 0 : 1.6, front ? 1 : 0.6)}
        {/* kropp */}
        {['torso', 'top', 'waist'].map((k) => part(k, PARTS[k]))}
        {dot('p', 6.6, 'mv-glute', front ? 0 : -2.5, 1)}
        {['thigh', 'shin', 'upper', 'fore'].map((k) => part(k, PARTS[k]))}
        {hot.includes('glutes') && (front
          ? <>{dot('p', 4, 'mv-glute hot', -5, 2)}{dot('p', 4, 'mv-glute hot', 5, 2)}</>
          : dot('p', 5.6, 'mv-glute hot', -3, 1))}
        {dot('f1', 3.8, 'mv-shoe')}
        {/* där det ska bränna */}
        {red}
        {m.band && front && (
          <line x1={m.a.k1[0]} y1={m.a.k1[1]} x2={m.a.k2[0]} y2={m.a.k2[1]} className="mv-band">
            {anim('x1', m.a.k1[0], m.b.k1[0])}{anim('y1', m.a.k1[1], m.b.k1[1])}{anim('x2', m.a.k2[0], m.b.k2[0])}{anim('y2', m.a.k2[1], m.b.k2[1])}
          </line>
        )}
        {m.band && !front && dot('k1', 4.8, 'mv-bandring')}
        {m.db === 'two' && <>{dot('w2', 3.8, 'mv-db')}{dot('w1', 3.8, 'mv-db')}</>}
        {m.db === 'one' && dot('w1', 4.4, 'mv-db')}
        {m.db === 'hip' && dot('p', 4.6, 'mv-db', 0, -6)}
      </svg>
      {hot.length > 0 && <figcaption className="mv-cap"><span className="mv-cap-dot" /> Här ska det bränna: {[...new Set(hot.map((h) => MUSCLE_LABEL[h]))].join(', ')}</figcaption>}
    </figure>
  );
}
