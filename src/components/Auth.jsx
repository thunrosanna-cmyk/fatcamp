import { useState } from 'react';
import { auth } from '../lib/store';

const swedishError = (m = '') => {
  if (/Invalid login/i.test(m)) return 'Fel mejl eller lösenord. Testa igen, du fixar det! 💪';
  if (/already registered/i.test(m)) return 'Det finns redan ett konto med den mejlen. Logga in istället!';
  if (/Password should be/i.test(m)) return 'Lösenordet behöver vara minst 6 tecken.';
  return m || 'Något gick snett. Försök igen!';
};

export default function Auth() {
  const [mode, setMode] = useState('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      if (mode === 'up') await auth.signUp(email.trim(), pw, name.trim());
      else await auth.signIn(email.trim(), pw);
    } catch (x) {
      setErr(swedishError(x.message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="logo">🔥</div>
      <h1 className="brand">Fatcamp</h1>
      <p className="tagline">Vi två mot maj 2027. Ingen skuld, bara pepp! 💖</p>
      <form className="card" onSubmit={submit}>
        <div className="seg">
          <button type="button" className={mode === 'in' ? 'on' : ''} onClick={() => setMode('in')}>Logga in</button>
          <button type="button" className={mode === 'up' ? 'on' : ''} onClick={() => setMode('up')}>Skapa konto</button>
        </div>
        {mode === 'up' && (
          <label>Ditt namn<input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="given-name" /></label>
        )}
        <label>Mejl<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
        <label>Lösenord<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={6} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} /></label>
        {err && <p className="err">{err}</p>}
        <button className="btn big" disabled={busy}>{busy ? 'Ett ögonblick…' : mode === 'up' ? 'Kör igång! 🚀' : 'Logga in 💪'}</button>
      </form>
    </div>
  );
}
