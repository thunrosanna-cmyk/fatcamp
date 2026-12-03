import { forUser, actions } from '../lib/store';
import { weekWorkouts } from '../lib/derive';
import { todayStr, weekStart } from '../lib/calc';
import { Bar, celebrate } from './ui';
import { Thumb } from './Today';

const DAYS = ['M', 'T', 'O', 'T', 'F', 'L', 'S'];
const isMember = (p) => p?.goalWeight || p?.circle === 'familj';
// Ingen inställning = delar med alla i appen. Annars bara med de valda.
export const sharesWith = (p, viewer) => !Array.isArray(p?.shareTrainWith) || p.shareTrainWith.includes(viewer);

function weekRow(ent, p, date) {
  const ws = weekStart(date);
  const plan = p.trainDays || [];
  return DAYS.map((l, i) => {
    const d = new Date(ws + 'T12:00:00'); d.setDate(d.getDate() + i);
    const ds = todayStr(d);
    const done = ent.filter((e) => e.kind === 'workout' && e.date === ds);
    const off = ent.some((e) => e.kind === 'dayoff' && e.date === ds);
    const st = done.length ? 'done' : off ? 'off' : plan.includes(i) ? (ds < date ? 'miss' : 'plan') : ds > date ? 'future' : 'none';
    return { l, ds, st, today: ds === date };
  });
}
const ICON = { done: '💪', off: '😴', miss: '✕', plan: '📅', future: '', none: '·' };

export default function TrainTogether({ s, now }) {
  const date = todayStr(now);
  const me = s.me;
  const myP = s.profiles[me] || {};
  const friends = Object.keys(s.profiles).filter((id) => id !== me && isMember(s.profiles[id]));
  const visible = friends.filter((id) => sharesWith(s.profiles[id], me));
  const people = [me, ...visible].map((id) => {
    const p = s.profiles[id];
    const ent = forUser(s, id);
    const w = weekWorkouts(ent, date);
    const goal = p.workoutGoal || 3;
    return { id, p, ent, w, goal, name: (p.name || '?').split(' ')[0], row: weekRow(ent, p, date) };
  });
  const shareList = Array.isArray(myP.shareTrainWith) ? myP.shareTrainWith : friends;
  const toggleShare = (id) => {
    const next = shareList.includes(id) ? shareList.filter((x) => x !== id) : [...shareList, id];
    actions.setProfile({ shareTrainWith: next });
  };
  const feed = people.slice(1).flatMap((x) => x.ent.filter((e) => e.kind === 'workout' && e.date >= todayStr(new Date(Date.now() - 13 * 864e5))).map((e) => ({ e, x })))
    .sort((a, b) => (b.e.date + (b.e.data.time || '')).localeCompare(a.e.date + (a.e.data.time || ''))).slice(0, 8);

  const meX = people[0];
  const duelMsg = (f) => {
    const a = meX.w.goalCount / meX.goal, b = f.w.goalCount / f.goal;
    if (a >= 1 && b >= 1) return 'Båda i mål. Ni är sjuka! 🏆';
    if (a > b) return `Du leder! ${f.name} ligger efter, ge en puff 😏`;
    if (b > a) return `${f.name} leder! Upp ur soffan nu 🥊`;
    return 'Dött lopp. Vem kör nästa pass? 🔥';
  };

  return (
    <div className="card together">
      <h3>👯 Träna ihop</h3>
      {!visible.length && <p className="muted small">Ingen delar sin träning med dig än. När en vän delar dyker veckan upp här. 👀</p>}
      {people.slice(1).map((f) => {
        const last = f.w.all[f.w.all.length - 1];
        const hf = last && s.cheers.some((c) => c.entry_id === last.id && c.from_user === me);
        return (
          <div key={f.id} className="duel">
            <div className="duel-row"><b>Du</b><span>{meX.w.goalCount}/{meX.goal}</span></div>
            <Bar value={meX.w.goalCount} max={meX.goal} color="var(--pink)" />
            <div className="duel-row"><b>{f.name}</b><span>{f.w.goalCount}/{f.goal}</span></div>
            <Bar value={f.w.goalCount} max={f.goal} color="var(--purple)" />
            <p className="small duel-msg">{duelMsg(f)}</p>
            <div className="fam-btns">
              {last && <button className={'hf-btn ' + (hf ? 'on' : '')} disabled={hf} onClick={() => { actions.cheer(f.id, '🙌', `High five för ${last.data.note || 'passet'}!`, last.id); celebrate(`High five till ${f.name}! 🙌`); }}>{hf ? '🙌 Skickat' : '🙌 High five'}</button>}
              <button className="hf-btn" onClick={() => { actions.cheer(f.id, '🔔', 'Dags att träna! Jag väntar på dig 💪'); celebrate(`Puff skickad till ${f.name}! 🔔`); }}>🔔 Puffa</button>
            </div>
          </div>
        );
      })}

      {people.length > 1 && (
        <div className="tw-grid">
          <span />{DAYS.map((l, i) => <span key={i} className="tw-head">{l}</span>)}
          {people.map((x) => (
            <div key={x.id} className="tw-line">
              <span className="tw-name">{x.id === me ? 'Du' : x.name}</span>
              {x.row.map((c) => <span key={c.ds} className={`tw-cell ${c.st}${c.today ? ' today' : ''}`}>{ICON[c.st]}</span>)}
            </div>
          ))}
        </div>
      )}
      {people.length > 1 && <p className="muted small">💪 klart · 📅 planerat · ✕ missat planerat pass · 😴 vila/sjuk</p>}

      {feed.length > 0 && (
        <div className="tw-feed">
          {feed.map(({ e, x }) => {
            const hf = s.cheers.some((c) => c.entry_id === e.id && c.from_user === me);
            const day = e.date === date ? 'idag' : new Date(e.date + 'T12:00:00').toLocaleDateString('sv-SE', { weekday: 'long' });
            return (
              <div key={e.id} className="hf-item">
                <Thumb path={e.data.photo} />
                <span className="grow small"><b>{x.name}</b> körde <b>{e.data.note || 'ett pass'}</b> {day}{e.data.time ? ` kl ${e.data.time}` : ''} 🔥</span>
                <button className={'hf-btn ' + (hf ? 'on' : '')} disabled={hf} onClick={() => { actions.cheer(x.id, '🙌', `High five för ${e.data.note || 'passet'}!`, e.id); celebrate(`High five till ${x.name}! 🙌`); }}>🙌</button>
              </div>
            );
          })}
        </div>
      )}

      {friends.length > 0 && (
        <details className="tw-share">
          <summary>👀 Vem ser min träning?</summary>
          <div className="fam-btns">
            {friends.map((id) => (
              <button key={id} className={'chip ' + (shareList.includes(id) ? 'on' : '')} onClick={() => toggleShare(id)}>
                {shareList.includes(id) ? '✓ ' : ''}{(s.profiles[id]?.name || '?').split(' ')[0]}
              </button>
            ))}
          </div>
          <p className="muted small">Bara de du bockat i ser dina pass, din plan och dina selfies här.</p>
        </details>
      )}
    </div>
  );
}
