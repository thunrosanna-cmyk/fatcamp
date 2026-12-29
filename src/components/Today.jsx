import { useEffect, useMemo, useState } from 'react';
import { actions } from '../lib/store';
import { dayStats, headline, weekWorkouts, fmtPass, passLeftText } from '../lib/derive';
import { todayStr, weekStart } from '../lib/calc';
import { FOODS, MEALS } from '../data/foods';
import { FOOD_LOGGED, WATER_GLASS, WATER_DONE, pepp } from '../lib/pepp';
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
import { Modal, Ring, Bar, celebrate, NumberInput, GoalDots } from './ui';
import { shrink, uploadPhoto, guessFromPhoto, guessFromText, usePhotoUrl } from '../lib/photos';
import { hasBackend } from '../config';
import { JourneyMini } from './Journey';
import Rings from './Rings';
import { WeekHomeMini } from './WeekHome';
import { RunProgram } from './Programs';
import GroupWeek from './GroupWeek';
import { pickedGroup } from './Groups';

export function Thumb({ path, className = 'thumb' }) {
  const url = usePhotoUrl(path);
  if (!path) return null;
  return url ? <img className={className} src={url} alt="" loading="lazy" /> : <span className={className + ' ph'}>📸</span>;
}

export default function Today({ entries, profile, now, goTo, s: all, weight }) {
  const [runProg, setRunProg] = useState(null);
  const today = todayStr(now);
  const [day, setDay] = useState(null);
  const date = day && day < today ? day : today;
  const isToday = date === today;
  const shift = (n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); const ds = todayStr(d); setDay(ds >= today ? null : ds); };
  const s = dayStats(entries, profile, date);
  const msgs = useMemo(() => headline(entries, profile, now), [entries.length, today, now.getHours()]); // eslint-disable-line react-hooks/exhaustive-deps
  const w = weekWorkouts(entries, date);
  const [adding, setAdding] = useState(null);
  const [editFood, setEditFood] = useState(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const over = s.remaining < 0;

  return (
    <div className="page">
      {all && <GroupWeek key={pickedGroup()} s={all} now={now} weight={weight} />}
      {all && <JourneyMini s={all} ids={Object.keys(all.profiles).filter((id) => all.profiles[id]?.goalWeight)} now={now} onClick={() => goTo('friends')} />}
      <div className="pepp-stack">
        <PeppRotator msgs={msgs} />
      </div>

      <WeekGoal done={w.goalCount} goal={profile.workoutGoal || 0} onClick={() => goTo('train')} now={now} entries={entries} today={today} selected={date} onDay={(ds) => setDay(ds >= today ? null : ds)} />
      <WeekHomeMini entries={entries} profile={profile} today={today} onOpen={setRunProg} />
      {runProg && <RunProgram program={runProg} entries={entries} weight={weight} goalLeft={(profile.workoutGoal || 0) - weekWorkouts(entries, today).goalCount} onClose={() => setRunProg(null)} />}

      <div className="day-nav">
        <button className="icon-btn" onClick={() => shift(-1)} aria-label="Dagen före">‹</button>
        <label className="day-label">
          <b>{isToday ? 'Idag' : date === todayStr(new Date(new Date(today + 'T12:00:00').getTime() - 86400000)) ? 'Igår' : new Date(date + 'T12:00:00').toLocaleDateString('sv-SE', { weekday: 'long' })}</b>
          <span className="muted small"> {new Date(date + 'T12:00:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })} 📅</span>
          <input type="date" value={date} max={today} onChange={(e) => setDay(e.target.value && e.target.value < today ? e.target.value : null)} />
        </label>
        <button className="icon-btn" onClick={() => shift(1)} disabled={isToday} aria-label="Dagen efter">›</button>
      </div>
      {!isToday && <button className="pepp back-today" onClick={() => setDay(null)}>Du fyller i en tidigare dag. Glömt? Inga problem! Tryck här för att gå tillbaka till idag ↩️</button>}

      <div className="card center">
        <div className="protein-box big">
          <div className="between"><b>🍗 Protein först!</b><span><b>{s.protein}</b> / {s.proteinGoal} g</span></div>
          <Bar value={s.protein} max={s.proteinGoal} color="linear-gradient(90deg,var(--purple),var(--teal))" />
          <div className="small">{s.protein >= s.proteinGoal ? 'Proteinmålet klart! Musklerna jublar! 💪🔥' : s.protein === 0 ? 'Börja dagen med protein. Ägg, kvarg, kyckling. In med det! 🍗' : <><b>{s.proteinGoal - s.protein} g kvar.</b> Protein håller dig mätt och bygger muskler. Kör! 💪</>}</div>
        </div>
        <Ring value={s.eaten} max={s.target} over={over}>
          <div className="ring-big">{Math.abs(Math.round(s.remaining))}</div>
          <div className="ring-small">{over ? 'kcal över målet' : isToday ? 'kcal kvar idag' : 'kcal kvar den dagen'}</div>
        </Ring>
        <div className="stats3">
          <button className="stat-btn" onClick={() => setGoalOpen(true)}><b>{s.target} ✏️</b><span>Mål</span></button>
          <div><b>{s.eaten}</b><span>Ätit</span></div>
          <div className="bonus"><b>🔥 +{s.burned}</b><span>Bonus, räknas ej</span></div>
        </div>
        {s.burned > 0 && <div className="muted small bonus-note">Träningen är bonus. Du har <b>+{s.burned} kcal</b> extra om du verkligen behöver, men håll målet så går det fortare! 💪</div>}
      </div>
      {goalOpen && <KcalGoal profile={profile} t={s.t} onClose={() => setGoalOpen(false)} />}

      {MEALS.map((m) => {
        const items = s.foods.filter((f) => f.data.meal === m.id);
        const sum = items.reduce((a, f) => a + Number(f.data.kcal || 0), 0);
        return (
          <div className="card meal" key={m.id}>
            <div className="meal-head">
              <span className="meal-emoji">{m.emoji}</span>
              <div className="grow"><b>{m.label}</b>{sum > 0 && <span className="muted"> · {sum} kcal</span>}</div>
              <button className="add-btn" onClick={() => setAdding(m.id)} aria-label={'Lägg till ' + m.label}>＋</button>
            </div>
            {items.map((f) => (
              <div className="item" key={f.id}>
                <Thumb path={f.data.photo} />
                <button className="grow food-edit" onClick={() => setEditFood(f)} aria-label="Ändra">
                  <span>{f.data.name}</span>
                  <span className="muted"> {f.data.kcal} kcal{f.data.protein ? ` · ${f.data.protein} g P` : ''} ✏️</span>
                </button>
                <button className="icon-btn small" onClick={() => actions.remove(f.id)} aria-label="Ta bort">✕</button>
              </div>
            ))}
          </div>
        );
      })}

      <Water entries={entries} date={date} />

      <Rings entries={entries} profile={profile} date={date} />

      {editFood && <EditFood entry={editFood} onClose={() => setEditFood(null)} />}
      {adding && <AddFood meal={adding} date={date} entries={entries} proteinLeft={s.proteinGoal - s.protein} onClose={() => setAdding(null)} />}
    </div>
  );
}

// Textruta som växer med texten
export function AutoText({ value, onChange, placeholder, rows = 2 }) {
  const grow = (el) => { if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px'; } };
  return (
    <textarea className="auto-text" rows={rows} placeholder={placeholder} value={value}
      ref={grow} onChange={(e) => { onChange(e.target.value); grow(e.target); }} />
  );
}

function AddFood({ meal, date, entries, proteinLeft, onClose }) {
  const [name, setName] = useState('');
  const [dish, setDish] = useState(''); // kort namn från AI:n, går att ändra
  const [kcal, setKcal] = useState('');
  const [prot, setProt] = useState('');
  const [q, setQ] = useState('');
  const recents = useMemo(() => {
    const seen = new Map();
    [...entries].reverse().filter((e) => e.kind === 'food').forEach((e) => {
      if (!seen.has(e.data.name)) seen.set(e.data.name, { name: e.data.name, kcal: e.data.kcal, protein: e.data.protein });
    });
    return [...seen.values()].slice(0, 12);
  }, [entries]);
  const list = (q ? [...recents, ...FOODS.filter((f) => !recents.some((r) => r.name === f.name))] : recents.length ? recents : FOODS)
    .filter((f) => f.name.toLowerCase().includes(q.toLowerCase()))
    .slice(0, 30);

  const [photo, setPhoto] = useState(null); // { preview, path, busy, guess, error }
  const [tg, setTg] = useState(null); // textgissning { busy, guess, error }
  const guessText = async () => {
    const text = name.trim();
    if (!text) return;
    setTg({ busy: true });
    try {
      const guess = await guessFromText(text);
      setTg({ guess });
      setDish(guess.name || '');
      setKcal(String(Math.round(guess.kcal)));
      if (guess.protein_g) setProt(String(Math.round(guess.protein_g)));
    } catch (e) { setTg({ error: e.message }); }
  };
  const log = (n, k, pr) => {
    const data = { meal, name: n, kcal: Math.round(Number(k)) };
    if (photo?.path) data.photo = photo.path;
    const p = Math.round(Number(pr)) || 0;
    if (p > 0) data.protein = p;
    actions.add('food', data, date);
    celebrate(p > 0 && p >= proteinLeft && proteinLeft > 0 ? 'PROTEINMÅLET KLART! Musklerna jublar! 🍗🔥' : photo?.guess?.comment || tg?.guess?.comment || rnd(FOOD_LOGGED));
    onClose();
  };
  const mealLabel = MEALS.find((m) => m.id === meal)?.label;

  const onPhoto = async (file) => {
    if (!file) return;
    setPhoto({ busy: true });
    try {
      const img = await shrink(file);
      setPhoto({ preview: img.preview, busy: true });
      const [path, guess] = await Promise.all([
        uploadPhoto(img.blob),
        guessFromPhoto(img.base64).catch((e) => ({ error: e.message })),
      ]);
      if (guess.error) {
        setPhoto({ preview: img.preview, path, busy: false, error: guess.error });
      } else {
        setPhoto({ preview: img.preview, path, busy: false, guess });
        setDish(guess.name);
        setKcal(String(Math.round(guess.kcal)));
        if (guess.protein_g) setProt(String(Math.round(guess.protein_g)));
      }
    } catch (e) {
      setPhoto({ busy: false, error: 'Kunde inte läsa bilden, testa igen! 📸' });
      console.error(e);
    }
  };

  return (
    <Modal title={'Lägg till ' + mealLabel.toLowerCase()} onClose={onClose}>
      {hasBackend && (
        <label className="photo-btn">
          <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
          📸 {photo ? 'Ta en ny bild' : 'Fota maten, så gissar AI:n kalorierna'}
        </label>
      )}
      {photo && (
        <div className="photo-card">
          {photo.preview && <img src={photo.preview} alt="Din måltid" />}
          <div className="grow">
            {photo.busy && <p className="muted">Kollar in din mat… 🔍✨</p>}
            {photo.guess && (
              <>
                <p><b>{photo.guess.comment}</b></p>
                <p className="muted small">{photo.guess.items.map((i) => `${i.name} ~${Math.round(i.kcal)}`).join(' · ')}</p>
                <p className="muted small">Ändra gärna nedan om det inte stämmer, sen Spara.</p>
              </>
            )}
            {photo.error && <p className="err">{photo.error}</p>}
          </div>
        </div>
      )}
      <form className="food-form" onSubmit={(e) => { e.preventDefault(); const n = (dish || name).trim(); if (n && kcal !== '' && Number(kcal) >= 0) log(n, kcal, prot); }}>
        <AutoText placeholder={hasBackend ? 'Skriv vad du åt, så mycket du vill. T.ex. 2 ägg, en ostmacka med skinka och en kaffe med mjölk' : 'Vad åt du?'} value={name} onChange={setName} rows={4} />
        {hasBackend && (
          <button type="button" className="btn ai-btn" disabled={!name.trim() || tg?.busy} onClick={guessText}>
            {tg?.busy ? 'Räknar… 🧮' : tg?.guess ? '✨ Gissa igen (efter ändringar)' : '✨ Gissa kcal och protein'}
          </button>
        )}
        {dish !== '' || tg?.guess ? (
          <label className="small-label name-field">✏️ Namn i dagboken (ändra om du vill)<input value={dish} onChange={(e) => setDish(e.target.value)} placeholder="t.ex. Kesoscones" /></label>
        ) : null}
        <div className="row-add">
          <label className="small-label">kcal<NumberInput placeholder="kcal" value={kcal} onChange={setKcal} className="kcal-in" /></label>
          <label className="small-label">Protein g<NumberInput placeholder="g" value={prot} onChange={setProt} className="kcal-in" /></label>
          <button className="btn save-food" disabled={!(dish || name).trim() || kcal === ''}>Spara ✅</button>
        </div>
      </form>
      {hasBackend && !tg && kcal === '' && <p className="muted small">Skriv vad du åt och tryck ✨ Gissa. AI:n fyller i, du kan ändra allt innan du trycker Spara.</p>}
      {tg && (
        <div className="photo-card">
          <div className="grow">
            {tg.busy && <p className="muted">Räknar på din mat… 🧮✨</p>}
            {tg.guess && (
              <>
                <p><b>{tg.guess.comment}</b></p>
                <p className="muted small">{tg.guess.items.map((i) => `${i.name} ~${Math.round(i.kcal)}`).join(' · ')}</p>
                <p className="muted small">Inget är sparat än. Ändra namn, kcal eller protein om det inte stämmer, eller ändra texten och gissa igen. Sen Spara ✅</p>
              </>
            )}
            {tg.error && <p className="err">{tg.error}</p>}
          </div>
        </div>
      )}
      <input className="search" placeholder="🔍 Sök snabbval…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="muted small-title">{!q && recents.length ? 'Senast ätit' : 'Snabbval'}</div>
      <div className="quick-list">
        {list.map((f) => (
          <button key={f.name} className="quick" onClick={() => log(f.name, f.kcal, f.protein)}>
            <span className="grow">{f.name}{f.protein >= 15 && ' 💪'}</span><span className="muted">{f.kcal} kcal{f.protein ? ` · ${f.protein} g P` : ''}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

const GLASSES = 4; // 4 x 2,5 dl = 1 liter

function Water({ entries, date }) {
  const n = entries.find((e) => e.kind === 'water' && e.date === date)?.data.glasses || 0;
  const tap = (i) => {
    const next = i < n ? i : i + 1; // tryck på ett fyllt glas för att ångra
    actions.setDaily('water', date, { glasses: next });
    if (next > n) {
      if (next >= GLASSES) celebrate(WATER_DONE, { fireworks: true });
      else celebrate(WATER_GLASS[Math.min(next - 1, WATER_GLASS.length - 1)]);
    }
  };
  return (
    <div className={'card water ' + (n >= GLASSES ? 'done' : '')}>
      <div className="between">
        <b>💧 Vatten</b>
        <span className="muted">{(n * 0.25).toLocaleString('sv-SE')} / 1 liter</span>
      </div>
      <div className="glasses">
        {Array.from({ length: GLASSES }, (_, i) => (
          <button key={i} className={'glass ' + (i < n ? 'full' : '')} onClick={() => tap(i)} aria-label={'Glas ' + (i + 1)}>
            <span className="glass-fill" />
            <span className="glass-emoji">{i < n ? '💧' : '＋'}</span>
          </button>
        ))}
      </div>
      {n >= GLASSES && <p className="water-done">Hell yeah! Dagens liter är klar! 🎆</p>}
    </div>
  );
}

const WD = ['M', 'T', 'O', 'T', 'F', 'L', 'S'];
const OFF = [
  { id: 'sjuk', e: '🤒', label: 'Sjuk', pep: 'Krya på dig! Vila är också träning 💖' },
  { id: 'bakis', e: '🥴', label: 'Bakis', pep: 'Hahaha, det händer de bästa! Vatten, sömn, sen kör vi igen 💦' },
  { id: 'vila', e: '😴', label: 'Vilodag', pep: 'Vilodag inlagd. Musklerna tackar dig! 😌' },
];
function WeekGoal({ done, goal, onClick, now, entries, today, selected, onDay }) {
  const ws = weekStart(today);
  const foodDays = new Set(entries.filter((e) => e.kind === 'food' && e.date >= ws).map((e) => e.date));
  const gymDays = new Set(entries.filter((e) => e.kind === 'workout' && e.date >= ws).map((e) => e.date));
  const offDays = Object.fromEntries(entries.filter((e) => e.kind === 'dayoff' && e.date >= ws).map((e) => [e.date, e]));
  const selOff = entries.find((e) => e.kind === 'dayoff' && e.date === selected);
  const setOff = (o) => {
    if (selOff) actions.remove(selOff.id);
    if (o && selOff?.data.reason !== o.id) { actions.add('dayoff', { reason: o.id }, selected); celebrate(o.pep); }
  };
  const days = WD.map((l, i) => { const d = new Date(ws + 'T12:00:00'); d.setDate(d.getDate() + i); return { l, ds: todayStr(d) }; });
  const missed = days.filter((d) => d.ds < today && !foodDays.has(d.ds) && !offDays[d.ds]).length;
  const stars = (
    <div className="food-stars">
      <div className="fs-title"><span>{missed ? `${missed} dag${missed > 1 ? 'ar' : ''} utan mat, tryck och fyll i!` : (Object.keys(offDays).length ? 'Koll på hela veckan, inga luckor! 🥗' : 'Mat loggad varje dag. Snyggt! 🥗')}</span></div>
      <div className="fs-row">
        {days.map((d) => {
          const on = foodDays.has(d.ds);
          const off = !on && offDays[d.ds] && OFF.find((o) => o.id === offDays[d.ds].data.reason);
          const cls = on ? 'on' : off ? 'off' : d.ds > today ? 'future' : d.ds === today ? 'today' : 'miss';
          return (
            <button key={d.ds} className={'fs-day ' + cls + (d.ds === selected ? ' sel' : '')} disabled={d.ds > today} onClick={(e) => { e.stopPropagation(); onDay(d.ds); }} aria-label={'Mat ' + d.ds}>
              <span className="fs-star">{on ? '🥗' : off ? off.e : d.ds < today ? '✕' : ''}{gymDays.has(d.ds) && <span className="fs-badge">💪</span>}</span>
              <span className="fs-l">{d.l}</span>
            </button>
          );
        })}
      </div>
      <div className="fs-off" onClick={(e) => e.stopPropagation()}>
        <span>{selected === today ? 'Idag:' : new Date(selected + 'T12:00:00').toLocaleDateString('sv-SE', { weekday: 'short', day: 'numeric' }) + ':'}</span>
        {OFF.map((o) => (
          <button key={o.id} className={'fs-off-btn' + (selOff?.data.reason === o.id ? ' on' : '')} onClick={() => setOff(o)}>{o.e} {o.label}</button>
        ))}
      </div>
    </div>
  );
  if (!goal) return <div className="card weekgoal">{stars}</div>;
  const left = Math.max(0, goal - done);
  const dow = (now.getDay() + 6) % 7;
  const daysLeft = 7 - dow;
  const msg = left === 0 ? pepp.workoutDone()
    : left % 1 || left === 1 ? passLeftText(left)
    : done === 0 && left < daysLeft ? `${goal} pass den här veckan. Nu fan kör vi! 💪`
    : left >= daysLeft ? `${left} pass kvar, ${daysLeft} dagar. Upp och kör! 💥`
    : `${done} klara, ${left} kvar. Kör hårt! 🔥`;
  return (
    <div className={'card weekgoal compact ' + (left === 0 ? 'done' : '')} onClick={onClick} role="button" title={msg}>
      <div className="wg-top">
        <b className="wg-title">🏋️‍♀️ Veckans pass</b>
        <GoalDots done={done} goal={goal} dotClass="wg-dot" />
        <span className="wg-count">{fmtPass(done)}/{goal}</span>
      </div>
      {left > 0 && left % 1 !== 0 && <div className="wg-half">{passLeftText(left)}</div>}
      {stars}
    </div>
  );
}

// En enda peppbanner som byter text var 6:e sekund
function PeppRotator({ msgs }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (msgs.length < 2) return;
    const t = setInterval(() => setI((x) => x + 1), 6000);
    return () => clearInterval(t);
  }, [msgs.length]);
  if (!msgs.length) return null;
  const m = msgs[i % msgs.length];
  return <div key={i % msgs.length} className={'pepp rot ' + m.tone} onClick={() => setI(i + 1)}>{m.text}</div>;
}

// Ändra en loggad matrad i efterhand (namn, kcal, protein, måltid)
function EditFood({ entry, onClose }) {
  const d = entry.data;
  const [name, setName] = useState(d.name || '');
  const [kcal, setKcal] = useState(String(d.kcal ?? ''));
  const [protein, setProtein] = useState(String(d.protein ?? ''));
  const [meal, setMeal] = useState(d.meal);
  const [mult, setMult] = useState(1);
  const base = { kcal: Number(String(kcal).replace(',', '.')) || 0, protein: Number(String(protein).replace(',', '.')) || 0 };
  const save = () => {
    actions.update(entry.id, { name: name.trim() || d.name, kcal: Math.round(base.kcal * mult), protein: Math.round(base.protein * mult), meal });
    celebrate('Fixat! ✏️');
    onClose();
  };
  return (
    <Modal title="Ändra ✏️" onClose={onClose}>
      <div className="profile-form">
        <label>Namn i dagboken<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <div className="row2">
          <label>kcal<NumberInput value={kcal} onChange={setKcal} /></label>
          <label>Protein (g)<NumberInput value={protein} onChange={setProtein} /></label>
        </div>
        <div>
          <div className="muted small">Åt du mer eller mindre?</div>
          <div className="seg seg4">
            {[0.5, 1, 1.5, 2].map((m) => <button type="button" key={m} className={mult === m ? 'on' : ''} onClick={() => setMult(m)}>{m === 1 ? 'Som det är' : `× ${String(m).replace('.', ',')}`}</button>)}
          </div>
          {mult !== 1 && <div className="small">Blir {Math.round(base.kcal * mult)} kcal · {Math.round(base.protein * mult)} g protein</div>}
        </div>
        <div className="seg seg5">
          {MEALS.map((m) => <button type="button" key={m.id} className={meal === m.id ? 'on' : ''} onClick={() => setMeal(m.id)}>{m.emoji}</button>)}
        </div>
        <button className="btn big" onClick={save}>Spara 💪</button>
        <button className="btn ghost" onClick={() => { actions.remove(entry.id); onClose(); }}>Ta bort</button>
      </div>
    </Modal>
  );
}

function KcalGoal({ profile, t, onClose }) {
  const [adj, setAdj] = useState(Number(profile.kcalAdjust) || 0);
  const [own, setOwn] = useState('');
  const [prot, setProt] = useState(profile.proteinGoal || '');
  if (!t) return null;
  const floor = t.floor || 1200;
  const auto = t.auto ?? t.target;
  const target = Math.max(floor, auto + adj);
  const perMonth = (kcal) => Math.round(((t.maintenance - kcal) * 30.4 / 7700) * 10) / 10;
  const fmt = (n) => String(n).replace('.', ',');
  const twoKg = Math.round((t.maintenance - (2 * 7700) / 30.4) / 10) * 10;
  const pick = (kcal) => { setOwn(''); setAdj(kcal - auto); };
  const typeOwn = (v) => { setOwn(v); const n = Number(v); if (n >= 500) setAdj(Math.round(n) - auto); };
  const save = () => { actions.setProfile({ kcalAdjust: target - auto, proteinGoal: Number(prot) || undefined }); celebrate('Nytt mål. Nu fan kör vi! 🔥'); onClose(); };
  const opts = [['Auto', auto], ['−200', auto - 200], ['−300', auto - 300], ['−500', auto - 500], ['📉 2 kg/mån', twoKg]];
  return (
    <Modal title="🎯 Ditt kalorimål" onClose={onClose}>
      <div className="center">
        <div className="ring-big">{target} kcal</div>
        <div className="muted small">ca <b>{fmt(perMonth(target))} kg/månad</b> · appen räknade {auto} kcal</div>
      </div>
      <p className="small">Går det för långsamt? Dra ner. Träning räknas aldrig in, den är bara bonus.</p>
      <div className="seg seg5 kcal-opts">
        {opts.map(([l, kcal]) => (
          <button key={l} className={!own && Math.max(floor, kcal) === target ? 'on' : ''} onClick={() => pick(kcal)}>{l}</button>
        ))}
      </div>
      <label>✍️ Eller skriv eget mål (kcal/dag)<NumberInput value={own} placeholder={String(target)} onChange={typeOwn} /></label>
      {(auto + adj < floor) && <p className="muted small">Lägre än {floor} kcal går inte. Det är golvet för att det ska vara hållbart, så målet blir {floor}.</p>}
      <label>🍗 Proteinmål (g/dag)<NumberInput value={prot} placeholder={String(Math.round(((profile.goalWeight || 65) * 1.6) / 5) * 5)} onChange={setProt} /></label>
      <button className="btn big" onClick={save}>Spara</button>
    </Modal>
  );
}
