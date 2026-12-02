import { useState } from 'react';
import { auth } from '../lib/store';

const swedishError = (m = '') => {
  if (/Invalid login/i.test(m)) return 'Fel mejl eller lösenord. Testa igen, du fixar det! 💪';
  if (/already registered/i.test(m)) return 'Det finns redan ett konto med den mejlen. Logga in istället!';
  if (/Password should be/i.test(m)) return 'Lösenordet behöver vara minst 6 tecken.';
  if (/rate limit|security purposes/i.test(m)) return 'Lugn i stormen! Vänta en minut och försök igen. ⏳';
  return m || 'Något gick snett. Försök igen!';
};

export function NewPassword() {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <div className="auth">
      <div className="logo">🔑</div>
      <h1 className="brand">Nytt lösenord</h1>
      <form className="card" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setErr('');
        try { await auth.setNewPassword(pw); } catch (x) { setErr(swedishError(x.message)); } finally { setBusy(false); }
      }}>
        <label>Välj ett nytt lösenord<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} minLength={6} required autoComplete="new-password" /></label>
        {err && <p className="err">{err}</p>}
        <button className="btn big" disabled={busy}>Spara och kör! 🚀</button>
      </form>
    </div>
  );
}

export default function Auth() {
  const [mode, setMode] = useState('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => { try { return localStorage.getItem('fatcamp:email') || ''; } catch { return ''; } });
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');

  const forgot = async () => {
    setErr(''); setInfo('');
    if (!email.trim()) { setErr('Skriv din mejl först, så skickar vi en länk! 💌'); return; }
    try {
      await auth.resetPassword(email.trim());
      setInfo('Kolla din mejl! 💌 Tryck på länken, välj nytt lösenord och logga sedan in här.');
    } catch (x) { setErr(swedishError(x.message)); }
  };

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
      <h1 className="brand">Thun och Taubes<br />Fatcamp</h1>
      <p className="tagline">Inga ursäkter. Nu fan kör vi! 🔥</p>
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
        {info && <p className="preview">{info}</p>}
        <button className="btn big" disabled={busy}>{busy ? 'Ett ögonblick…' : mode === 'up' ? 'Kör igång! 🚀' : 'Logga in 💪'}</button>
        {mode === 'in' && <button type="button" className="link-btn" onClick={forgot}>Glömt lösenordet?</button>}
      </form>
    </div>
  );
}
