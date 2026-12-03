import { useState } from 'react';
import { actions } from '../lib/store';
import { todayStr } from '../lib/calc';
import { celebrate } from './ui';

// Mens: en entry per dag (kind 'period'). Tryck på en dag för att slå av/på.
export default function Period({ entries, now }) {
  const today = todayStr(now);
  const byDate = {};
  entries.filter((e) => e.kind === 'period').forEach((e) => { byDate[e.date] = e; });
  const [off, setOff] = useState(0); // veckor: 0 = de senaste 14 dagarna, 1 = en vecka framåt
  const days = [];
  const d = new Date(today + 'T12:00:00');
  d.setDate(d.getDate() + off * 7);
  for (let i = 0; i < 14; i++) { days.unshift(todayStr(d)); d.setDate(d.getDate() - 1); }
  const span = `${new Date(days[0] + 'T12:00:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })} – ${new Date(days[13] + 'T12:00:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })}`;
  const toggle = (ds) => {
    if (byDate[ds]) actions.remove(byDate[ds].id);
    else { actions.add('period', { on: true }, ds); if (ds === today) celebrate('Mens registrerad 🩸 Var snäll mot dig själv idag!'); }
  };
  const onToday = !!byDate[today];
  return (
    <div className="card period">
      <h3>🩸 Mens</h3>
      <button className={'btn ' + (onToday ? 'ghost' : '')} onClick={() => toggle(today)}>{onToday ? '✓ Mens idag (tryck för att ta bort)' : '🩸 Jag har mens idag'}</button>
      <p className="muted small">Glömt eller vill planera? Tryck på dagarna 👇</p>
      <div className="period-nav">
        <button className="icon-btn small" onClick={() => setOff(off - 1)} aria-label="En vecka bakåt">‹</button>
        <span className="small">{span}</span>
        <button className="icon-btn small" disabled={off >= 1} onClick={() => setOff(off + 1)} aria-label="En vecka framåt">›</button>
      </div>
      <div className="period-strip">
        {days.map((ds) => {
          const dt = new Date(ds + 'T12:00:00');
          return (
            <button key={ds} className={'period-day' + (byDate[ds] ? ' on' : '') + (ds === today ? ' today' : '') + (ds > today ? ' future' : '')} onClick={() => toggle(ds)}>
              <span>{dt.toLocaleDateString('sv-SE', { weekday: 'narrow' })}</span>
              <b>{byDate[ds] ? '🩸' : dt.getDate()}</b>
            </button>
          );
        })}
      </div>
      <p className="muted small">Under 💓 Rutin ser du sen om du äter annorlunda de dagarna.</p>
    </div>
  );
}
