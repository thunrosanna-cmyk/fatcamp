import { actions } from '../lib/store';
import { todayStr } from '../lib/calc';
import { celebrate } from './ui';

// Mens: en entry per dag (kind 'period'). Tryck på en dag för att slå av/på.
export default function Period({ entries, now }) {
  const today = todayStr(now);
  const byDate = {};
  entries.filter((e) => e.kind === 'period').forEach((e) => { byDate[e.date] = e; });
  const days = [];
  const d = new Date(today + 'T12:00:00');
  for (let i = 0; i < 14; i++) { days.unshift(todayStr(d)); d.setDate(d.getDate() - 1); }
  const toggle = (ds) => {
    if (byDate[ds]) actions.remove(byDate[ds].id);
    else { actions.add('period', { on: true }, ds); if (ds === today) celebrate('Mens registrerad 🩸 Var snäll mot dig själv idag!'); }
  };
  const onToday = !!byDate[today];
  return (
    <div className="card period">
      <h3>🩸 Mens</h3>
      <button className={'btn ' + (onToday ? 'ghost' : '')} onClick={() => toggle(today)}>{onToday ? '✓ Mens idag (tryck för att ta bort)' : '🩸 Jag har mens idag'}</button>
      <p className="muted small">Glömt? Tryck på dagarna du hade mens 👇</p>
      <div className="period-strip">
        {days.map((ds) => {
          const dt = new Date(ds + 'T12:00:00');
          return (
            <button key={ds} className={'period-day' + (byDate[ds] ? ' on' : '') + (ds === today ? ' today' : '')} onClick={() => toggle(ds)}>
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
