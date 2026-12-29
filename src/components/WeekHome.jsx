import { weekHomePlan } from '../data/programs';
import { TAICHI_WEEK } from '../data/taichi';
import { todayStr, weekStart, isoWeek } from '../lib/calc';

const WD = ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön'];

// Den som valt tai chi får den veckan i stället för hemmapassen
const planFor = (profile, today = todayStr()) => (profile?.homePlan === 'taichi' ? TAICHI_WEEK : weekHomePlan(isoWeek(today)));
const dayName = (p) => p.short || p.name.split(' · ')[0];

function weekDays(entries, plan, today = todayStr()) {
  const ws = weekStart(today);
  return plan.map((p, i) => {
    const d = new Date(ws + 'T12:00:00'); d.setDate(d.getDate() + i);
    const ds = todayStr(d);
    const done = !!p && entries.some((e) => e.kind === 'workout' && e.date === ds && e.data.programId === p.id);
    return { p, i, ds, done, isToday: ds === today, past: ds < today };
  });
}

// Hela veckan, på Träning-fliken
export default function WeekHome({ entries, onOpen }) {
  return (
    <div className="week-home">
      <b>📆 Veckans hemmapass</b>
      <span className="muted small">Under- och överkropp varvas varannan dag, så inget körs slut. Tryck på dagen och kör! Missat en dag? Ta den du vill, bara du inte kör samma två dagar i rad 😉</span>
      <WeekDays entries={entries} plan={weekHomePlan(isoWeek())} onOpen={onOpen} />
    </div>
  );
}

export function WeekDays({ entries, plan, onOpen }) {
  const days = weekDays(entries, plan);
  return (
      <div className="wh-days">
        {days.map(({ p, i, done, isToday, past }) => p ? (
          <button key={i} className={'wh-day ' + (isToday ? 'today ' : '') + (done ? 'done ' : '') + (past && !done ? 'past' : '')} onClick={() => onOpen(p)}>
            <span className="wh-wd">{WD[i]}{isToday ? ' · idag' : ''}</span>
            <span className="wh-emoji">{done ? '✅' : p.emoji}</span>
            <span className="grow"><b>{dayName(p)}</b><br /><span className="muted small">{p.minutes} min</span></span>
            <span className="muted">›</span>
          </button>
        ) : (
          <div key={i} className={'wh-day rest ' + (isToday ? 'today' : '')}>
            <span className="wh-wd">{WD[i]}{isToday ? ' · idag' : ''}</span>
            <span className="wh-emoji">😴</span>
            <span className="grow"><b>Vila</b><br /><span className="muted small">Promenad eller stretch om du vill</span></span>
          </div>
        ))}
      </div>
  );
}

// Kompakt veckorad på Idag: tryck på en dag så öppnas passet direkt
export function WeekHomeMini({ entries, profile, today, onOpen }) {
  const days = weekDays(entries, planFor(profile, today), today);
  const t = days.find((d) => d.isToday);
  return (
    <div className="card wh-mini">
      <div className="between"><b>{profile?.homePlan === 'taichi' ? '☯️ Veckans tai chi' : '🏠 Veckans hemmapass'}</b>{t && <span className="muted small">{t.p ? (t.done ? 'Dagens pass klart! 🔥' : `Idag: ${dayName(t.p)}, ${t.p.minutes} min`) : 'Idag: vila 😴'}</span>}</div>
      <div className="whm-days">
        {days.map(({ p, i, done, isToday, past }) => (
          <button key={i} disabled={!p} className={'whm-day ' + (isToday ? 'today ' : '') + (done ? 'done ' : '') + (past && !done ? 'past ' : '')} onClick={() => p && onOpen(p)} aria-label={p ? `${WD[i]}: ${p.name}` : `${WD[i]}: vila`}>
            <span className="whm-wd">{WD[i]}</span>
            <span className="whm-emoji">{done ? '✅' : p ? p.emoji : '😴'}</span>
            <span className="whm-min">{p ? p.minutes + "'" : 'vila'}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
