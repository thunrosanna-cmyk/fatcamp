import { useState } from 'react';
import { actions } from '../lib/store';
import { TAICHI_WEEK } from '../data/taichi';
import { WeekDays } from './WeekHome';
import { RunProgram } from './Programs';
import { celebrate } from './ui';

// Kort på Träning: tai chi-veckan, som också kan bli veckan på ens egen startsida
export default function TaiChi({ profile, entries, weight, goalLeft }) {
  const [open, setOpen] = useState(null);
  const on = profile.homePlan === 'taichi';
  return (
    <div className="card">
      <div className="week-home">
        <h3>☯️ Tai chi för ryggen</h3>
        <span className="muted small">15 lugna minuter om dagen, mån–fre. Snällt mot ryggen och lätt att börja med. Tryck på dagen så guidar appen dig.</span>
        <WeekDays entries={entries} plan={TAICHI_WEEK} onOpen={setOpen} />
      </div>
      <button className={'btn' + (on ? ' ghost' : '')} onClick={() => {
        actions.setProfile(on ? { homePlan: null } : { homePlan: 'taichi', trainDays: [...new Set([...(profile.trainDays || []), 0, 1, 2, 3, 4])].sort() });
        if (!on) celebrate('Tai chi mån–fre är din vecka nu! ☯️');
      }}>{on ? 'Byt tillbaka till hemmapassen' : 'Gör det till min vecka'}</button>
      <p className="muted small">{on ? 'Dagens tai chi ligger på din startsida.' : 'Då ligger dagens tai chi på din startsida i stället för hemmapassen, och mån–fre blir dina träningsdagar.'}</p>
      {open && <RunProgram program={open} entries={entries} weight={weight} goalLeft={goalLeft} onClose={() => setOpen(null)} />}
    </div>
  );
}
