import Insights from './Insights';
import { streak } from '../lib/derive';
import { todayStr } from '../lib/calc';

// Puls & rutin: fokus på hur bra allt går, inte på vågen
export default function Routine({ entries, profile, now }) {
  const today = todayStr(now);
  const st = streak(entries, today);
  const month = today.slice(0, 7);
  const workouts = entries.filter((e) => e.kind === 'workout');
  const monthWorkouts = workouts.filter((e) => e.date.startsWith(month)).length;
  const minutes = workouts.reduce((a, e) => a + (Number(e.data.minutes) || 0), 0);
  const foodDays = new Set(entries.filter((e) => e.kind === 'food').map((e) => e.date)).size;
  const off = entries.filter((e) => e.kind === 'dayoff');
  const count = (r) => off.filter((e) => e.data.reason === r).length;
  const waterDays = entries.filter((e) => e.kind === 'water' && e.data.glasses >= 4).length;
  return (
    <div className="page">
      <h2 className="center-text">💓 Puls & rutin</h2>
      <p className="muted center-text">Det är vanorna som gör jobbet. Så här bra går det! 🔥</p>
      <div className="routine-grid">
        <div className="card rt"><b>{st}</b><span>dagar i rad 🔥</span></div>
        <div className="card rt"><b>{monthWorkouts}</b><span>pass i {new Date(today + 'T12:00:00').toLocaleDateString('sv-SE', { month: 'long' })} 💪</span></div>
        <div className="card rt"><b>{Math.round(minutes / 60)} h</b><span>svett totalt 💦</span></div>
        <div className="card rt"><b>{foodDays}</b><span>dagar med mat loggad ⭐</span></div>
        <div className="card rt"><b>{waterDays}</b><span>dagar med 1 liter vatten 💧</span></div>
        <div className="card rt"><b>{count('sjuk')} · {count('bakis')} · {count('vila')}</b><span>🤒 sjuk · 🥴 bakis · 😴 vila</span></div>
      </div>
      <Insights entries={entries} profile={profile} now={now} />
    </div>
  );
}
