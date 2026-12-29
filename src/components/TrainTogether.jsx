import { useState } from 'react';
import { forUser, actions } from '../lib/store';
import { weekWorkouts, dayStats, fmtPass } from '../lib/derive';
import { todayStr, weekStart } from '../lib/calc';
import { Bar, celebrate } from './ui';
import { Thumb } from './Today';
import { isTrioGuest } from '../lib/trio';

const DAYS = ['M', 'T', 'O', 'T', 'F', 'L', 'S'];
const isMember = (p) => p?.goalWeight || p?.circle === 'familj';
// Ingen inställning = delar med alla i appen. Annars bara med de valda.
export const sharesWith = (p, viewer) => !Array.isArray(p?.shareTrainWith) || p.shareTrainWith.includes(viewer);

function weekRow(ent, p, date) {
  const ws = weekStart(date);
  const plan = p.trainDays || [];
  const goal = p.workoutGoal || 3;
  let count = 0;
  return DAYS.map((l, i) => {
    const d = new Date(ws + 'T12:00:00'); d.setDate(d.getDate() + i);
    const ds = todayStr(d);
    const done = ent.filter((e) => e.kind === 'workout' && e.date === ds);
    const off = ent.some((e) => e.kind === 'dayoff' && e.date === ds);
    const n = done.filter((e) => e.data.countsAsGoal).length || done.length;
    const before = count; count += n;
    const top = done.length && before >= goal; // hela dagen är över målet
    const st = done.length ? (top ? 'done topp' : 'done') : off ? 'off' : plan.includes(i) ? (ds < date ? 'miss' : 'plan') : ds > date ? 'future' : 'none';
    return { l, ds, st, n: done.length, today: ds === date };
  });
}
// Mat per dag: bara status, aldrig vad eller hur mycket man ätit
function foodRow(ent, p, date) {
  const ws = weekStart(date);
  return DAYS.map((l, i) => {
    const d = new Date(ws + 'T12:00:00'); d.setDate(d.getDate() + i);
    const ds = todayStr(d);
    const off = ent.some((e) => e.kind === 'dayoff' && e.date === ds);
    const st = ds > date ? 'future' : (() => {
      const x = dayStats(ent, p, ds);
      if (!x.foods.length) return off ? 'off' : ds === date ? 'none' : 'miss';
      if (ds === date) return 'logged';
      return x.remaining >= -150 ? 'good' : 'over';
    })();
    return { ds, st, today: ds === date };
  });
}
const FICON = { good: '🥗', over: '🍕', logged: '🍽️', miss: '✕', off: '😴', none: '·', future: '' };
const ICON = { done: '💪', 'done topp': '💪', off: '😴', miss: '✕', plan: '📅', future: '', none: '·' };

export default function TrainTogether({ s, now }) {
  const date = todayStr(now);
  const me = s.me;
  const myP = s.profiles[me] || {};
  const friends = Object.keys(s.profiles).filter((id) => id !== me && isMember(s.profiles[id]) && !isTrioGuest(s.profiles[id])); // mamma och Sara har egen vy (TrioWeek)
  const visible = friends.filter((id) => sharesWith(s.profiles[id], me));
  const people = [me, ...visible].map((id) => {
    const p = s.profiles[id];
    const ent = forUser(s, id);
    const w = weekWorkouts(ent, date);
    const goal = p.workoutGoal || 3;
    const food = p.goalWeight ? foodRow(ent, p, date) : null;
    return { id, p, ent, w, goal, name: (p.name || '?').split(' ')[0], row: weekRow(ent, p, date), food };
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

  const [closed, setClosed] = useState(() => { try { return localStorage.getItem('fatcamp:together-closed') === '1'; } catch { return false; } });
  const toggle = () => { const v = !closed; setClosed(v); try { localStorage.setItem('fatcamp:together-closed', v ? '1' : '0'); } catch { /* ignore */ } };
  const head = (
    <div className="tw-top">
      <button className="tw-fold" onClick={toggle} aria-expanded={!closed}>
        <h3>👯 Träna ihop</h3>
        {closed && <span className="small tw-sum">{people.map((x) => `${x.id === me ? 'Du' : x.name} ${fmtPass(x.w.goalCount)}/${x.goal}`).join(' · ')}</span>}
        <span className="tw-chev">{closed ? '▾' : '▴'}</span>
      </button>
      <button className="tw-hide" onClick={() => actions.setProfile({ hideViews: [...(myP.hideViews || []), 'together'] })} aria-label="Dölj Träna ihop">✕</button>
    </div>
  );
  if (closed) return <div className="card together closed">{head}</div>;

  return (
    <div className="card together">
      {head}
      {!visible.length && <p className="muted small">Ingen delar sin träning med dig än. När en vän delar dyker veckan upp här. 👀</p>}
      {people.slice(1).map((f) => {
        const last = f.w.all[f.w.all.length - 1];
        const hf = last && s.cheers.some((c) => c.entry_id === last.id && c.from_user === me);
        return (
          <div key={f.id} className="duel">
            <div className="duel-row"><b>Du</b><span>{fmtPass(meX.w.goalCount)}/{meX.goal}</span></div>
            <Bar value={meX.w.goalCount} max={meX.goal} color="#fff" />
            <div className="duel-row"><b>{f.name}</b><span>{fmtPass(f.w.goalCount)}/{f.goal}</span></div>
            <Bar value={f.w.goalCount} max={f.goal} color="#ffe066" />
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
          <div className="tw-line tw-header"><span />{DAYS.map((l, i) => <span key={i} className="tw-head">{l}</span>)}<span className="tw-head">MÅL</span></div>
          {people.map((x, pi) => (
            <div key={x.id} className={'tw-line tw-person p' + (pi % 4)}>
              <span className="tw-name">{x.id === me ? 'Du' : x.name}</span>
              {x.row.map((c) => <span key={c.ds} className={`tw-cell ${c.st}${c.today ? ' today' : ''}`}>{ICON[c.st]}{c.n > 1 && <i className="tw-n">×{c.n}</i>}</span>)}
              <span className={'tw-goal' + (x.w.goalCount >= x.goal ? ' ok' : '')}>{fmtPass(x.w.goalCount)}/{x.goal}{x.w.goalCount >= x.goal ? ' ✓' : ''}</span>
              {x.food && (() => {
                const past = x.food.filter((c) => c.ds < date && c.st !== 'off');
                const good = past.filter((c) => c.st === 'good').length;
                return <>
                  <span className="tw-name tw-sub">🍽️ mat</span>
                  {x.food.map((c) => <span key={c.ds} className={`tw-cell food ${c.st}${c.today ? ' today' : ''}`}>{FICON[c.st]}</span>)}
                  <span className={'tw-goal' + (past.length && good === past.length ? ' ok' : '')}>{good}/{past.length}</span>
                </>;
              })()}
            </div>
          ))}
        </div>
      )}
      {people.length > 1 && <p className="muted small">💪 pass · guld = över målet (TOPP) · 📅 planerat · ✕ missat · 😴 vila/sjuk<br />🍽️ 🥗 loggat och inom kalorierna · 🍕 över · ✕ inget loggat. Ingen ser vad du ätit, bara symbolerna.</p>}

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
          <summary>👀 Vem ser min träning och mat?</summary>
          <div className="fam-btns">
            {friends.map((id) => (
              <button key={id} className={'chip ' + (shareList.includes(id) ? 'on' : '')} onClick={() => toggleShare(id)}>
                {shareList.includes(id) ? '✓ ' : ''}{(s.profiles[id]?.name || '?').split(' ')[0]}
              </button>
            ))}
          </div>
          <p className="muted small">Bara de du bockat i ser dina pass, din plan, dina selfies och din matrad här.</p>
        </details>
      )}
    </div>
  );
}
