import { forUser, actions } from '../lib/store';
import { dayStats, weekWorkouts, streak, weekMove } from '../lib/derive';
import { todayStr } from '../lib/calc';
import { Bar, celebrate } from './ui';
import { Thumb } from './Today';
import Journey from './Journey';
import Weight from './Weight';
import Chat, { CHAT } from './Chat';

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
  const myCheers = s.cheers.filter((c) => c.to_user === s.me && c.emoji !== CHAT).slice(0, 10);

  return (
    <div className="page">
      <Journey s={s} ids={ids} now={now} />
      {ids.length > 1 && <Battle s={s} ids={ids} date={date} />}
      <Chat s={s} others={others} />
      <h2 className="center-text">Nu fan kör vi! 🔥</h2>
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
            <div className="friend-row"><span>🍗 Protein idag</span><b>{d.protein}/{d.proteinGoal} g</b></div>
            <div className="friend-row"><span>👟 Steg idag</span><b>{d.steps.toLocaleString('sv-SE')}</b></div>
            {[...w.all, ...d.foods].some((f) => f.data.photo) && (
              <div className="photo-strip">
                {[...w.all].reverse().filter((f) => f.data.photo).map((f) => <Thumb key={f.id} path={f.data.photo} className="strip-img sweat" />)}
                {d.foods.filter((f) => f.data.photo).map((f) => <Thumb key={f.id} path={f.data.photo} className="strip-img" />)}
              </div>
            )}
            {id !== s.me && w.all.length > 0 && (
              <div className="hf-list">
                {[...w.all].reverse().slice(0, 4).map((e) => {
                  const mine = s.cheers.some((c) => c.entry_id === e.id && c.from_user === s.me);
                  return (
                    <div key={e.id} className="hf-item">
                      <Thumb path={e.data.photo} />
                      <span className="grow">🏋️‍♀️ <b>{e.data.note || 'Träning'}</b> <span className="muted small">{new Date(e.date + 'T12:00:00').toLocaleDateString('sv-SE', { weekday: 'short' })} · {e.data.minutes} min</span></span>
                      <button className={'hf-btn ' + (mine ? 'on' : '')} disabled={mine} onClick={() => { actions.cheer(id, '🙌', `High five för ${e.data.note || 'passet'}!`, e.id); celebrate(`High five till ${p.name}! 🙌`); }}>
                        {mine ? '🙌 Skickat' : '🙌 High five'}
                      </button>
                    </div>
                  );
                })}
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
      {s.profiles[s.me]?.goalWeight && (
        <details className="card weight-fold">
          <summary>⚖️ Vikt och mått <span className="muted small">(tryck för att visa)</span></summary>
          <Weight entries={forUser(s, s.me)} profile={s.profiles[s.me]} now={now} embedded />
        </details>
      )}
    </div>
  );
}

// Veckans svettbattle: mest rörelse-kcal den här veckan vinner
function Battle({ s, ids, date }) {
  const rows = ids.map((id) => ({ id, name: s.profiles[id]?.name || '?', kcal: weekMove(forUser(s, id), s.profiles[id], date) })).sort((a, b) => b.kcal - a.kcal);
  const max = Math.max(1, rows[0].kcal);
  const lead = rows[0], second = rows[1];
  const diff = lead.kcal - second.kcal;
  const msg = lead.kcal === 0 ? 'Ingen har rört sig än. Vem tar första blodet? 🥊'
    : diff === 0 ? 'Dött lopp! Nu jävlar 🔥'
    : lead.id === s.me ? `Du leder med ${diff} kcal. Släpp inte! 👑` : `${lead.name} leder med ${diff} kcal. Ta igen det! 🥊`;
  return (
    <div className="card battle">
      <h3>⚔️ Veckans svettbattle</h3>
      {rows.map((r, i) => (
        <div key={r.id} className="battle-row">
          <span className="battle-name">{i === 0 && r.kcal > 0 ? '👑 ' : ''}{r.name}{r.id === s.me ? ' (du)' : ''}</span>
          <b className="battle-kcal">{r.kcal.toLocaleString('sv-SE')} kcal</b>
          <Bar value={r.kcal} max={max} color={i === 0 ? 'var(--pink)' : 'var(--purple)'} />
        </div>
      ))}
      <p className="muted small center-text">{msg}</p>
    </div>
  );
}
