import { dayStats } from '../lib/derive';
import { todayStr, weekStart } from '../lib/calc';

// Dagspoäng 0–100: mat loggad 40, inom kcal 20, pass eller stegmål 25, vatten 15. Sjuk/bakis/vila = 0.
function dayScore(entries, profile, date) {
  if (entries.some((e) => e.kind === 'dayoff' && e.date === date)) return { score: 0, off: true };
  const s = dayStats(entries, profile, date);
  const water = entries.find((e) => e.kind === 'water' && e.date === date)?.data.glasses || 0;
  const man = entries.find((e) => e.kind === 'habits' && e.date === date)?.data.done || [];
  let score = 0;
  if (s.foods.length || man.includes('mat')) score += 40;
  if ((s.foods.length && s.remaining >= -100) || man.includes('kcal')) score += 20;
  if (s.workouts.length || s.steps >= (Number(profile.stepGoal) || 10000) || man.includes('rorelse')) score += 25;
  score += man.includes('vatten') ? 15 : Math.min(15, Math.round((water / 4) * 15));
  return { score, off: false };
}

const hourOf = (e) => {
  if (e.data.time) return Number(e.data.time.slice(0, 2));
  if (e.createdAt && todayStr(new Date(e.createdAt)) === e.date) return new Date(e.createdAt).getHours();
  return null;
};
const WD = ['mån', 'tis', 'ons', 'tor', 'fre', 'lör', 'sön'];

export default function Insights({ entries, profile, now }) {
  const today = todayStr(now);
  const start = [profile.startDate, ...entries.map((e) => e.date)].filter(Boolean).sort()[0] || today;
  const days = [];
  const d = new Date(today + 'T12:00:00');
  for (let i = 0; i < 42; i++) {
    const ds = todayStr(d);
    if (ds < start) break;
    days.unshift({ ds, ...dayScore(entries, profile, ds) });
    d.setDate(d.getDate() - 1);
  }
  if (days.length < 1) return null;
  // Idag räknas inte in i snittet förrän dagen är slut
  const done = days.filter((x) => x.ds < today);
  const avg = done.length ? Math.round(done.reduce((a, x) => a + x.score, 0) / done.length) : null;
  const roll = days.map((_, i) => { const w = days.slice(Math.max(0, i - 6), i + 1); return w.reduce((a, x) => a + x.score, 0) / w.length; });

  // Diagram
  const W = 320, H = 130, pad = 8, bw = (W - pad * 2) / Math.max(7, days.length);
  const y = (v) => H - 18 - (v / 100) * (H - 30);
  const line = roll.map((v, i) => `${i ? 'L' : 'M'}${(pad + bw * i + bw / 2).toFixed(1)},${y(v).toFixed(1)}`).join(' ');

  // Mönster: veckodagar
  const byWd = WD.map(() => []);
  done.forEach((x) => byWd[(new Date(x.ds + 'T12:00:00').getDay() + 6) % 7].push(x.score));
  const wdAvg = byWd.map((a) => (a.length ? Math.round(a.reduce((s, v) => s + v, 0) / a.length) : null));
  const known = wdAvg.map((v, i) => ({ v, i })).filter((x) => x.v != null);
  const weekendAvg = [wdAvg[5], wdAvg[6]].filter((v) => v != null);
  const weekdayAvg = wdAvg.slice(0, 5).filter((v) => v != null);
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

  // Mönster: tid på dygnet för träning
  const workouts = entries.filter((e) => e.kind === 'workout');
  const slots = { morgon: 0, dag: 0, kväll: 0 };
  workouts.forEach((e) => { const h = hourOf(e); if (h == null) return; slots[h < 11 ? 'morgon' : h < 17 ? 'dag' : 'kväll']++; });
  const totalTimed = slots.morgon + slots.dag + slots.kväll;
  const best = Object.entries(slots).sort((a, b) => b[1] - a[1])[0];

  const insights = [];
  if (done.length >= 7 && weekendAvg.length && weekdayAvg.length) {
    const diff = mean(weekdayAvg) - mean(weekendAvg);
    if (diff > 12) insights.push('🍹 Helgerna är svårast. Planera ett helgpass i förväg, så tar vi dem också!');
    else if (diff < -12) insights.push('😎 Du är en helgmaskin! Vardagarna kan få lite mer kärlek.');
    else insights.push('⚖️ Jämn som fan hela veckan. Grymt!');
  }
  if (known.length >= 5) {
    const top = known.reduce((a, b) => (b.v > a.v ? b : a));
    const low = known.reduce((a, b) => (b.v < a.v ? b : a));
    if (top.v - low.v > 15) insights.push(`📈 Bästa dagen: ${WD[top.i]}. Tuffast: ${WD[low.i]}.`);
  }
  if (totalTimed >= 3) insights.push(`⏰ Du tränar oftast på ${best[0] === 'dag' ? 'dagen' : best[0] === 'morgon' ? 'morgonen' : 'kvällen'} (${Math.round((best[1] / totalTimed) * 100)} %). Det är din grej, kör på det!`);
  if (!insights.length) insights.push('Logga några dagar till, så hittar jag dina mönster 🔍');

  const offCount = days.filter((x) => x.off).length;

  // Mens och mat: snitt-kcal på mensdagar jämfört med andra dagar (bara dagar med loggad mat, 90 dagar bakåt)
  const periodDays = new Set(entries.filter((e) => e.kind === 'period').map((e) => e.date));
  const kcalByDay = {};
  entries.filter((e) => e.kind === 'food' && e.date < today).forEach((e) => { kcalByDay[e.date] = (kcalByDay[e.date] || 0) + (Number(e.data.kcal) || 0); });
  const since = todayStr(new Date(Date.now() - 90 * 86400000));
  const pK = [], oK = [];
  Object.entries(kcalByDay).forEach(([ds, k]) => { if (ds >= since && k > 0) (periodDays.has(ds) ? pK : oK).push(k); });
  const pAvg = pK.length ? Math.round(mean(pK)) : null, oAvg = oK.length ? Math.round(mean(oK)) : null;
  const pDiff = pAvg != null && oAvg != null ? pAvg - oAvg : null;
  const periodMsg = !periodDays.size ? null
    : pK.length < 2 || oK.length < 3 ? 'Logga mat några mensdagar till, så ser du om du äter mer då 🔍'
    : pDiff > 150 ? `Du äter ca ${pDiff} kcal mer på mensdagar. Helt normalt, kroppen jobbar! Planera in lite extra protein och mörk choklad i stället för att kriga emot 🍫`
    : pDiff < -150 ? `Du äter ca ${-pDiff} kcal mindre på mensdagar. Glöm inte proteinet 💪`
    : 'Du äter typ lika mycket med eller utan mens. Stabil som fan! 👑';
  return (
    <div className="card insights">
      <div className="between">
        <h3>📊 Hur det går</h3>
        {avg != null && <span className="ins-avg"><b>{avg}</b>/100 i snitt</span>}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="ins-chart" role="img" aria-label="Dagspoäng över tid">
        {[25, 50, 75, 100].map((v) => <line key={v} x1={pad} x2={W - pad} y1={y(v)} y2={y(v)} className="ins-grid" />)}
        {avg != null && <line x1={pad} x2={W - pad} y1={y(avg)} y2={y(avg)} className="ins-avgline" />}
        {days.map((x, i) => (
          <g key={x.ds}>
            <rect x={pad + bw * i + 1} width={Math.max(1, bw - 2)} y={y(Math.max(x.score, 2))} height={H - 18 - y(Math.max(x.score, 2))} rx="2"
              className={x.off ? 'ins-bar off' : x.ds === today ? 'ins-bar today' : 'ins-bar'} />
            {periodDays.has(x.ds) && <circle cx={pad + bw * i + bw / 2} cy={H - 13} r={Math.min(2.5, bw / 3)} className="ins-period" />}
            {x.off && <text x={pad + bw * i + bw / 2} y={H - 22} textAnchor="middle" fontSize={Math.min(10, bw)}>🥴</text>}
            {(i === 0 || x.ds === weekStart(x.ds)) && <text x={pad + bw * i} y={H - 4} className="ins-lbl">{new Date(x.ds + 'T12:00:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'numeric' })}</text>}
          </g>
        ))}
        {days.length > 2 && <path d={line} className="ins-line" />}
      </svg>
      <div className="ins-legend muted small"><span><i className="sw bar" /> dagspoäng</span><span><i className="sw line" /> 7-dagars snitt</span>{avg != null && <span><i className="sw avg" /> ditt snitt</span>}{offCount > 0 && <span>🥴 sjuk/bakis/vila = 0</span>}{days.some((x) => periodDays.has(x.ds)) && <span><i className="sw period" /> mens</span>}</div>
      {known.length >= 3 && (
        <div className="ins-wd">
          {WD.map((l, i) => (
            <div key={l} className="ins-wd-col">
              <div className="ins-wd-bar"><div style={{ height: `${wdAvg[i] ?? 0}%` }} /></div>
              <span>{l}</span>
            </div>
          ))}
        </div>
      )}
      {totalTimed > 0 && (
        <div className="ins-slots">
          {Object.entries(slots).map(([k, v]) => <span key={k} className={'ins-slot' + (best[0] === k && v ? ' top' : '')}>{k === 'morgon' ? '🌅' : k === 'dag' ? '☀️' : '🌙'} {k} <b>{v}</b></span>)}
        </div>
      )}
      {periodMsg && (
        <div className="ins-period-box">
          <b>🩸 Mens & mat</b>
          {pAvg != null && oAvg != null && pK.length >= 2 && oK.length >= 3 && (
            <div className="ins-period-nums"><span>Mensdagar <b>{pAvg}</b> kcal</span><span>Andra dagar <b>{oAvg}</b> kcal</span></div>
          )}
          <div className="small">{periodMsg}</div>
        </div>
      )}
      <ul className="ins-list">{insights.map((t) => <li key={t}>{t}</li>)}</ul>
      <p className="muted small">Poäng per dag: mat loggad 40, inom kalorierna 20, pass eller stegmål 25, vatten 15.</p>
    </div>
  );
}
