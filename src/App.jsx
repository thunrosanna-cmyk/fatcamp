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
import './App.css';

const TABS = [
  { id: 'today', label: 'Idag', emoji: '🏠' },
  { id: 'train', label: 'Träning', emoji: '💪' },
  { id: 'rutin', label: 'Rutin', emoji: '💓' },
  { id: 'recipes', label: 'Recept', emoji: '🍽️' },
  { id: 'friends', label: 'Resan', emoji: '🍹' },
];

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

  if (!s.ready) return <div className="splash"><div className="logo bounce">🔥</div></div>;
  if (s.recovery) return <NewPassword />;
  if (hasBackend && !s.me) return <Auth />;

  const profile = s.profiles[s.me];
  if (!profile?.goalWeight) {
    return (
      <div className="onboard">
        <ProfileForm
          profile={{ name: profile?.name || '' }}
          saveLabel="Nu kör vi! 🚀"
          intro={<div className="center-text"><div className="logo">🔥</div><h1 className="brand">Välkommen!</h1><p>Berätta lite om dig så räknar vi ut din plan till målet. Inga pekpinnar, bara pepp! 💖</p></div>}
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
        {tab === 'today' && <Today entries={entries} profile={profile} now={now} goTo={setTab} s={s} />}
        {tab === 'train' && <Train entries={entries} profile={profile} weight={weight} now={now} cheers={s.cheers} nameOf={(id) => s.profiles[id]?.name || 'Kompisen'} />}
        {(tab === 'rutin' || tab === 'weight') && <Routine entries={entries} profile={profile} now={now} />}
        {tab === 'recipes' && <Recipes s={s} now={now} />}
        {tab === 'friends' && <Friends s={s} now={now} />}
      </main>

      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            <span className="tab-emoji">{t.emoji}</span>{t.label}
          </button>
        ))}
      </nav>

      {settings && <Settings profile={profile} onClose={() => setSettings(false)} />}
      <Confetti />
    </div>
  );
}
