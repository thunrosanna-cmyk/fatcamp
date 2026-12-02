import { useMemo, useState } from 'react';
import { actions } from '../lib/store';
import { dayStats, headline, weekWorkouts } from '../lib/derive';
import { todayStr } from '../lib/calc';
import { FOODS, MEALS } from '../data/foods';
import { FOOD_LOGGED, WATER_GLASS, WATER_DONE, pepp } from '../lib/pepp';
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
import { Modal, Ring, Bar, celebrate, NumberInput } from './ui';
import { shrink, uploadPhoto, guessFromPhoto, usePhotoUrl } from '../lib/photos';
import { hasBackend } from '../config';
import { JourneyMini } from './Journey';

export function Thumb({ path, className = 'thumb' }) {
  const url = usePhotoUrl(path);
  if (!path) return null;
  return url ? <img className={className} src={url} alt="" loading="lazy" /> : <span className={className + ' ph'}>📸</span>;
}

export default function Today({ entries, profile, now, goTo, s: all }) {
  const date = todayStr(now);
  const s = dayStats(entries, profile, date);
  const msgs = headline(entries, profile, now);
  const w = weekWorkouts(entries, date);
  const [adding, setAdding] = useState(null);
  const [stepsOpen, setStepsOpen] = useState(false);
  const over = s.remaining < 0;

  return (
    <div className="page">
      {all && <JourneyMini s={all} ids={Object.keys(all.profiles).filter((id) => all.profiles[id]?.goalWeight)} now={now} onClick={() => goTo('friends')} />}
      <div className="pepp-stack">
        {msgs.map((m, i) => <div key={i} className={'pepp ' + m.tone}>{m.text}</div>)}
      </div>

      <WeekGoal done={w.goalCount} goal={profile.workoutGoal || 0} onClick={() => goTo('train')} now={now} />

      <div className="card center">
        <Ring value={s.eaten} max={s.target + s.burned} over={over}>
          <div className="ring-big">{Math.abs(Math.round(s.remaining))}</div>
          <div className="ring-small">{over ? 'kcal över, helt okej!' : 'kcal kvar idag'}</div>
        </Ring>
        <div className="protein-box">
          <div className="between"><b>🍗 Protein</b><span><b>{s.protein}</b> / {s.proteinGoal} g</span></div>
          <Bar value={s.protein} max={s.proteinGoal} color="linear-gradient(90deg,var(--purple),var(--teal))" />
          <div className="muted small">{s.protein >= s.proteinGoal ? 'Proteinmålet klart! Musklerna jublar! 💪🔥' : s.protein === 0 ? 'Protein bygger musklerna. In med det! 🍗' : `${s.proteinGoal - s.protein} g kvar. Kör! 💪`}</div>
        </div>
        <div className="stats3">
          <div><b>{s.target}</b><span>Mål</span></div>
          <div><b>{s.eaten}</b><span>Ätit</span></div>
          <div><b>+{s.burned}</b><span>Rörelse</span></div>
        </div>
      </div>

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
                <span className="grow">{f.data.name}</span>
                <span className="muted">{f.data.kcal} kcal{f.data.protein ? ` · ${f.data.protein} g P` : ''}</span>
                <button className="icon-btn small" onClick={() => actions.remove(f.id)} aria-label="Ta bort">✕</button>
              </div>
            ))}
          </div>
        );
      })}

      <Water entries={entries} date={date} />

      <div>
        <button className="card tile wide" onClick={() => setStepsOpen(true)}>
          <div className="tile-emoji">👟</div>
          <b>{s.steps.toLocaleString('sv-SE')}</b>
          <span className="muted">steg idag</span>
          <Bar value={s.steps} max={10000} color="var(--teal)" />
        </button>

      </div>

      {adding && <AddFood meal={adding} entries={entries} proteinLeft={s.proteinGoal - s.protein} onClose={() => setAdding(null)} />}
      {stepsOpen && <StepsModal current={s.steps} date={date} onClose={() => setStepsOpen(false)} />}
    </div>
  );
}

function AddFood({ meal, entries, proteinLeft, onClose }) {
  const [name, setName] = useState('');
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
  const log = (n, k, pr) => {
    const data = { meal, name: n, kcal: Math.round(Number(k)) };
    if (photo?.path) data.photo = photo.path;
    const p = Math.round(Number(pr)) || 0;
    if (p > 0) data.protein = p;
    actions.add('food', data);
    celebrate(p > 0 && p >= proteinLeft && proteinLeft > 0 ? 'PROTEINMÅLET KLART! Musklerna jublar! 🍗🔥' : photo?.guess?.comment || rnd(FOOD_LOGGED));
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
        setName(guess.name);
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
      <form className="row-add" onSubmit={(e) => { e.preventDefault(); if (name && Number(kcal) >= 0 && kcal !== '') log(name, kcal, prot); }}>
        <input placeholder="Vad åt du?" value={name} onChange={(e) => setName(e.target.value)} />
        <NumberInput placeholder="kcal" value={kcal} onChange={setKcal} className="kcal-in" />
        <NumberInput placeholder="prot g" value={prot} onChange={setProt} className="kcal-in" />
        <button className="btn" disabled={!name || kcal === ''}>Spara</button>
      </form>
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

function StepsModal({ current, date, onClose }) {
  const [v, setV] = useState(current ? String(current) : '');
  return (
    <Modal title="Dagens steg 👟" onClose={onClose}>
      <p className="muted">Fyll i från Hälsa-appen, eller ställ in automatisk synk under Inställningar ⚙️.</p>
      <form className="row-add" onSubmit={(e) => {
        e.preventDefault();
        const n = Math.round(Number(v));
        if (n >= 0) { actions.setDaily('steps', date, { steps: n }); if (n >= 10000) celebrate('10 000 steg! Benen på dig! 🔥'); onClose(); }
      }}>
        <NumberInput placeholder="Antal steg" value={v} onChange={setV} autoFocus />
        <button className="btn">Spara</button>
      </form>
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

function WeekGoal({ done, goal, onClick, now }) {
  if (!goal) return null;
  const left = Math.max(0, goal - done);
  const dow = (now.getDay() + 6) % 7;
  const daysLeft = 7 - dow;
  const msg = left === 0 ? pepp.workoutDone()
    : left === 1 ? 'Ett pass kvar. Kör! 🔥'
    : done === 0 && left < daysLeft ? `${goal} pass den här veckan. Nu fan kör vi! 💪`
    : left >= daysLeft ? `${left} pass kvar, ${daysLeft} dagar. Upp och kör! 💥`
    : `${done} klara, ${left} kvar. Kör hårt! 🔥`;
  return (
    <button className={'card weekgoal ' + (left === 0 ? 'done' : '')} onClick={onClick}>
      <div className="between">
        <b>🏋️‍♀️ Veckans pass</b>
        <span className="wg-count">{done}/{goal}</span>
      </div>
      <div className="wg-dots">
        {Array.from({ length: Math.max(goal, done) }, (_, i) => (
          <span key={i} className={'wg-dot ' + (i < done ? 'on' : '')}>{i < done ? '💪' : ''}</span>
        ))}
      </div>
      <div className="wg-msg">{msg}</div>
    </button>
  );
}
