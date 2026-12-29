import SweatyPhoto from './SweatyPhoto';
import { Thumb } from './Today';
import { useState } from 'react';
import { actions } from '../lib/store';
import { weekWorkouts, fmtPass, passLeftText, passPoints } from '../lib/derive';
import { planProgress } from '../lib/weekplan';
import { burnKcal, todayStr, weekStart, MET } from '../lib/calc';
import { pepp, WORKOUT_LOGGED } from '../lib/pepp';
import { Modal, celebrate, NumberInput, GoalDots } from './ui';
import Programs from './Programs';
import ReadyWeeks from './ReadyWeeks';
import { weekOf } from '../data/weeks';
import TrainTogether, { sharesWith } from './TrainTogether';
import { canSee, groupOnly } from '../lib/groups';
import GroupsCard from './Groups';

const TYPES = [
  { id: 'gym', label: 'Gympass', emoji: '🏋️‍♀️' },
  { id: 'hemma', label: 'Hemmapass', emoji: '🏠', img: 'img/hemma.png' },
  { id: 'promenad', label: 'Promenad', emoji: '🚶‍♀️' },
  { id: 'löpning', label: 'Löpning', emoji: '🏃‍♀️' },
  { id: 'intervaller', label: 'Intervaller', emoji: '⚡' },
  { id: 'cykel', label: 'Cykel', emoji: '🚴‍♀️' },
  { id: 'simning', label: 'Simning', emoji: '🏊‍♀️' },
  { id: 'yoga', label: 'Yoga', emoji: '🧘‍♀️' },
  { id: 'taichi', label: 'Tai chi', emoji: '☯️' },
  { id: 'dans', label: 'Dans', emoji: '💃' },
  { id: 'fotboll', label: 'Fotboll', emoji: '⚽' },
  { id: 'padel', label: 'Padel', emoji: '🎾' },
  { id: 'annat', label: 'Annat', emoji: '✨' },
];
export const typeInfo = (id) => TYPES.find((t) => t.id === id) || TYPES[TYPES.length - 1];
const DAYS = ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön'];

export default function Train({ entries, profile, weight, now, cheers = [], nameOf = () => 'Kompisen', gifts = [], made = [], members = {}, me, s, goHome }) {
  const date = todayStr(now);
  const w = weekWorkouts(entries, date);
  const goal = profile.workoutGoal || 0;
  const [open, setOpen] = useState(false);
  const [kcalFor, setKcalFor] = useState(null);
  const ws = weekStart(date);
  const days = DAYS.map((label, i) => {
    const d = new Date(ws + 'T12:00:00'); d.setDate(d.getDate() + i);
    const ds = todayStr(d);
    return { label, ds, items: w.all.filter((e) => e.date === ds), future: ds > date };
  });
  const done = goal && w.goalCount >= goal;
  // Den som bara är med i en grupp ser gruppens vecka på startsidan i stället för Träna ihop
  const together = s && !groupOnly(s, me) && !(profile.hideViews || []).includes('together');
  // Har man en färdig vecka ligger den och passlistan allra högst upp. De med egen viktresa får kortet under gympassen.
  const top = !profile.goalWeight && !!weekOf(profile);
  const ready = <ReadyWeeks profile={profile} entries={entries} weight={weight} goalLeft={goal - w.goalCount} />;
  const programs = <Programs profile={profile} entries={entries} weight={weight} goalLeft={goal - w.goalCount} gifts={gifts} made={made} members={Object.fromEntries(Object.entries(members).filter(([id]) => !s || canSee(s, me, id)))} me={me} nameOf={nameOf} />;
  const plan = profile.trainDays || [];
  const togglePlan = (i) => {
    const next = plan.includes(i) ? plan.filter((x) => x !== i) : [...plan, i].sort();
    actions.setProfile({ trainDays: next });
    if (!plan.includes(i)) celebrate(`${DAYS[i]} = träningsdag. Jag pushar dig! 💪`);
  };

  return (
    <div className="page">
      {top && <>{ready}{programs}</>}
      {together && <TrainTogether s={s} now={now} />}
      {!(together && Object.keys(members).some((id) => id !== me && !groupOnly(s, id) && (members[id]?.goalWeight || members[id]?.circle === 'familj') && sharesWith(members[id], me))) && <div className={'card hero ' + (done ? 'done' : '')}>
        <div className="hero-num">{fmtPass(w.goalCount)}<span>/{goal}</span></div>
        <div>pass mot veckomålet</div>
        <div className="muted small">15-minuterspass räknas som ½{weekOf(profile) && ', men passen i din vecka som hela'}</div>
        {planProgress(profile.weekPlan, w.all).length > 0 && <div className="plan-prog">{planProgress(profile.weekPlan, w.all).map((a) => <span key={a.id} className={a.done >= a.n ? 'ok' : ''}>{a.emoji} {a.label} {a.done}/{a.n}</span>)}</div>}
        {goal > 0 && <GoalDots done={w.goalCount} goal={goal} dotClass="gdot" />}
        <p className="hero-pepp">{done ? pepp.workoutDone() : (goal - w.goalCount) % 1 || goal - w.goalCount === 1 ? passLeftText(goal - w.goalCount) : pepp.workoutBehind()}</p>
      </div>}

      {s && !profile.goalWeight && <GroupsCard s={s} goHome={goHome} />}

      {!profile.goalWeight && !top && ready}

      {!top && programs}

      {profile.goalWeight && ready}

      <button className="btn big" onClick={() => setOpen(true)}>＋ Logga annan träning eller aktivitet</button>

      <div className="card">
        <h3>Veckan</h3>
        <p className="muted small">Glömt logga? Tryck på dagen 👇</p>
        <div className="week">
          {days.map((d, i) => (
            <button key={d.ds} className={'wday ' + (d.ds === date ? 'today ' : '') + (d.future ? 'future' : '')} disabled={d.future} onClick={() => setOpen(d.ds)} aria-label={'Logga pass ' + d.label}>
              <span className="muted">{d.label}</span>
              <div className="wday-icons">{d.items.map((e) => <TypeIcon key={e.id} t={typeInfo(e.data.type)} />)}{!d.items.length && (plan.includes(i) ? <span className="wday-plan">📅</span> : !d.future && <span className="wday-plus">＋</span>)}</div>
            </button>
          ))}
        </div>
        <div className="plan-box">
          <b>📅 Min träningsplan</b>
          <span className="muted small">Tryck på dagarna du tänker träna. Då får du en pushnotis på morgonen, och en till på eftermiddagen om passet inte är gjort.</span>
          <div className="plan-days">
            {DAYS.map((l, i) => (
              <button key={l} className={'plan-day ' + (plan.includes(i) ? 'on' : '')} onClick={() => togglePlan(i)}>{l}</button>
            ))}
          </div>
          {plan.length > 0 && (
            <span className="small">{plan.length} dag{plan.length > 1 ? 'ar' : ''} i veckan{goal ? (plan.length >= goal ? `, det räcker till målet (${goal}). Nu fan kör vi! 🔥` : `, men målet är ${goal}. Lägg till ${goal - plan.length} till? 😏`) : '.'}</span>
          )}
        </div>
      </div>

      {w.all.length > 0 && (
        <div className="card">
          <h3>Loggat denna vecka</h3>
          {[...w.all].reverse().map((e) => (
            <div className="item" key={e.id}>
              <TypeIcon t={typeInfo(e.data.type)} />
              <span className="grow">
                {e.data.note || typeInfo(e.data.type).label} · {e.data.minutes} min
                {e.data.countsAsGoal && <span className="tag">mål</span>}
                {cheers.filter((c) => c.entry_id === e.id).map((c) => <span key={c.id} className="tag hf-tag">🙌 {nameOf(c.from_user)}</span>)}
              </span>
              <Thumb path={e.data.photo} />
              <button className="kcal-edit muted" onClick={() => setKcalFor(e)} aria-label="Ändra kcal">{e.data.kcal} kcal ✏️</button>
              <button className="icon-btn small" onClick={() => actions.remove(e.id)} aria-label="Ta bort">✕</button>
            </div>
          ))}
        </div>
      )}

      {kcalFor && <EditKcal entry={kcalFor} onClose={() => setKcalFor(null)} />}
      {open && <LogWorkout weight={weight} date={date} initialDay={typeof open === 'string' ? open : date} onClose={() => setOpen(false)} goalLeft={goal - w.goalCount} />}
    </div>
  );
}

export function LogWorkout({ weight, date, initialDay, onClose, goalLeft }) {
  const [photo, setPhoto] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [type, setType] = useState('gym');
  const [minutes, setMinutes] = useState('45');
  const [note, setNote] = useState('');
  const [counts, setCounts] = useState(true);
  const [day, setDay] = useState(initialDay || date);
  const [time, setTime] = useState(() => new Date().toTimeString().slice(0, 5));
  const auto = burnKcal(type, Number(minutes) || 0, weight || 70);
  const [own, setOwn] = useState(''); // egna kcal, t.ex. från klockan
  const kcal = Number(String(own).replace(',', '.')) > 0 ? Math.round(Number(String(own).replace(',', '.'))) : auto;
  return (
    <Modal title="Logga aktivitet" onClose={onClose}>
      <div className="type-grid">
        {TYPES.map((t) => (
          <button key={t.id} className={'type ' + (type === t.id ? 'on' : '')} onClick={() => { setType(t.id); setCounts(['gym', 'hemma', 'taichi'].includes(t.id)); }}>
            <TypeIcon t={t} />{t.label}
          </button>
        ))}
      </div>
      <div className="row2">
        <label>Minuter<NumberInput value={minutes} onChange={setMinutes} /></label>
        <label>Datum<input type="date" value={day} max={date} onChange={(e) => setDay(e.target.value)} /></label>
      </div>
      <label>Tid (ungefär när du tränade)<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
      <label>Anteckning (valfri)<input value={note} onChange={(e) => setNote(e.target.value)} placeholder="t.ex. Ben och rumpa 🍑" /></label>
      <label className="check"><input type="checkbox" checked={counts} onChange={(e) => setCounts(e.target.checked)} /> Räknas till veckomålet{Number(minutes) > 0 && passPoints({ data: { type, minutes } }) < 1 ? ' (som ½ pass)' : ''}</label>
      <label>Förbrända kcal<NumberInput value={own} onChange={setOwn} placeholder={`${auto} (uträknat)`} /></label>
      <p className="muted small">{own ? `${kcal} kcal, bonus (räknas inte in i kalorierna) 🔥` : `Vi räknar ca ${auto} kcal. Har du en klocka som säger annat? Skriv in den siffran ovan.`}</p>
      <SweatyPhoto onChange={(p, busy) => { setPhoto(p); setUploading(busy); }} />
      <button className="btn big" disabled={uploading} onClick={() => {
        actions.add('workout', { type, minutes: Number(minutes) || 0, note, countsAsGoal: counts, kcal, time, ...(photo ? { photo } : {}) }, day);
        const fin = counts && goalLeft > 0 && goalLeft <= passPoints({ data: { type, minutes } });
        celebrate(fin ? 'VECKOMÅL KLART! Fan vad bra du är! 🏆' : WORKOUT_LOGGED[Math.floor(Math.random() * WORKOUT_LOGGED.length)], fin ? { fireworks: true } : undefined);
        onClose();
      }}>Spara 💪</button>
    </Modal>
  );
}

export function TypeIcon({ t }) {
  return t.img ? <img src={import.meta.env.BASE_URL + t.img} alt="" className="type-img" /> : <span>{t.emoji}</span>;
}

function EditKcal({ entry, onClose }) {
  const [v, setV] = useState(String(entry.data.kcal || ''));
  return (
    <Modal title="Ändra kcal 🔥" onClose={onClose}>
      <p className="muted small">{entry.data.note || typeInfo(entry.data.type).label} · {entry.data.minutes} min</p>
      <label>Förbrända kcal<NumberInput value={v} onChange={setV} /></label>
      <button className="btn big" onClick={() => { const n = Math.round(Number(String(v).replace(',', '.'))); if (n >= 0) actions.update(entry.id, { kcal: n }); celebrate('Fixat! 🔥'); onClose(); }}>Spara</button>
    </Modal>
  );
}
