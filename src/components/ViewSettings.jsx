import { actions } from '../lib/store';

// Vyer man kan dölja för sig själv
export const VIEWS = [
  { id: 'together', label: '👯 Träna ihop (på Träning)' },
  { id: 'battle', label: '⚔️ Veckans svettbattle' },
  { id: 'chat', label: '💬 Snacket (chatten)' },
  { id: 'cards', label: '🔥 Kompiskorten med pepp' },
  { id: 'family', label: '👨‍👩‍👧 Mål med vänner & familj' },
];
export const isHidden = (profile, id) => (profile?.hideViews || []).includes(id);

function Toggle({ on, onChange, label }) {
  return (
    <button className={'tgl-row' + (on ? ' on' : '')} onClick={() => onChange(!on)}>
      <span className="grow">{label}</span>
      <span className="tgl"><i /></span>
    </button>
  );
}

export default function ViewSettings({ profile }) {
  const hidden = profile.hideViews || [];
  const setView = (id, show) => actions.setProfile({ hideViews: show ? hidden.filter((x) => x !== id) : [...hidden, id] });
  const sharing = !Array.isArray(profile.shareTrainWith) || profile.shareTrainWith.length > 0;
  return (
    <details className="card views">
      <summary>👀 Delning och vyer <span className="muted small">(tryck för att ändra)</span></summary>
      <h4>Det här delar jag med vännerna</h4>
      <Toggle on={sharing} label="💪 Min träning och matrad" onChange={(v) => actions.setProfile({ shareTrainWith: v ? null : [] })} />
      <Toggle on={!!profile.shareWeight} label="⚖️ Min vikt i kg" onChange={(v) => actions.setProfile({ shareWeight: v })} />
      <p className="muted small">Av = vännerna ser inte dina pass, din plan, dina selfies eller din matrad. Vill du dela med bara vissa väljer du det i Träna ihop.</p>
      <h4>Det här vill jag se själv</h4>
      {VIEWS.map((v) => <Toggle key={v.id} on={!hidden.includes(v.id)} label={v.label} onChange={(show) => setView(v.id, show)} />)}
      <p className="muted small">Du kan slå på dem igen här när du vill.</p>
    </details>
  );
}
