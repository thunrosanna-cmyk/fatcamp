import { useEffect, useState } from 'react';
import { useStore, mine, latestWeight, actions, initBackend, useNow, cheerListeners } from './lib/store';
import { todayStr } from './lib/calc';
import { registerSW } from './lib/push';
import { hasBackend } from './config';
import Auth, { NewPassword } from './components/Auth';
import ProfileForm from './components/ProfileForm';
import Today from './components/Today';
import Train from './components/Train';
import Routine from './components/Routine';
import Recipes from './components/Recipes';
import Friends from './components/Friends';
import Settings from './components/Settings';
import { Confetti, celebrate } from './components/ui';
import UpdateBanner from './components/UpdateBanner';
import FamilyOnboard from './components/FamilyOnboard';
import { TrioHome } from './components/TrioWeek';
import { TRIO, isTrioGuest } from './lib/trio';
import './App.css';

const TABS = [
  { id: 'today', label: 'Idag', emoji: '🏠' },
  { id: 'train', label: 'Träning', emoji: '💪' },
  { id: 'rutin', label: 'Rutin', emoji: '💓' },
  { id: 'recipes', label: 'Recept', emoji: '🍽️' },
  { id: 'friends', label: 'Resan', emoji: '🍹' },
];

const FAMILY_TABS = [
  { id: 'train', label: 'Träning', emoji: '💪' },
  { id: 'friends', label: 'Familjen', emoji: '👨‍👩‍👧' },
];

const TRIO_TABS = [
  { id: 'trio', label: 'Vår vecka', emoji: '🏠' },
  { id: 'train', label: 'Träning', emoji: '💪' },
  { id: 'friends', label: 'Resan', emoji: '🍹' },
];

// Inbjudningslänkarna ?join=familj och ?join=vitre kommer ihåg sig tills profilen är skapad
const setJoin = (v) => { try { if (v) localStorage.setItem('fatcamp:join', v); else localStorage.removeItem('fatcamp:join'); } catch { /* ignore */ } };
const getJoin = () => { try { return localStorage.getItem('fatcamp:join'); } catch { return null; } };
const joinParam = new URLSearchParams(location.search).get('join');
if (joinParam === 'familj' || joinParam === TRIO) setJoin(joinParam);

const GREETINGS = [
  'Tjaooo {n}! 😎', 'Yoooo {n}! 🔥', 'Tjena snygging! 💅', 'Läget {n}? 😏', 'Där är du ju, queen! 👑',
  'Heeey {n}! 🍑', 'Morsning {n}! ⚡', 'Vad händer {n}? 🔥', 'Yo yo yo {n}! 🎤', 'Hallå där, bombnedslag! 💣',
  'Tjabba {n}! 💪', 'Kolla vem som är här! {n}! 🤩', 'Nämen tjena {n}! ✨', 'Hej hej, framtida bikinibomb! 👙',
];

export default function App() {
  const s = useStore();
  const now = useNow();
  const [tab, setTab] = useState(() => new URLSearchParams(location.search).get('tab') || 'today');
  const [settings, setSettings] = useState(false);
  const [greet] = useState(() => GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);

  useEffect(() => { initBackend(); registerSW(); }, []);
  useEffect(() => {
    const fn = (c) => celebrate(`${actions.getState().profiles[c.from_user]?.name || 'Kompisen'}: ${c.emoji} ${c.message}`);
    cheerListeners.add(fn);
    return () => cheerListeners.delete(fn);
  }, []);

  // Har redan en profil och öppnar länken till "Vi tre": lägg bara till gruppen
  const known = !!(s.ready && s.me && (s.profiles[s.me]?.goalWeight || s.profiles[s.me]?.circle));
  useEffect(() => {
    if (!known || getJoin() !== TRIO) return;
    setJoin(null);
    if (actions.getState().profiles[s.me]?.group !== TRIO) actions.setProfile({ group: TRIO });
  }, [known, s.me]);

  if (!s.ready) return <div className="splash"><div className="logo bounce">🔥</div></div>;
  if (s.recovery) return <NewPassword />;
  if (hasBackend && !s.me) return <Auth />;

  const profile = s.profiles[s.me];
  const family = profile?.circle === 'familj' && !profile?.goalWeight;
  if (!profile?.goalWeight && !family && getJoin()) {
    const trio = getJoin() === TRIO;
    return (
      <div className="onboard">
        <FamilyOnboard trio={trio} profile={{ name: profile?.name || '' }} onSave={(data) => {
          const name = data.name;
          actions.setProfile({ ...data, circle: 'familj', ...(trio ? { group: TRIO } : {}), startDate: todayStr() });
          setJoin(null);
          celebrate(`Välkommen ${name}! Nu kör vi! 💪`);
        }} />
        <Confetti />
      </div>
    );
  }
  if (!profile?.goalWeight && !family) {
    return (
      <div className="onboard">
        <ProfileForm
          profile={{ name: profile?.name || '' }}
          saveLabel="Nu kör vi! 🚀"
          intro={<div className="center-text"><div className="logo">🔥</div><h1 className="brand">Välkommen!</h1><p>Berätta lite om dig så räknar vi ut din plan till målet. Inga pekpinnar, bara pepp! 💖</p>
            <button type="button" className="btn ghost small" onClick={() => { setJoin('familj'); setTab('train'); location.reload(); }}>👨‍👩‍👧 Inbjuden av familjen? Bara träning här</button>
            <button type="button" className="btn ghost small" onClick={() => { setJoin(TRIO); location.reload(); }}>💪 Rosannas mamma eller Sara? Tryck här</button></div>}
          onSave={(p) => {
            actions.setProfile({ ...p, startDate: todayStr() });
            actions.add('weight', { kg: p.startWeight });
            celebrate('Nu kör vi! Maj, se upp! 🔥');
          }}
        />
        <Confetti />
      </div>
    );
  }

  const entries = mine(s);
  const weight = latestWeight(entries, profile);
  const nameOf = (id) => s.profiles[id]?.name || 'Kompisen';
  const gifts = s.entries.filter((e) => e.kind === 'program' && e.data.for === s.me).map((e) => ({ ...e.data.program, from: nameOf(e.userId) }));
  const made = s.entries.filter((e) => e.kind === 'program' && e.userId === s.me);
  const tabs = family ? (isTrioGuest(profile) ? TRIO_TABS : FAMILY_TABS) : TABS;
  const curTab = tabs.some((t) => t.id === tab) || (tab === 'weight' && !family) ? tab : tabs[0].id;

  return (
    <div className="app">
      <header className="top">
        <div>
          <div className="muted small">{now.toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1 className="hello">{greet.replace('{n}', (profile.name || '').split(' ')[0])}</h1>
        </div>
        <button className="icon-btn" onClick={() => setSettings(true)} aria-label="Inställningar">⚙️</button>
      </header>

      {s.error && <div className="toast" onClick={actions.clearError}>{s.error}</div>}
      <UpdateBanner />

      <main>
        {curTab === 'today' && <Today entries={entries} profile={profile} now={now} goTo={setTab} s={s} weight={weight} />}
        {curTab === 'trio' && <TrioHome s={s} now={now} entries={entries} profile={profile} weight={weight} />}
        {curTab === 'train' && <Train entries={entries} profile={profile} weight={weight} now={now} cheers={s.cheers} nameOf={nameOf} gifts={gifts} made={made} members={s.profiles} me={s.me} s={s} />}
        {(curTab === 'rutin' || curTab === 'weight') && <Routine entries={entries} profile={profile} now={now} />}
        {curTab === 'recipes' && <Recipes s={s} now={now} />}
        {curTab === 'friends' && <Friends s={s} now={now} family={family} />}
      </main>

      <nav className="tabs">
        {tabs.map((t) => (
          <button key={t.id} className={curTab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            <span className="tab-emoji">{t.emoji}</span>{t.label}
          </button>
        ))}
      </nav>

      {settings && <Settings profile={profile} onClose={() => setSettings(false)} />}
      <Confetti />
    </div>
  );
}
