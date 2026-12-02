import { useEffect, useState } from 'react';
import { CONFETTI_WORDS } from '../lib/pepp';

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Stäng">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Ring({ value, max, size = 180, stroke = 16, children, over }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, max ? value / max : 0));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <defs>
          <linearGradient id="ringgrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--pink)" />
            <stop offset="100%" stopColor="var(--orange)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={over ? 'var(--purple)' : 'url(#ringgrad)'} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="ring-inner">{children}</div>
    </div>
  );
}

export function Bar({ value, max, color }) {
  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));
  return (
    <div className="bar"><div className="bar-fill" style={{ width: pct + '%', background: color }} /></div>
  );
}

// Konfetti-explosion
let burstFn = null;
export const celebrate = (text) => burstFn?.(text);

export function Confetti() {
  const [bursts, setBursts] = useState([]);
  useEffect(() => {
    burstFn = (text) => {
      const id = Math.random();
      const word = text || CONFETTI_WORDS[Math.floor(Math.random() * CONFETTI_WORDS.length)];
      const bits = Array.from({ length: 22 }, (_, i) => ({
        i, x: (Math.random() - 0.5) * 320, y: -120 - Math.random() * 260, r: Math.random() * 540,
        e: ['🎉', '✨', '💖', '⭐', '💪', '🌈', '🔥'][i % 7],
      }));
      setBursts((b) => [...b, { id, word, bits }]);
      if (navigator.vibrate) navigator.vibrate(30);
      setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1600);
    };
    return () => { burstFn = null; };
  }, []);
  return (
    <div className="confetti-layer" aria-live="polite">
      {bursts.map((b) => (
        <div key={b.id} className="burst">
          <div className="burst-word">{b.word}</div>
          {b.bits.map((p) => (
            <span key={p.i} className="bit" style={{ '--x': p.x + 'px', '--y': p.y + 'px', '--r': p.r + 'deg' }}>{p.e}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function NumberInput({ value, onChange, ...rest }) {
  return (
    <input
      inputMode="decimal"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(',', '.'))}
      {...rest}
    />
  );
}
