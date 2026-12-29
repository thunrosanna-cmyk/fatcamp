import { useState } from 'react';
import { actions } from '../lib/store';
import { WEEKS, weekOf } from '../data/weeks';
import { WeekDays } from './WeekHome';
import { RunProgram } from './Programs';
import { celebrate } from './ui';

// Kort på Träning: färdiga skonsamma veckor. Den valda ligger öppen, resten är hopfällda.
export default function ReadyWeeks({ profile, entries, weight, goalLeft }) {
  const [open, setOpen] = useState(null);
  const active = weekOf(profile);
  const list = Object.values(WEEKS).sort((a, b) => (b === active) - (a === active));
  return (
    <div className="card">
      {!active && <><h3>🌿 Skonsamma veckor</h3><p className="muted small">Färdiga 15-minuterspass som är snälla mot ryggen.</p></>}
      {list.map((w) => {
        const on = w === active;
        const body = (
          <>
            <div className="week-home">
              <span className="muted small">{w.text}</span>
              <WeekDays entries={entries} plan={w.week} onOpen={setOpen} />
            </div>
            {!on && <p className="muted small">Då ligger dagens pass på din startsida, och {w.when} blir dina träningsdagar.</p>}
            <button className={'btn' + (on ? ' ghost' : '')} onClick={() => {
              actions.setProfile(on ? { homePlan: 'hemma' } : { homePlan: w.id, trainDays: w.days });
              if (!on) celebrate(`${w.title} är din vecka nu! ${w.emoji}`);
            }}>{on ? 'Byt till vanliga hemmapass' : 'Gör det till min vecka'}</button>
          </>
        );
        return on ? <div key={w.id}><h3>{w.emoji} {w.title}</h3>{body}</div>
          : <details key={w.id} className="ready-week"><summary>{w.emoji} {w.title} <span className="muted small">{w.when}</span></summary>{body}</details>;
      })}
      {open && <RunProgram program={open} entries={entries} weight={weight} goalLeft={goalLeft} onClose={() => setOpen(null)} />}
    </div>
  );
}
