import { useState } from 'react';
import { actions } from '../lib/store';
import { findGroup, groupIdFrom, groupUrl, groupsOf, isIn, membersOf, canSee } from '../lib/groups';
import { Modal, celebrate } from './ui';

export function ShareLink({ g }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = groupUrl(g.id);
    try { if (navigator.share) { await navigator.share({ title: 'Fatcamp', text: `Häng med i träningsgruppen ${g.data.name}! 💪`, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* ignore */ }
  };
  return <button className="btn" onClick={share}>{copied ? '✅ Länken kopierad!' : '💌 Skicka inbjudningslänk'}</button>;
}

export function CreateGroup({ onClose, onCreated }) {
  const [name, setName] = useState('');
  return (
    <Modal title="Ny träningsgrupp 👯" onClose={onClose}>
      <form className="profile-form" onSubmit={async (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        const g = await actions.add('group', { name: name.trim(), invited: [], removed: [] });
        celebrate(`${name.trim()} är igång. Bjud in gänget! 🔥`);
        onCreated(g.id);
      }}>
        <label>Vad heter gruppen?<input value={name} onChange={(e) => setName(e.target.value)} placeholder="t.ex. Mamma, Sara & jag" maxLength={40} required /></label>
        <p className="muted small">Alla i gruppen ser varandras träningsvecka mån–sön på startsidan. Aldrig vikt eller mat.</p>
        <button className="btn big" disabled={!name.trim()}>Skapa gruppen 💪</button>
      </form>
    </Modal>
  );
}

// Bjud in, ta bort, byt namn, lämna
export function ManageGroup({ s, g, onClose }) {
  const me = s.me;
  const owner = g.userId === me;
  const [name, setName] = useState(g.data.name);
  const [sure, setSure] = useState(false);
  const members = membersOf(s, g);
  const invited = g.data.invited || [];
  const removed = g.data.removed || [];
  const others = Object.keys(s.profiles).filter((id) => !members.includes(id) && (s.profiles[id].goalWeight || s.profiles[id].circle) && canSee(s, me, id));
  const nameOf = (id) => s.profiles[id]?.name || 'Någon';
  const end = () => {
    if (!sure) { setSure(true); return; }
    if (owner) actions.remove(g.id);
    else actions.setProfile({ groups: (s.profiles[me].groups || []).filter((x) => x !== g.id) });
    onClose();
  };
  return (
    <Modal title={g.data.name} onClose={onClose}>
      <div className="grp-manage">
        <ShareLink g={g} />
        <p className="muted small">Länken funkar för alla som får den, så skicka den bara till dem du vill ha med.</p>
        {owner && others.length > 0 && <>
          <h4>Bjud in någon som redan har appen</h4>
          {others.map((id) => {
            const on = invited.includes(id);
            return (
              <div className="item" key={id}><span className="grow">{nameOf(id)}</span>
                <button className={'hf-btn ' + (on ? 'on' : '')} onClick={() => {
                  actions.update(g.id, on ? { invited: invited.filter((x) => x !== id) } : { invited: [...invited, id], removed: removed.filter((x) => x !== id) });
                  if (!on) celebrate(`${nameOf(id)} är inbjuden! 💌`);
                }}>{on ? 'Inbjuden · ångra' : '＋ Bjud in'}</button>
              </div>
            );
          })}
        </>}
        <h4>Med i gruppen</h4>
        {members.map((id) => (
          <div className="item" key={id}><span className="grow">{nameOf(id)}{id === me ? ' (du)' : ''}{id === g.userId ? ' 👑' : ''}</span>
            {owner && id !== me && <button className="icon-btn small" aria-label={'Ta bort ' + nameOf(id)} onClick={() => actions.update(g.id, { removed: [...removed, id], invited: invited.filter((x) => x !== id) })}>✕</button>}
          </div>
        ))}
        {owner && <form className="profile-form" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { actions.update(g.id, { name: name.trim() }); celebrate('Sparat! ✨'); } }}>
          <label>Gruppens namn<input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required /></label>
          {name.trim() !== g.data.name && <button className="btn ghost">Spara namnet</button>}
        </form>}
        <button className="btn ghost" onClick={end}>{sure ? 'Säker? Tryck en gång till' : owner ? 'Ta bort gruppen för alla' : 'Lämna gruppen'}</button>
      </div>
    </Modal>
  );
}

// Fråga innan man går med, både via länk och när någon bjudit in en i appen
export function JoinPrompt({ s, g, onDone }) {
  const p = s.profiles[s.me];
  const blocked = (g.data.removed || []).includes(s.me);
  const from = s.profiles[g.userId]?.name || 'Någon';
  const no = () => { actions.setProfile({ declined: [...new Set([...(p.declined || []), g.id])] }); onDone(false); };
  return (
    <Modal title={`${from} bjuder in dig 💌`} onClose={() => onDone(false)}>
      {blocked ? <p>Du är borttagen ur {g.data.name}. Be {from} bjuda in dig igen.</p> : <>
        <p>Vill du vara med i <b>{g.data.name}</b>? Alla i gruppen ser varandras träningsvecka mån–sön. Aldrig vikt eller mat.</p>
        <button className="btn big" onClick={() => {
          actions.setProfile({ groups: [...new Set([...(p.groups || []), g.id])], declined: (p.declined || []).filter((x) => x !== g.id) });
          celebrate(`Du är med i ${g.data.name}! 🔥`);
          onDone(true);
        }}>Gå med 💪</button>
        <button className="btn ghost" onClick={no}>Nej tack</button>
      </>}
    </Modal>
  );
}

// Kort på Träning och Resan
export default function GroupsCard({ s, goHome }) {
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(null);
  const [paste, setPaste] = useState('');
  const pid = groupIdFrom(paste);
  const pasted = pid && findGroup(s, pid);
  const groups = groupsOf(s, s.me);
  const g = groups.find((x) => x.id === sel);
  return (
    <div className="card grp-card">
      <h3>👯 Träningsgrupper</h3>
      <p className="muted small">Bjud in dem du vill träna med. Alla i gruppen ser varandras vecka på startsidan.</p>
      {groups.map((x) => <button key={x.id} className="quick" onClick={() => setSel(x.id)}><span className="grow">{x.data.name}</span><span className="muted">{membersOf(s, x).length} med ›</span></button>)}
      <button className="btn" onClick={() => setOpen(true)}>＋ Skapa träningsgrupp</button>
      <label className="small">Fått en grupplänk? Klistra in den här<input value={paste} placeholder="https://…" onChange={(e) => setPaste(e.target.value)} /></label>
      {paste.trim() && !pasted && <p className="err small">Hittar ingen grupp med den länken. Kopiera hela länken och testa igen.</p>}
      {pasted && isIn(s, pasted, s.me) && <p className="small">Du är redan med i {pasted.data.name}! 💪</p>}
      {pasted && !isIn(s, pasted, s.me) && <JoinPrompt s={s} g={pasted} onDone={(yes) => { setPaste(''); if (yes) { pickGroup(pasted.id); goHome(); } }} />}
      {open && <CreateGroup onClose={() => setOpen(false)} onCreated={(id) => { setOpen(false); pickGroup(id); goHome(); }} />}
      {g && <ManageGroup s={s} g={g} onClose={() => setSel(null)} />}
    </div>
  );
}

const PICK = 'fatcamp:group-view';
export const pickGroup = (id) => { try { localStorage.setItem(PICK, id); } catch { /* ignore */ } };
export const pickedGroup = () => { try { return localStorage.getItem(PICK); } catch { return null; } };
