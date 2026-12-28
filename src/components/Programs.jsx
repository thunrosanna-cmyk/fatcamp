import { useEffect, useRef, useState } from 'react';
import { actions, uid } from '../lib/store';
import { BUILTIN_PROGRAMS, HOME_PROGRAMS, EXTRA_HOME_PROGRAMS, weekHomePlan } from '../data/programs';
import { burnKcal, todayStr, weekStart, isoWeek } from '../lib/calc';
import { WORKOUT_LOGGED } from '../lib/pepp';
import { Modal, celebrate, NumberInput } from './ui';
import SweatyPhoto from './SweatyPhoto';
import MoveAnim from './MoveAnim';
import ExTimer, { parseTimed } from './ExTimer';
import { moveFor } from '../data/moves';

const TICK_PEPP = ['Snyggt! ✅', 'En till avbockad! 🔥', 'Stark! 💪', 'Kör kör kör! 🚀', 'Maskin! 💥'];
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const progressKey = (id) => 'fatcamp:prog:' + id;

const loadProgress = (id) => {
  try {
    const p = JSON.parse(localStorage.getItem(progressKey(id)) || 'null');
    return p && p.date === todayStr() ? p : { date: todayStr(), done: [], weights: {} };
  } catch { return { date: todayStr(), done: [], weights: {} }; }
};
const saveProgress = (id, p) => { try { localStorage.setItem(progressKey(id), JSON.stringify(p)); } catch { /* ignore */ } };

export function usePrograms(profile) {
  const custom = profile.programs || [];
  return [...BUILTIN_PROGRAMS.filter((b) => !(profile.hiddenPrograms || []).includes(b.id)), ...custom];
}

export default function Programs({ profile, entries, weight, goalLeft, gifts = [], made = [], members = {}, me, nameOf = () => '' }) {
  const programs = usePrograms(profile);
  const [open, setOpen] = useState(null);
  const [editing, setEditing] = useState(null);
  const [kind, setKind] = useState(() => { try { return localStorage.getItem('fatcamp:progkind') || 'alla'; } catch { return 'alla'; } });
  const pickKind = (k) => { setKind(k); try { localStorage.setItem('fatcamp:progkind', k); } catch { /* ignore */ } };
  const lastDone = (p) => [...entries].reverse().find((e) => e.kind === 'workout' && e.data.programId === p.id)?.date;

  const ProgList = ({ list }) => (
        <div className="prog-list">
          {list.map((p) => {
            const prog = loadProgress(p.id);
            const ld = lastDone(p);
            return (
              <button key={p.id} className="prog" onClick={() => setOpen(p)}>
                <span className="prog-emoji">{p.emoji || '💪'}</span>
                <span className="grow">
                  <b>{p.name}</b>{p.from && <span className="tag">från {p.from}</span>}<br />
                  <span className="muted small">
                    {p.exercises.length} övningar · {p.minutes} min
                    {prog.done.length > 0 && ` · ${prog.done.length}/${p.exercises.length} idag`}
                    {ld && ` · senast ${new Date(ld + 'T12:00:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })}`}
                  </span>
                </span>
                <span className="muted">›</span>
              </button>
            );
          })}
        </div>
  );

  return (
    <div className="card">
      <div className="between">
        <h3>🏋️‍♀️ Mina gympass</h3>
        <button className="btn ghost small-btn" onClick={() => setEditing({})}>＋ Nytt</button>
      </div>
      <div className="prog-kinds">
        {[['alla', 'Alla'], ['mix', '🔥 Mix styrka + kondition'], ['styrka', '💪 Bara styrka']].map(([k, l]) => (
          <button key={k} className={'chip ' + (kind === k ? 'on' : '')} onClick={() => pickKind(k)}>{l}</button>
        ))}
      </div>
      <ProgList list={[...gifts, ...programs].filter((p) => kind === 'alla' || !p.kind || p.kind === kind)} />
      {made.length > 0 && (
        <div className="made-list">
          <div className="muted small">Program du gjort åt andra:</div>
          {made.map((e) => (
            <button key={e.id} className="made" onClick={() => setEditing({ ...e.data.program, forId: e.data.for, entryId: e.id })}>
              {e.data.program.emoji} {e.data.program.name} <span className="muted small">→ {nameOf(e.data.for)}</span> ✏️
            </button>
          ))}
        </div>
      )}
      <div className="between home-head">
        <h3><img src={`${import.meta.env.BASE_URL}img/hemma.png`} alt="" className="h3-icon" /> Hemmaträning</h3>
        <span className="muted small">Bara styrka</span>
      </div>
      <WeekHome entries={entries} onOpen={setOpen} />
      <h3 className="home-extra">Alla hemmapass</h3>
      <ProgList list={HOME_PROGRAMS} />
      <h3 className="home-extra">⭐ Dina extrapass</h3>
      <ProgList list={EXTRA_HOME_PROGRAMS} />
      {open && (
        <RunProgram
          program={open} entries={entries} weight={weight} goalLeft={goalLeft}
          onClose={() => setOpen(null)}
          onEdit={open.custom && !open.from ? () => { setEditing(open); setOpen(null); } : null}
        />
      )}
      {editing && <EditProgram program={editing} profile={profile} members={members} me={me} onClose={() => setEditing(null)} />}
    </div>
  );
}

const WD = ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön'];
function WeekHome({ entries, onOpen }) {
  const today = todayStr();
  const ws = weekStart(today);
  const plan = weekHomePlan(isoWeek(today));
  const days = plan.map((p, i) => {
    const d = new Date(ws + 'T12:00:00'); d.setDate(d.getDate() + i);
    const ds = todayStr(d);
    const done = p && entries.some((e) => e.kind === 'workout' && e.date === ds && e.data.programId === p.id);
    return { p, i, ds, done, isToday: ds === today, past: ds < today };
  });
  return (
    <div className="week-home">
      <b>📆 Veckans hemmapass</b>
      <span className="muted small">Under- och överkropp varvas varannan dag, så inget körs slut. Tryck på dagen och kör! Missat en dag? Ta den du vill, bara du inte kör samma två dagar i rad 😉</span>
      <div className="wh-days">
        {days.map(({ p, i, done, isToday, past }) => p ? (
          <button key={i} className={'wh-day ' + (isToday ? 'today ' : '') + (done ? 'done ' : '') + (past && !done ? 'past' : '')} onClick={() => onOpen(p)}>
            <span className="wh-wd">{WD[i]}{isToday ? ' · idag' : ''}</span>
            <span className="wh-emoji">{done ? '✅' : p.emoji}</span>
            <span className="grow"><b>{p.name.split(' · ')[0]}</b><br /><span className="muted small">{p.minutes} min</span></span>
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
    </div>
  );
}

function RunProgram({ program, entries, weight, goalLeft, onClose, onEdit }) {
  const [prog, setProg] = useState(() => loadProgress(program.id));
  const [zoom, setZoom] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [day, setDay] = useState(todayStr());
  const [time, setTime] = useState(() => new Date().toTimeString().slice(0, 5));
  useEffect(() => saveProgress(program.id, prog), [program.id, prog]);


  const lastWeights = {};
  // Senaste vikten per övning (från alla pass, senaste vinner) fylls i automatiskt
  entries.filter((e) => e.kind === 'workout' && e.data.weights).sort((a, b) => (a.date + (a.createdAt || '')).localeCompare(b.date + (b.createdAt || '')))
    .forEach((e) => Object.assign(lastWeights, e.data.weights));
  const wOf = (i) => prog.weights[i] ?? lastWeights[program.exercises[i].name] ?? '';

  const refs = useRef([]);
  const current = program.exercises.findIndex((_, i) => !prog.done.includes(i));
  const toggle = (i) => {
    const done = prog.done.includes(i) ? prog.done.filter((x) => x !== i) : [...prog.done, i];
    setProg({ ...prog, done });
    const next = program.exercises.findIndex((_, j) => !done.includes(j));
    if (done.length > prog.done.length && next >= 0) setTimeout(() => refs.current[next]?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    if (done.length > prog.done.length) {
      if (done.length === program.exercises.length) celebrate('Alla övningar klara! Logga passet! 🏆');
      else celebrate(rnd(TICK_PEPP));
    }
  };
  const setW = (i, v) => setProg({ ...prog, weights: { ...prog.weights, [i]: v } });

  const finish = () => {
    const weights = {};
    program.exercises.forEach((ex, i) => { if (wOf(i)) weights[ex.name] = wOf(i); });
    const minutes = program.minutes || 45;
    actions.add('workout', {
      type: program.home ? 'hemma' : 'gym', minutes, note: program.name, countsAsGoal: true, programId: program.id,
      done: prog.done.length, total: program.exercises.length, weights,
      kcal: burnKcal(program.home ? 'hemma' : 'gym', minutes, weight || 70),
      ...(photo ? { photo } : {}), time,
    }, day);
    saveProgress(program.id, { date: todayStr(), done: [], weights: {} });
    const pts = minutes > 0 && minutes < 25 ? 0.5 : 1;
    if (goalLeft > 0 && goalLeft <= pts) celebrate('VECKOMÅL KLART! Fan vad bra du är! 🏆', { fireworks: true });
    else if (pts < 1 && goalLeft > pts) celebrate(`Halvt pass i banken! ${goalLeft - pts === 0.5 ? 'Ett 15-minuters till så är målet klart! 🔥' : 'Kör! 💪'}`);
    else celebrate(rnd(WORKOUT_LOGGED));
    onClose();
  };

  return (
    <Modal title={`${program.emoji || '💪'} ${program.name}`} onClose={onClose}>
      {program.sub && <p className="muted small">{program.sub}</p>}
      <div className="ex-sticky">
        <div className="between"><b>{prog.done.length === program.exercises.length ? 'Alla klara! 🏆' : `Övning ${Math.min(current + 1, program.exercises.length)} av ${program.exercises.length}`}</b><span className="ex-count">{prog.done.length}/{program.exercises.length} ✓</span></div>
        <div className="ex-progress"><div style={{ width: (prog.done.length / program.exercises.length) * 100 + '%' }} /></div>
      </div>
      {program.exercises.map((ex, i) => {
        const done = prog.done.includes(i);
        const isCur = i === current;
        if (done) return (
          <button key={i} className="ex-done-row" onClick={() => toggle(i)} aria-label={'Ångra ' + ex.name}>
            <span className="ex-check sm">✓</span><span className="grow">{ex.name}</span><span className="muted small">ångra</span>
          </button>
        );
        return (
          <div key={i} ref={(el) => (refs.current[i] = el)} className={'ex ' + (isCur ? 'current' : '')}>
            <button className="ex-check" onClick={() => toggle(i)} aria-label={'Bocka av ' + ex.name}>{i + 1}</button>
            <div className="grow">
              <b>{ex.name}</b>
              <div className="ex-sets">{[ex.sets, ex.gear].filter(Boolean).join(' · ')}</div>
              {ex.tip && <div className="small">{ex.tip}</div>}
              {ex.weight && <div className="ex-weight">{ex.weight}</div>}
              {ex.img && <img className="ex-img" src={ex.img} alt={ex.name} loading="lazy" onClick={() => setZoom(ex.img)} />}
              {!ex.img && moveFor(ex.name) && <MoveAnim move={moveFor(ex.name)} />}
              {isCur && parseTimed(ex.sets) && <ExTimer key={i} timed={parseTimed(ex.sets)} onAllDone={() => toggle(i)} />}
              {ex.weight !== '' && (!program.home || (ex.weight && ex.weight !== 'Kroppsvikt')) && (
                <label className="ex-kg">
                  <span>Min vikt idag{lastWeights[ex.name] ? ` (förra: ${lastWeights[ex.name]})` : ''}</span>
                  <input value={wOf(i)} placeholder={program.home ? 't.ex. 6 kg' : 't.ex. 17,5 kg'} onChange={(e) => setW(i, e.target.value)} />
                </label>
              )}
              <button className="btn ex-next" onClick={() => toggle(i)}>✓ Klar{i < program.exercises.length - 1 ? '! Nästa →' : '! Sista! 🏆'}</button>
            </div>
          </div>
        );
      })}
      {program.notes?.length > 0 && (
        <div className="ex-notes">
          <b>Tips</b>
          {program.notes.map((n) => <p key={n}>{n}</p>)}
        </div>
      )}
      <SweatyPhoto onChange={(p, busy) => { setPhoto(p); setUploading(busy); }} />
      <div className="row2">
        <label>Datum<input type="date" value={day} max={todayStr()} onChange={(e) => setDay(e.target.value || todayStr())} /></label>
        <label>Tid<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
      </div>
      <button className="btn big" onClick={finish} disabled={!prog.done.length || uploading}>
        {prog.done.length === program.exercises.length ? 'Passet klart! Logga det 🏆' : `Logga passet (${prog.done.length}/${program.exercises.length}) 💪`}
      </button>
      {onEdit && <button className="btn ghost" onClick={onEdit}>Ändra programmet</button>}
      {zoom && <div className="zoom" onClick={() => setZoom(null)}><img src={zoom} alt="" /></div>}
    </Modal>
  );
}

const emptyEx = () => ({ name: '', sets: '3 × 10', gear: '', tip: '', weight: '' });

function EditProgram({ program, profile, members = {}, me, onClose }) {
  const isNew = !program.id;
  const [forId, setForId] = useState(program.forId || me);
  const others = Object.entries(members).filter(([id, m]) => id !== me && (m?.goalWeight || m?.circle === 'familj'));
  const [p, setP] = useState(() => ({
    id: program.id || 'p-' + uid().slice(0, 8), custom: true, emoji: program.emoji || '🔥',
    name: program.name || '', minutes: program.minutes || 45, sub: program.sub || '',
    exercises: program.exercises?.length ? program.exercises.map((e) => ({ ...e })) : [emptyEx()],
    notes: program.notes || [],
  }));
  const setEx = (i, k, v) => setP({ ...p, exercises: p.exercises.map((e, j) => (j === i ? { ...e, [k]: v } : e)) });
  const valid = p.name.trim() && p.exercises.some((e) => e.name.trim());

  const save = async () => {
    const clean = { ...p, minutes: Number(p.minutes) || 45, exercises: p.exercises.filter((e) => e.name.trim()) };
    delete clean.forId; delete clean.entryId; delete clean.from;
    // Byter mottagare eller sparar om: ta bort gamla kopian först
    if (program.entryId) await actions.remove(program.entryId);
    if (!program.entryId) actions.setProfile({ programs: (profile.programs || []).filter((x) => x.id !== clean.id) });
    if (forId && forId !== me) {
      actions.add('program', { for: forId, program: clean });
      celebrate(`Program skickat till ${members[forId]?.name || 'hen'}! Coach-vibbar 😎📋`);
    } else {
      actions.setProfile({ programs: [...(profile.programs || []).filter((x) => x.id !== clean.id), clean] });
      celebrate(isNew ? 'Nytt program! Du är ju coach nu! 😎' : 'Sparat! ✨');
    }
    onClose();
  };
  const remove = () => {
    if (program.entryId) actions.remove(program.entryId);
    else actions.setProfile({ programs: (profile.programs || []).filter((x) => x.id !== p.id) });
    onClose();
  };

  return (
    <Modal title={isNew ? 'Nytt gympass' : 'Ändra gympass'} onClose={onClose}>
      <div className="row-add">
        <input className="emoji-in" value={p.emoji} onChange={(e) => setP({ ...p, emoji: e.target.value })} aria-label="Emoji" />
        <input placeholder="Namn, t.ex. Rumpa och mage" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
      </div>
      {others.length > 0 && (
        <label>Vem är passet till?
          <select value={forId} onChange={(e) => setForId(e.target.value)}>
            <option value={me}>Mig själv</option>
            {others.map(([id, m]) => <option key={id} value={id}>{m.name || 'Okänd'}</option>)}
          </select>
        </label>
      )}
      <label>Ungefär hur många minuter?<NumberInput value={p.minutes} onChange={(v) => setP({ ...p, minutes: v })} /></label>
      {p.exercises.map((ex, i) => (
        <div key={i} className="ex-edit">
          <div className="between"><b>Övning {i + 1}</b>
            {p.exercises.length > 1 && <button className="icon-btn small" onClick={() => setP({ ...p, exercises: p.exercises.filter((_, j) => j !== i) })} aria-label="Ta bort övning">✕</button>}
          </div>
          <input placeholder="Övning, t.ex. Höftlyft" value={ex.name} onChange={(e) => setEx(i, 'name', e.target.value)} />
          <div className="row2">
            <input placeholder="Set × reps" value={ex.sets} onChange={(e) => setEx(i, 'sets', e.target.value)} />
            <input placeholder="Maskin/kabel…" value={ex.gear} onChange={(e) => setEx(i, 'gear', e.target.value)} />
          </div>
          <input placeholder="Tips (valfritt)" value={ex.tip} onChange={(e) => setEx(i, 'tip', e.target.value)} />
          <input placeholder="Vikt att testa (valfritt)" value={ex.weight} onChange={(e) => setEx(i, 'weight', e.target.value)} />
        </div>
      ))}
      <button className="btn ghost" onClick={() => setP({ ...p, exercises: [...p.exercises, emptyEx()] })}>＋ Lägg till övning</button>
      <button className="btn big" disabled={!valid} onClick={save}>Spara programmet 💪</button>
      {!isNew && <button className="btn ghost" onClick={remove}>Ta bort programmet</button>}
    </Modal>
  );
}
