import { forUser, actions } from '../lib/store';
import { dayStats, weekWorkouts, streak } from '../lib/derive';
import { todayStr } from '../lib/calc';
import { Bar, celebrate } from './ui';
import { Thumb } from './Today';

const CHEERS = [
  { e: '💪', m: 'Du är grym!' },
  { e: '🔥', m: 'On fire!' },
  { e: '💖', m: 'Stolt över dig!' },
  { e: '🏋️‍♀️', m: 'Gymmet väntar, vi kör!' },
  { e: '🥗', m: 'Glöm inte logga maten!' },
  { e: '👑', m: 'Queen behavior!' },
];

export default function Friends({ s, now }) {
  const date = todayStr(now);
  const ids = Object.keys(s.profiles).filter((id) => s.profiles[id]?.goalWeight);
  const others = ids.filter((id) => id !== s.me);
  const nameOf = (id) => s.profiles[id]?.name || 'Kompisen';
  const myCheers = s.cheers.filter((c) => c.to_user === s.me).slice(0, 10);

  if (s.me === 'local') {
    return <div className="page"><div className="card"><p>Här ser ni varandras framsteg när appen är kopplad till er gemensamma databas. Snart! 👯‍♀️</p></div></div>;
  }

  return (
    <div className="page">
      <h2 className="center-text">Bästa duon på gymmet 👯‍♀️🔥</h2>
      {ids.map((id) => {
        const p = s.profiles[id];
        const ent = forUser(s, id);
        const d = dayStats(ent, p, date);
        const w = weekWorkouts(ent, date);
        const lost = Math.round((p.startWeight - d.weight) * 10) / 10;
        const total = p.startWeight - p.goalWeight;
        const st = streak(ent, date);
        return (
          <div className="card friend" key={id}>
            <div className="friend-head">
              <div className="avatar">{(p.name || '?')[0].toUpperCase()}</div>
              <div className="grow"><b>{p.name}{id === s.me ? ' (du)' : ''}</b>
                <div className="muted">{d.foods.length ? '✅ Har loggat mat idag' : '⏳ Inte loggat mat än idag'}{st >= 2 ? ` · 🔥 ${st} dagar` : ''}</div>
              </div>
            </div>
            <div className="friend-row"><span>🏋️‍♀️ Pass</span><b>{w.goalCount}/{p.workoutGoal || 0}</b></div>
            <Bar value={w.goalCount} max={p.workoutGoal || 1} color="var(--orange)" />
            <div className="friend-row"><span>⚖️ {p.shareWeight || id === s.me ? `${d.weight} kg, ` : ''}{lost > 0 ? `−${lost} kg` : 'resan har börjat'}</span><b>{Math.round(Math.max(0, lost) / (total || 1) * 100)}%</b></div>
            <Bar value={Math.max(0, lost)} max={total || 1} color="var(--pink)" />
            <div className="friend-row"><span>👟 Steg idag</span><b>{d.steps.toLocaleString('sv-SE')}</b></div>
            {d.foods.some((f) => f.data.photo) && (
              <div className="photo-strip">
                {d.foods.filter((f) => f.data.photo).map((f) => <Thumb key={f.id} path={f.data.photo} className="strip-img" />)}
              </div>
            )}
            {id !== s.me && (
              <div className="cheer-row">
                {CHEERS.map((c) => (
                  <button key={c.e} className="cheer" title={c.m} onClick={() => { actions.cheer(id, c.e, c.m); celebrate(`Pepp skickad till ${p.name}! ${c.e}`); }}>{c.e}</button>
                ))}
              </div>
            )}
          </div>
        );
      })}
      {!others.length && (
        <div className="card"><p>Bjud in kompisen! Skicka länken till appen så hon kan skapa ett konto, så dyker hon upp här. 💌</p></div>
      )}
      {myCheers.length > 0 && (
        <div className="card">
          <h3>Pepp till dig 💌</h3>
          {myCheers.map((c) => (
            <div className="item" key={c.id}><span className="big-emoji">{c.emoji}</span><span className="grow"><b>{nameOf(c.from_user)}:</b> {c.message}</span>
              <span className="muted small">{new Date(c.created_at).toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })}</span></div>
          ))}
        </div>
      )}
    </div>
  );
}
