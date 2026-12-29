import { useState } from 'react';
import { actions, forUser } from '../lib/store';
import { weekWorkouts, fmtPass } from '../lib/derive';
import { todayStr, weekStart } from '../lib/calc';
import { trioIds, TRIO_URL } from '../lib/trio';
import { Modal, celebrate } from './ui';
import { Thumb } from './Today';
import { LogWorkout, TypeIcon, typeInfo } from './Train';
import { WeekHomeMini } from './WeekHome';
import { RunProgram } from './Programs';

const WD = ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön'];
const LONG = ['Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lördag', 'Söndag'];

function weekDays(entries, profile, today) {
  const ws = weekStart(today);
  return WD.map((label, i) => {
    const d = new Date(ws + 'T12:00:00'); d.setDate(d.getDate() + i);
    const ds = todayStr(d);
    const items = entries.filter((e) => e.kind === 'workout' && e.date === ds);
    const off = entries.some((e) => e.kind === 'dayoff' && e.date === ds);
    const planned = (profile.trainDays || []).includes(i);
    const st = items.length ? 'done' : off ? 'off' : planned && ds >= (profile.startDate || '') ? (ds < today ? 'miss' : 'plan') : '';
    return { i, ds, label, items, st, today: ds === today, future: ds > today };
  });
}

// Startsidans kort: en vecka mån–sön per person, synkad mellan alla tre
export default function TrioWeek({ s, now, weight }) {
  const today = todayStr(now);
  const me = s.me;
  const [sel, setSel] = useState(null); // { id, i }
  const [log, setLog] = useState(null);
  const [copied, setCopied] = useState(false);
  const people = trioIds(s.profiles).map((id) => {
    const p = s.profiles[id];
    const ent = forUser(s, id);
    const w = weekWorkouts(ent, today);
    const goal = p.workoutGoal || 3;
    return { id, p, w, goal, ok: w.goalCount >= goal, name: (p.name || 'Någon').split(' ')[0], days: weekDays(ent, p, today) };
  });
  const hit = people.filter((x) => x.ok).length;
  const mine = people.find((x) => x.id === me);
  const invite = async () => {
    try { if (navigator.share) { await navigator.share({ title: 'Fatcamp', text: 'Häng med och träna med oss! 💪 Skapa ett konto här:', url: TRIO_URL }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(TRIO_URL); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* ignore */ }
  };
  const togglePlan = (i) => {
    const plan = s.profiles[me].trainDays || [];
    const on = plan.includes(i);
    actions.setProfile({ trainDays: on ? plan.filter((x) => x !== i) : [...plan, i].sort() });
    if (!on) celebrate(`${LONG[i]} = träningsdag. Nu fan kör vi! 💪`);
  };
  const tap = (x, d) => {
    if (x.id === me && !d.items.length && d.future) togglePlan(d.i);
    else if (x.id === me && !d.items.length) setLog(d.ds);
    else setSel({ id: x.id, i: d.i });
  };
  const send = (x, emoji, msg, entryId) => { actions.cheer(x.id, emoji, msg, entryId); celebrate(`Skickat till ${x.name}! ${emoji}`); };

  const selX = sel && people.find((x) => x.id === sel.id);
  const selD = selX?.days[sel.i];
  return (
    <div className="card trio">
      <div className="between"><h3>💪 Vår vecka</h3>{people.length > 1 && <span className="muted small">{hit === people.length ? 'Alla i mål! 🏆' : `${hit} av ${people.length} i mål`}</span>}</div>
      {people.map((x) => (
        <section key={x.id} className="trio-p" aria-label={`${x.name}s vecka`}>
          <div className="between">
            <b>{x.name}{x.id === me ? ' (du)' : ''}</b>
            <span className={'trio-goal' + (x.ok ? ' ok' : '')}>{fmtPass(x.w.goalCount)}/{x.goal} pass{x.ok ? ' ✓' : ''}</span>
          </div>
          <div className="trio-days">
            {x.days.map((d) => {
              const min = d.items.reduce((n, e) => n + (Number(e.data.minutes) || 0), 0);
              const status = d.st === 'done' ? `${d.items.length} pass` : { off: 'vila', plan: 'planerat', miss: 'missat' }[d.st] || 'inget';
              return (
                <button key={d.ds} className={`trio-day ${d.st}${d.today ? ' today' : ''}`} onClick={() => tap(x, d)} aria-label={`${x.name} ${LONG[d.i]}: ${status}`}>
                  <span className="trio-wd">{d.label}</span>
                  <span className="trio-ic">{d.st === 'done' ? <TypeIcon t={typeInfo(d.items[0].data.type)} /> : d.st === 'off' ? '😴' : d.st === 'plan' ? '📅' : d.st === 'miss' ? '✕' : x.id === me ? '＋' : '·'}</span>
                  <span className="trio-min">{d.st === 'done' ? (d.items.length > 1 ? `×${d.items.length}` : `${min}'`) : ''}</span>
                </button>
              );
            })}
          </div>
          {x.id !== me && (
            <div className="fam-btns">
              <button className="hf-btn" onClick={() => send(x, '🔔', 'Dags att träna! Vi väntar på dig 💪')}>🔔 Puffa</button>
              <button className="hf-btn" onClick={() => send(x, '🔥', 'Fan vad bra du är! 🔥')}>🔥 Pepp</button>
            </div>
          )}
        </section>
      ))}
      <p className="muted small">Tryck på din dag för att logga ett pass, eller på en kommande dag för att planera den varje vecka 📅</p>
      {people.length < 3 && <button className="btn" onClick={invite}>{copied ? '✅ Länken kopierad!' : '💌 Skicka länken till mamma och Sara'}</button>}

      {log && <LogWorkout weight={weight} date={today} initialDay={log} goalLeft={(mine?.goal || 0) - (mine?.w.goalCount || 0)} onClose={() => setLog(null)} />}
      {selD && (
        <Modal title={`${selX.name} · ${LONG[selD.i].toLowerCase()}`} onClose={() => setSel(null)}>
          {selD.items.map((e) => {
            const sent = s.cheers.some((c) => c.entry_id === e.id && c.from_user === me);
            return (
              <div className="item" key={e.id}>
                <TypeIcon t={typeInfo(e.data.type)} />
                <span className="grow">{e.data.note || typeInfo(e.data.type).label} · {e.data.minutes} min</span>
                <Thumb path={e.data.photo} />
                {selX.id === me
                  ? <button className="icon-btn small" onClick={() => { actions.remove(e.id); if (selD.items.length === 1) setSel(null); }} aria-label="Ta bort">✕</button>
                  : <button className={'hf-btn ' + (sent ? 'on' : '')} disabled={sent} onClick={() => send(selX, '🙌', `High five för ${e.data.note || 'passet'}!`, e.id)}>{sent ? '🙌 Skickat' : '🙌 High five'}</button>}
              </div>
            );
          })}
          {!selD.items.length && <p>{{ off: 'Vilodag 😴', plan: 'Träning planerad 📅', miss: 'Planerat pass som inte blev av. Ge en puff!' }[selD.st] || 'Inget planerat här än.'}</p>}
          {selX.id === me && !selD.future && <button className="btn" onClick={() => { setLog(selD.ds); setSel(null); }}>＋ Logga ett pass till</button>}
        </Modal>
      )}
    </div>
  );
}

// Startsidan för mamma och Sara
export function TrioHome({ s, now, entries, profile, weight }) {
  const [run, setRun] = useState(null);
  const today = todayStr(now);
  return (
    <div className="page">
      <TrioWeek s={s} now={now} weight={weight} />
      <WeekHomeMini entries={entries} today={today} onOpen={setRun} />
      {run && <RunProgram program={run} entries={entries} weight={weight} goalLeft={(profile.workoutGoal || 0) - weekWorkouts(entries, today).goalCount} onClose={() => setRun(null)} />}
    </div>
  );
}
