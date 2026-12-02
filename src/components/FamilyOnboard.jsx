import { useState } from 'react';

// Enkel profil för familj och vänner: bara namn och pass per vecka
export default function FamilyOnboard({ name = '', goal = 3, onSave, intro = true, saveLabel = 'Nu kör vi! 💪' }) {
  const [n, setN] = useState(name);
  const [g, setG] = useState(goal || 3);
  return (
    <form className="profile-form" onSubmit={(e) => { e.preventDefault(); if (n.trim()) onSave(n.trim(), g); }}>
      {intro && (
        <>
          <h1 className="hello">Välkommen till Fatcamp! 🔥</h1>
          <p>Du är inbjuden till familjens träningsgäng. Sätt ett veckomål, bocka av passen och peppa varandra. Ingen vikt, ingen matdagbok, bara svett. 💪</p>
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
      <button className="btn" type="submit" disabled={!n.trim()}>{saveLabel}</button>
    </form>
  );
}
