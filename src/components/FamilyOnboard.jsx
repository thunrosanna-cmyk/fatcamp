import { useState } from 'react';
import { todayStr } from '../lib/calc';

const TRIP_EMOJIS = ['🍹', '🏖️', '👙', '💍', '🎉', '🏔️', '☀️', '💪'];
const inMonths = (n) => { const d = new Date(); d.setMonth(d.getMonth() + n); return todayStr(d); };

// Enkel profil för familj och vänner: namn, pass per vecka och en egen resa
export default function FamilyOnboard({ profile = {}, onSave, intro = true, saveLabel = 'Nu kör vi! 💪' }) {
  const [n, setN] = useState(profile.name || '');
  const [g, setG] = useState(profile.workoutGoal || 3);
  const [trip, setTrip] = useState(profile.tripName || '');
  const [emoji, setEmoji] = useState(profile.tripEmoji || '🍹');
  const [date, setDate] = useState(profile.goalDate || inMonths(6));
  const [priv, setPriv] = useState(!!profile.tripPrivate);
  return (
    <form className="profile-form" onSubmit={(e) => { e.preventDefault(); if (n.trim()) onSave({ name: n.trim(), workoutGoal: g, tripName: trip.trim() || 'Min resa', tripEmoji: emoji, goalDate: date, tripPrivate: priv }); }}>
      {intro && (
        <>
          <h1 className="hello">Välkommen till Fatcamp! 🔥</h1>
          <p>Du är inbjuden till träningsgänget. Sätt upp din egen resa och ett veckomål, bocka av passen och peppa varandra. Ingen vikt, ingen matdagbok, bara svett. 💪</p>
        </>
      )}
      <label>Vad heter du?<input value={n} onChange={(e) => setN(e.target.value)} placeholder="t.ex. Mamma" required /></label>
      <div>
        <div className="muted small">Hur många pass per vecka?</div>
        <div className="goal-pick">
          {[1, 2, 3, 4, 5, 6, 7].map((x) => (
            <button type="button" key={x} className={'goal-num ' + (g === x ? 'on' : '')} onClick={() => setG(x)}>{x}</button>
          ))}
        </div>
      </div>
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
