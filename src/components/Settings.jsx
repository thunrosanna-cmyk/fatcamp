import { useEffect, useState } from 'react';
import { actions, auth, supabase } from '../lib/store';
import { enablePush, disablePush, pushStatus, isStandalone } from '../lib/push';
import { SUPABASE_URL, SUPABASE_ANON_KEY, hasBackend } from '../config';
import ProfileForm from './ProfileForm';
import FamilyOnboard from './FamilyOnboard';
import { Modal, celebrate } from './ui';

export default function Settings({ profile, onClose }) {
  const [push, setPush] = useState('…');
  const [msg, setMsg] = useState('');
  const [token, setToken] = useState(null);
  const [showShortcut, setShowShortcut] = useState(false);

  useEffect(() => { pushStatus().then(setPush); }, []);

  const togglePush = async () => {
    setMsg('');
    try {
      if (push === 'on') { await disablePush(); setPush('off'); }
      else { await enablePush(); setPush('on'); celebrate('Påminnelser på! 🔔'); }
    } catch (e) { setMsg(e.message); }
  };

  const openShortcut = async () => {
    setShowShortcut(true);
    try { setToken(await actions.stepsToken()); } catch (e) { setMsg(e.message); }
  };

  const testPush = async () => {
    setMsg('');
    const { data, error } = await supabase.functions.invoke('food-photo', { body: { action: 'test-push' } });
    if (error) {
      let m = 'Push-funktionen är inte uppsatt i Supabase än (food-photo).';
      try { const b = await error.context?.json?.(); if (b?.error) m = b.error; } catch { /* ignore */ }
      setMsg(m + ' 🙈');
    } else if (data?.error) setMsg(data.error);
    else celebrate('Testnotis skickad! Kolla mobilen 📲');
  };

  return (
    <Modal title="Inställningar ⚙️" onClose={onClose}>
      <section className="set-sec">
        <h3>🔔 Påminnelser</h3>
        <p className="muted">Vi peppar dig vid lunch och på kvällen om du inte loggat mat, och mitt i veckan om passen släpar. Plus när kompisen skickar pepp!</p>
        {!isStandalone() && <p className="hint">Tips: tryck på Dela-knappen i Safari → <b>Lägg till på hemskärmen</b>, och öppna appen därifrån för att kunna slå på notiser.</p>}
        <button className="btn" onClick={togglePush} disabled={push === 'unsupported' && isStandalone()}>
          {push === 'on' ? 'Stäng av påminnelser' : 'Slå på påminnelser'}
        </button>
        {push === 'on' && hasBackend && <button className="btn ghost" onClick={testPush}>📲 Skicka en testnotis</button>}
        {push === 'denied' && <p className="err">Notiser är blockerade. Ändra under iPhone-inställningar → Notiser → Fatcamp.</p>}
        {msg && <p className="err">{msg}</p>}
      </section>

      {hasBackend && (
        <section className="set-sec">
          <h3>⭕ Steg och ringar från iPhone</h3>
          {!showShortcut ? <button className="btn ghost" onClick={openShortcut}>Visa hur</button> : (
            <div className="shortcut">
              <p>Gör en automation i appen <b>Genvägar</b> som skickar dagens hälsodata varje kväll. <b>Ingen Apple Watch behövs</b>: iPhonen räknar steg, aktiv energi, distans och våningar själv. Har du klocka kan du även skicka träningsminuter och sömn.</p>
              <ol>
                <li>Genvägar → <b>Automation</b> → <b>＋</b> → <b>Tid på dagen</b>, välj 21:30, dagligen, <b>Kör omedelbart</b>.</li>
                <li>Lägg till åtgärden <b>Hitta hälsoexempel</b>: Typ = Steg, Startdatum = idag, Gruppera efter = Dag. Sedan <b>Beräkna statistik</b> → Summa. Gör samma sak för <b>Aktiv energi</b>, <b>Gång- och löpdistans</b> och <b>Våningar</b> (och <b>Träningsminuter</b> om du har klocka). Allt utom steg är valfritt.</li>
                <li>Lägg till <b>Hämta innehåll i URL</b> med adressen nedan, Metod = POST, Rubriker: <code>apikey</code> och <code>Content-Type: application/json</code>, Brödtext JSON: <code>token</code> = din nyckel, <code>steps</code> = steg, och om du vill <code>move</code> = aktiv energi, <code>distance</code> = km, <code>flights</code> = våningar, <code>exercise</code> = träningsminuter, <code>sleep</code> = sömntimmar (välj Nummer som typ).</li>
              </ol>
              <Copy label="URL" value={`${SUPABASE_URL}/rest/v1/rpc/log_health`} />
              <Copy label="apikey" value={SUPABASE_ANON_KEY} />
              <Copy label="Din hemliga nyckel (token)" value={token || 'hämtar…'} />
              <p className="muted small">Dela inte din token, den gör att man kan skriva in steg åt dig.</p>
            </div>
          )}
        </section>
      )}

      <section className="set-sec">
        <h3>🎯 Mina mål</h3>
        {profile.circle === 'familj' && !profile.goalWeight
          ? <FamilyOnboard intro={false} name={profile.name} goal={profile.workoutGoal} saveLabel="Spara mål" onSave={(name, workoutGoal) => { actions.setProfile({ name, workoutGoal }); celebrate('Sparat! ✨'); }} />
          : <ProfileForm profile={profile} saveLabel="Spara mål" onSave={(p) => { actions.setProfile(p); celebrate('Sparat! ✨'); }} />}
      </section>

      {hasBackend && (
        <section className="set-sec">
          <button className="btn ghost" onClick={() => { auth.signOut(); onClose(); }}>Logga ut</button>
        </section>
      )}
    </Modal>
  );
}

function Copy({ label, value }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="copy">
      <span className="muted small">{label}</span>
      <button className="copy-btn" onClick={() => { navigator.clipboard?.writeText(value); setOk(true); setTimeout(() => setOk(false), 1500); }}>
        <code>{value}</code><span>{ok ? '✅' : '📋'}</span>
      </button>
    </div>
  );
}
