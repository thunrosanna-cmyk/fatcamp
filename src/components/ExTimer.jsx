import { useEffect, useRef, useState } from 'react';

// Läser ut tid och antal set ur t.ex. "3 × 40 sek", "3 × 30 sek per sida", "3 × 1 min", "5 min".
export function parseTimed(sets = '') {
  const s = sets.toLowerCase();
  const m = s.match(/(\d+)(?:\s*[–-]\s*\d+)?\s*(sek|min)\b/);
  if (!m || /totalt|ca /.test(s)) return null;
  const secs = Number(m[1]) * (m[2] === 'min' ? 60 : 1);
  if (!secs || secs > 600) return null;
  const r = s.match(/^(\d+)\s*(?:ronder\s*)?×/);
  return { secs, sets: r ? Number(r[1]) : 1, sides: /per sida|per ben/.test(s) ? 2 : 1 };
}

let ctx;
function beep(freq = 880, dur = 0.15) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.frequency.value = freq; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.25, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* inget ljud */ }
  try { navigator.vibrate?.(200); } catch { /* ignore */ }
}

const fmt = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

export default function ExTimer({ timed, onAllDone }) {
  const rounds = timed.sets * timed.sides;
  const [round, setRound] = useState(0); // antal klara
  const [left, setLeft] = useState(timed.secs);
  const [running, setRunning] = useState(false);
  const end = useRef(0);
  const lastBeep = useRef(null);
  const lock = useRef(null);
  const roundRef = useRef(0);
  const doneCb = useRef(onAllDone);
  useEffect(() => { doneCb.current = onAllDone; });

  useEffect(() => {
    if (!running) return undefined;
    navigator.wakeLock?.request('screen').then((l) => { lock.current = l; }).catch(() => {});
    const id = setInterval(() => {
      const t = Math.max(0, Math.ceil((end.current - Date.now()) / 1000));
      setLeft(t);
      if (t > 0 && t <= 3 && lastBeep.current !== t) { lastBeep.current = t; beep(660, 0.1); }
      if (t === 0) {
        setRunning(false);
        beep(990, 0.5);
        const n = roundRef.current + 1;
        roundRef.current = n; setRound(n);
        if (n >= rounds) setTimeout(() => doneCb.current?.(), 900);
        setLeft(timed.secs);
      }
    }, 200);
    return () => { clearInterval(id); lock.current?.release?.().catch(() => {}); lock.current = null; };
  }, [running, rounds, timed.secs]);

  const start = () => {
    beep(440, 0.05); // låser upp ljudet på iPhone
    end.current = Date.now() + left * 1000; lastBeep.current = null; setRunning(true);
  };
  const pause = () => { setRunning(false); setLeft(Math.max(0, Math.ceil((end.current - Date.now()) / 1000))); };
  const reset = () => { setRunning(false); setLeft(timed.secs); };

  const allDone = round >= rounds;
  const setNo = Math.min(Math.floor(round / timed.sides) + 1, timed.sets);
  const label = allDone ? (rounds === 1 ? 'Klart! 🏆' : 'Alla set klara! 🏆')
    : rounds === 1 ? 'Tryck Starta och följ med'
    : `Set ${setNo} av ${timed.sets}${timed.sides === 2 ? (round % 2 ? ' · andra sidan' : ' · första sidan') : ''}`;

  return (
    <div className={'ex-timer ' + (running ? 'run' : '')}>
      <div className="ex-timer-top"><span>⏱️ {label}</span>{round > 0 && !running && !allDone && <span className="muted small">Vila, sen kör!</span>}</div>
      <div className="ex-timer-num">{fmt(left)}</div>
      <div className="ex-timer-bar"><div style={{ width: (1 - left / timed.secs) * 100 + '%' }} /></div>
      <div className="ex-timer-btns">
        {running
          ? <button className="btn" onClick={pause}>⏸ Paus</button>
          : <button className="btn" onClick={start} disabled={allDone}>▶ {left < timed.secs ? 'Fortsätt' : round > 0 ? 'Starta nästa' : 'Starta'}</button>}
        <button className="btn ghost" onClick={allDone ? () => { roundRef.current = 0; setRound(0); reset(); } : reset}>↺</button>
      </div>
    </div>
  );
}
