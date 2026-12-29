import { useState } from 'react';
import { forUser, actions } from '../lib/store';
import { dayStats, weekWorkouts, streak, weekMove, fmtPass } from '../lib/derive';
import { planProgress } from '../lib/weekplan';
import { todayStr, daysBetween } from '../lib/calc';
import { Bar, celebrate } from './ui';
import { Thumb } from './Today';
import Journey, { tripOf } from './Journey';
import Weight from './Weight';
import { canSee } from '../lib/groups';
import GroupsCard from './Groups';
import Chat, { CHAT } from './Chat';
import ViewSettings, { isHidden } from './ViewSettings';

const CHEERS = [
  { e: '💪', m: 'Du är grym!' },
  { e: '🔥', m: 'On fire!' },
  { e: '💖', m: 'Stolt över dig!' },
  { e: '🏋️‍♀️', m: 'Gymmet väntar, vi kör!' },
  { e: '🥗', m: 'Glöm inte logga maten!' },
  { e: '👑', m: 'Queen behavior!' },
];

export default function Friends({ s, now, family = false, goHome }) {
  const date = todayStr(now);
  const ids = Object.keys(s.profiles).filter((id) => s.profiles[id]?.goalWeight);
  const others = ids.filter((id) => id !== s.me);
  const nameOf = (id) => s.profiles[id]?.name || 'Kompisen';
  const myP = s.profiles[s.me] || {};
  const myCheers = s.cheers.filter((c) => c.to_user === s.me && c.emoji !== CHAT).slice(0, 10);

  if (family) {
    return (
      <div className="page">
        <Journey s={s} ids={[s.me]} now={now} goal={tripOf(s.profiles[s.me]?.tripName ? s.profiles[s.me] : { tripName: 'Min resa', tripEmoji: '🎯', goalDate: s.profiles[s.me]?.goalDate })} />
        {!myP.viaGroup && <FamilyGoals s={s} date={date} />}
        <MyCheers cheers={myCheers} nameOf={nameOf} />
      </div>
    );
  }

  return (
    <div className="page">
      <Journey s={s} ids={ids} now={now} />
      <GroupsCard s={s} goHome={goHome} />
      <InviteCard />
      <ViewSettings profile={myP} />
      {ids.length > 1 && !isHidden(myP, 'battle') && <Battle s={s} ids={ids} date={date} />}
      {!isHidden(myP, 'chat') && <Chat s={s} others={others} />}
      {!isHidden(myP, 'cards') && <h2 className="center-text">Nu fan kör vi! 🔥</h2>}
      {!isHidden(myP, 'cards') && ids.map((id) => {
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
            <div className="friend-row"><span>🏋️‍♀️ Pass</span><b>{fmtPass(w.goalCount)}/{p.workoutGoal || 0}</b></div>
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
      <MyCheers cheers={myCheers} nameOf={nameOf} />
      {!isHidden(myP, 'family') && <FamilyGoals s={s} date={date} />}
      {s.profiles[s.me]?.goalWeight && (
        <details className="card weight-fold">
          <summary>🙋‍♀️ Resan och jag <span className="muted small">vikt, mått och mens (tryck)</span></summary>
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

function MyCheers({ cheers, nameOf }) {
  if (!cheers.length) return null;
  return (
    <div className="card">
      <h3>Pepp till dig 💌</h3>
      {cheers.map((c) => (
        <div className="item" key={c.id}><span className="big-emoji">{c.emoji}</span><span className="grow"><b>{nameOf(c.from_user)}:</b> {c.message}</span>
          <span className="muted small">{new Date(c.created_at).toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })}</span></div>
      ))}
    </div>
  );
}

export const INVITE_URL = 'https://thunrosanna-cmyk.github.io/fatcamp/?join=familj';

const NUDGES = [
  { e: '🔔', m: 'Dags att träna! Vi väntar på dig 💪', label: '🔔 Puffa' },
  { e: '🔥', m: 'Fan vad bra du är! 🔥', label: '🔥 Pepp' },
];

// Mål med vänner & familj: alla som är med och deras veckomål
function FamilyGoals({ s, date }) {
  const [copied, setCopied] = useState(false);
  const ids = Object.keys(s.profiles).filter((id) => (s.profiles[id]?.goalWeight || s.profiles[id]?.circle === 'familj') && canSee(s, s.me, id));
  const rows = ids.map((id) => {
    const p = s.profiles[id];
    const w = weekWorkouts(forUser(s, id), date);
    const goal = p.workoutGoal || 3;
    return { id, p, w, goal, done: w.goalCount >= goal };
  }).sort((a, b) => (b.w.goalCount / b.goal) - (a.w.goalCount / a.goal));
  const hit = rows.filter((r) => r.done).length;
  const invite = async () => {
    const text = 'Häng med och träna med oss i Fatcamp! 💪 Skapa ett konto här:';
    try {
      if (navigator.share) { await navigator.share({ title: 'Fatcamp', text, url: INVITE_URL }); return; }
    } catch { return; }
    try { await navigator.clipboard.writeText(INVITE_URL); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* ignore */ }
  };
  const dow = (new Date(date + 'T12:00:00').getDay() + 6) % 7;

  return (
    <div className="card family">
      <h3>👨‍👩‍👧 Mål med vänner & familj</h3>
      <p className="muted small">{hit === rows.length && rows.length ? 'ALLA har klarat veckans mål! Ni är sjuka! 🏆' : `${hit} av ${rows.length} har klarat veckans mål. ${7 - dow} dagar kvar, nu fan kör vi!`}</p>
      {rows.map(({ id, p, w, goal, done }) => {
        const last = w.all[w.all.length - 1];
        const mineHf = last && s.cheers.some((c) => c.entry_id === last.id && c.from_user === s.me);
        return (
          <div key={id} className={'fam-row ' + (done ? 'done' : '')}>
            <div className="fam-head">
              <span className="avatar small-av">{(p.name || '?')[0].toUpperCase()}</span>
              <b className="grow">{p.name || 'Någon'}{id === s.me ? ' (du)' : ''}</b>
              <span className="fam-count">{done ? '✅ ' : ''}{fmtPass(w.goalCount)}/{goal}</span>
            </div>
            <div className="fam-dots">
              {Array.from({ length: Math.max(goal, Math.ceil(w.goalCount)) }, (_, i) => <span key={i} className={'fam-dot ' + (i < w.goalCount ? 'on' : '')}>{i + 1 <= w.goalCount ? '💪' : i < w.goalCount ? '½' : ''}</span>)}
            </div>
            {planProgress(p.weekPlan, w.all).length > 0 && (
              <div className="plan-prog small">{planProgress(p.weekPlan, w.all).map((a) => <span key={a.id} className={a.done >= a.n ? 'ok' : ''}>{a.emoji} {a.done}/{a.n}</span>)}</div>
            )}
            {p.tripName && (!p.tripPrivate || id === s.me) && p.goalDate && (
              <div className="small fam-trip">{p.tripEmoji || '🎯'} {p.tripName} · {Math.max(0, daysBetween(date, p.goalDate))} dagar kvar{p.tripPrivate ? ' 🔒' : ''}</div>
            )}
            {last && <div className="muted small">Senast: {last.data.note || 'Träning'}, {new Date(last.date + 'T12:00:00').toLocaleDateString('sv-SE', { weekday: 'long' })}</div>}
            {id !== s.me && (
              <div className="fam-btns">
                {last && (
                  <button className={'hf-btn ' + (mineHf ? 'on' : '')} disabled={mineHf} onClick={() => { actions.cheer(id, '🙌', `High five för ${last.data.note || 'passet'}!`, last.id); celebrate(`High five till ${p.name}! 🙌`); }}>
                    {mineHf ? '🙌 Skickat' : '🙌 High five'}
                  </button>
                )}
                {NUDGES.map((n) => (
                  <button key={n.e} className="hf-btn" onClick={() => { actions.cheer(id, n.e, n.m); celebrate(`Skickat till ${p.name}! ${n.e}`); }}>{n.label}</button>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <button className="btn" onClick={invite}>{copied ? '✅ Länken kopierad!' : '💌 Bjud in mamma, syrran, polare…'}</button>
      <p className="muted small center-text">De får en enkel version: bara träning och veckomål. Ingen vikt, ingen mat.</p>
    </div>
  );
}

const FULL_URL = 'https://thunrosanna-cmyk.github.io/fatcamp/';
// Bjud in: välj om vännen ska ha hela appen eller bara träning
function InviteCard() {
  const [copied, setCopied] = useState(null);
  const share = async (url, text, key) => {
    try { if (navigator.share) { await navigator.share({ title: 'Fatcamp', text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(url); setCopied(key); setTimeout(() => setCopied(null), 2500); } catch { /* ignore */ }
  };
  return (
    <div className="card invite">
      <h3>💌 Bjud in en vän</h3>
      <p className="muted small">Skicka länken i sms eller Messenger. Vännen skapar ett konto och dyker upp i Träna ihop och Mål med vänner.</p>
      <button className="btn" onClick={() => share(FULL_URL, 'Häng med i Fatcamp! Mat, träning och pepp mot målet 🔥', 'full')}>{copied === 'full' ? '✅ Länken kopierad!' : '🔥 Hela Fatcamp (mat, vikt och träning)'}</button>
      <button className="btn ghost" onClick={() => share(INVITE_URL, 'Häng med och träna med oss i Fatcamp! 💪', 'fam')}>{copied === 'fam' ? '✅ Länken kopierad!' : '💪 Bara träning (t.ex. mamma eller syrran)'}</button>
    </div>
  );
}
