import { MOVES } from '../data/moves';

const P = (q) => `${q[0]} ${q[1]}`;
const paths = (s) => ({
  far: `M${P(s.n)} L${P(s.e2)} L${P(s.w2)} M${P(s.p)} L${P(s.k2)} L${P(s.f2)}`,
  near: `M${P(s.n)} L${P(s.p)} M${P(s.p)} L${P(s.k1)} L${P(s.f1)} M${P(s.n)} L${P(s.e1)} L${P(s.w1)}`,
});

// Animerad streckgubbe som visar övningen (pendlar mellan två lägen)
export default function MoveAnim({ move }) {
  const m = MOVES[move];
  if (!m) return null;
  const A = paths(m.a), B = paths(m.b);
  const dur = `${m.dur || 2}s`;
  const anim = (attr, a, b) => (
    <animate attributeName={attr} values={`${a};${b};${a}`} keyTimes="0;0.5;1" dur={dur} repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
  );
  const dot = (key, r, cls) => (
    <circle r={r} cx={m.a[key][0]} cy={m.a[key][1]} className={cls}>
      {anim('cx', m.a[key][0], m.b[key][0])}
      {anim('cy', m.a[key][1], m.b[key][1])}
    </circle>
  );
  return (
    <svg viewBox="0 -12 120 112" className="move-anim" role="img" aria-label="Så gör du övningen">
      <line x1="4" y1="92" x2="116" y2="92" className="mv-floor" />
      {m.mat && <rect x="8" y={m.view === 'front' ? 72 : 86} width="104" height="5" rx="2.5" className="mv-mat" />}
      {m.chair && <path d="M92 62 H112 M108 62 V92 M94 62 V92" className="mv-chair" />}
      {m.chairLeft && <path d="M8 64 H32 M12 64 V92 M28 64 V92" className="mv-chair" />}
      {m.wall && <line x1="29" y1="-8" x2="29" y2="92" className="mv-chair" />}
      <path d={A.far} className={m.view === 'front' ? 'mv-body' : 'mv-far'}>{anim('d', A.far, B.far)}</path>
      <path d={A.near} className="mv-body">{anim('d', A.near, B.near)}</path>
      {m.band && m.view === 'front' && (
        <line x1={m.a.k1[0]} y1={m.a.k1[1]} x2={m.a.k2[0]} y2={m.a.k2[1]} className="mv-band">
          {anim('x1', m.a.k1[0], m.b.k1[0])}{anim('y1', m.a.k1[1], m.b.k1[1])}{anim('x2', m.a.k2[0], m.b.k2[0])}{anim('y2', m.a.k2[1], m.b.k2[1])}
        </line>
      )}
      {m.band && m.view !== 'front' && dot('k1', 3.2, 'mv-bandring')}
      {dot('h', 6.5, 'mv-head')}
      {m.db === 'two' && <>{dot('w2', 3.6, 'mv-db')}{dot('w1', 3.6, 'mv-db')}</>}
      {m.db === 'one' && dot('w1', 4.2, 'mv-db')}
      {m.db === 'hip' && dot('p', 4.4, 'mv-db')}
    </svg>
  );
}
