import { useEffect, useRef, useState } from 'react';
import { actions } from '../lib/store';

export const CHAT = '💬';

export default function Chat({ s, others }) {
  const [text, setText] = useState('');
  const box = useRef(null);
  const msgs = s.cheers.filter((c) => c.emoji === CHAT).slice(0, 60).reverse();
  const nameOf = (id) => s.profiles[id]?.name || 'Kompisen';
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [msgs.length]);
  const send = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    (others.length ? others : [s.me]).forEach((id) => actions.cheer(id, CHAT, t));
    setText('');
  };
  // Samma meddelande till flera mottagare visas bara en gång
  const seen = new Set();
  const list = msgs.filter((m) => { const k = m.from_user + m.message + m.created_at.slice(0, 16); if (seen.has(k)) return false; seen.add(k); return true; });
  return (
    <div className="card chat">
      <h3>💬 Snacket</h3>
      <div className="chat-box" ref={box}>
        {list.length === 0 && <p className="muted center-text">Säg nått kaxigt! 😎</p>}
        {list.map((m) => {
          const me = m.from_user === s.me;
          return (
            <div key={m.id} className={'bubble ' + (me ? 'me' : 'them')}>
              {!me && <span className="who">{nameOf(m.from_user)}</span>}
              {m.message}
              <span className="when">{new Date(m.created_at).toLocaleString('sv-SE', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          );
        })}
      </div>
      <form className="row-add" onSubmit={send}>
        <input placeholder="Skriv nått…" value={text} onChange={(e) => setText(e.target.value)} enterKeyHint="send" />
        <button className="btn" disabled={!text.trim()}>Skicka</button>
      </form>
    </div>
  );
}
