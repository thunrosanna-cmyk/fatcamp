import { useState } from 'react';
import { todayStr } from '../lib/calc';
import { PLAN_ACTS, planTotal } from '../lib/weekplan';

const TRIP_EMOJIS = ['🍹', '🏖️', '👙', '💍', '🎉', '🏔️', '☀️', '💪'];
const inMonths = (n) => { const d = new Date(); d.setMonth(d.getMonth() + n); return todayStr(d); };

// Enkel profil för familj och vänner: namn, pass per vecka och en egen resa
export default function FamilyOnboard({ profile = {}, onSave, intro = true, trio = false, saveLabel = 'Nu kör vi! 💪' }) {
  const [n, setN] = useState(profile.name || '');
  const [g, setG] = useState(profile.workoutGoal || 3);
  const [plan, setPlan] = useState(profile.weekPlan || {});
  const total = planTotal(plan);
  const step = (id, d) => setPlan({ ...plan, [id]: Math.max(0, Math.min(7, (plan[id] || 0) + d)) });
  const months = (n) => setDate(inMonths(n));
  const [trip, setTrip] = useState(profile.tripName || '');
  const [emoji, setEmoji] = useState(profile.tripEmoji || '🍹');
  const [date, setDate] = useState(profile.goalDate || inMonths(6));
  const [priv, setPriv] = useState(!!profile.tripPrivate);
  return (
    <form className="profile-form" onSubmit={(e) => { e.preventDefault(); if (n.trim()) onSave({ name: n.trim(), workoutGoal: total || g, weekPlan: total ? plan : null, tripName: trip.trim() || 'Min resa', tripEmoji: emoji, goalDate: date, tripPrivate: priv }); }}>
      {intro && (
        <>
          <h1 className="hello">Välkommen till Fatcamp! 🔥</h1>
          <p>{trio ? 'Du är inbjuden att träna ihop med Rosanna och familjen. På startsidan ser ni varandras vecka.' : 'Du är inbjuden till träningsgänget.'} Sätt upp din egen resa och ett veckomål, bocka av passen och peppa varandra. Ingen vikt, ingen matdagbok, bara svett. 💪</p>
        </>
      )}
      <label>Vad heter du?<input value={n} onChange={(e) => setN(e.target.value)} placeholder="t.ex. Mamma" required /></label>
      <div>
        <div className="muted small">Vad tränar du varje vecka? Tryck + för varje pass.</div>
        <div className="plan-acts">
          {PLAN_ACTS.map((a) => (
            <div key={a.id} className={'plan-act' + (plan[a.id] ? ' on' : '')}>
              <span className="grow">{a.emoji} {a.label}</span>
              <button type="button" className="icon-btn small" onClick={() => step(a.id, -1)} aria-label={'Färre ' + a.label}>−</button>
              <b className="plan-n">{plan[a.id] || 0}</b>
              <button type="button" className="icon-btn small" onClick={() => step(a.id, 1)} aria-label={'Fler ' + a.label}>＋</button>
            </div>
          ))}
        </div>
        {total > 0 && <div className="small"><b>{total} pass i veckan</b> blir ditt veckomål. Gympassen kan du köra hemma också! 💪</div>}
      </div>
      {!total && <div>
        <div className="muted small">…eller bara hur många pass per vecka?</div>
        <div className="goal-pick">
          {[1, 2, 3, 4, 5, 6, 7].map((x) => (
            <button type="button" key={x} className={'goal-num ' + (g === x ? 'on' : '')} onClick={() => setG(x)}>{x}</button>
          ))}
        </div>
      </div>}
      <h3 className="trip-h">🎯 Din resa</h3>
      <label>Vad tränar du mot?<input value={trip} onChange={(e) => setTrip(e.target.value)} placeholder="t.ex. Sommaren, bröllopet, 60-årsdagen" /></label>
      <div>
        <div className="muted small">Vad väntar vid målet?</div>
        <div className="goal-pick">
          {TRIP_EMOJIS.map((x) => (
            <button type="button" key={x} className={'goal-num ' + (emoji === x ? 'on' : '')} onClick={() => setEmoji(x)}>{x}</button>
          ))}
        </div>
      </div>
      <div>
        <div className="muted small">Hur länge? Börja gärna med en månad.</div>
        <div className="goal-pick">
          {[[1, '1 mån'], [3, '3 mån'], [6, '6 mån']].map(([m, l]) => (
            <button type="button" key={m} className={'goal-num wide ' + (date === inMonths(m) ? 'on' : '')} onClick={() => months(m)}>{l}</button>
          ))}
        </div>
      </div>
      <label>Klart till<input type="date" value={date} min={todayStr()} onChange={(e) => setDate(e.target.value)} /></label>
      <div>
        <div className="muted small">Vem ser din resa?</div>
        <div className="seg">
          <button type="button" className={!priv ? 'on' : ''} onClick={() => setPriv(false)}>👯 Delad med gänget</button>
          <button type="button" className={priv ? 'on' : ''} onClick={() => setPriv(true)}>🔒 Bara jag</button>
        </div>
        <div className="muted small">Veckomålet (antal pass) ser gänget alltid, det är ju hela grejen. 😉</div>
      </div>
      <button className="btn" type="submit" disabled={!n.trim()}>{saveLabel}</button>
    </form>
  );
}
