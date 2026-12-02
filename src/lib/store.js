// Datalager. Fungerar lokalt (utan backend) eller synkat mot Supabase så ni ser varandra.
// Allt loggat är "entries": kind = 'food' | 'weight' | 'workout' | 'steps'
import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import { todayStr } from './calc';
import { SUPABASE_URL, SUPABASE_ANON_KEY, hasBackend } from '../config';

export const supabase = hasBackend
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } })
  : null;

const KEY = 'fatcamp:v2';
const LOCAL_ME = 'local';
const listeners = new Set();
export const cheerListeners = new Set();

const empty = () => ({
  ready: !hasBackend,
  me: hasBackend ? null : LOCAL_ME,
  profiles: {},
  entries: [],
  cheers: [],
  settings: { reminders: true },
  error: null,
});

function loadLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const saved = JSON.parse(raw);
    return { ...empty(), ...saved, ready: !hasBackend, error: null };
  } catch {
    return empty();
  }
}

let state = loadLocal();

function set(patch) {
  state = { ...state, ...patch };
  try {
    const { ready, error, recovery, ...persist } = state; // eslint-disable-line no-unused-vars
    localStorage.setItem(KEY, JSON.stringify(persist));
  } catch { /* full/blocked */ }
  listeners.forEach((l) => l(state));
}

export const uid = () =>
  crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => ((Math.random() * 16) | 0).toString(16));

const fromRow = (r) => ({ id: r.id, userId: r.user_id, kind: r.kind, date: r.date, createdAt: r.created_at, data: r.data });

function upsertEntry(e) {
  const rest = state.entries.filter((x) => x.id !== e.id);
  set({ entries: [...rest, e] });
}

function fail(err, what = '') {
  console.error(err);
  const detail = [what, err?.code, err?.message].filter(Boolean).join(' · ');
  set({ error: 'Hoppsan, kunde inte spara just nu! 📶' + (detail ? ` (${detail})` : '') });
}

// ---------- Supabase-synk ----------
let channel = null;

async function fetchAll(table, query = (q) => q) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query(supabase.from(table).select('*')).range(from, from + 999);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}

async function loadRemote(userId) {
  const since = new Date(Date.now() - 400 * 86400000).toISOString().slice(0, 10);
  const [profRes, entries, cheers] = await Promise.all([
    supabase.from('profiles').select('id,name,data,updated_at'),
    fetchAll('entries', (q) => q.gte('date', since).order('date')),
    fetchAll('cheers', (q) => q.order('created_at', { ascending: false }).limit(500)),
  ]);
  if (profRes.error) throw profRes.error;
  const profiles = {};
  profRes.data.forEach((p) => { profiles[p.id] = { name: p.name, ...p.data }; });
  set({ me: userId, profiles, entries: entries.map(fromRow), cheers, ready: true, error: null });
  // Förinlagda ansikten till spelfigurerna (tabellen kan saknas, då struntar vi i det)
  supabase.from('faces').select('key,img').then(({ data }) => {
    if (data?.length) set({ faces: Object.fromEntries(data.map((f) => [f.key, f.img])) });
  });

  channel?.unsubscribe();
  channel = supabase
    .channel('fatcamp')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'entries' }, (p) => {
      if (p.eventType === 'DELETE') set({ entries: state.entries.filter((e) => e.id !== p.old.id) });
      else upsertEntry(fromRow(p.new));
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'cheers' }, (p) => {
      if (!state.cheers.some((c) => c.id === p.new.id)) {
        set({ cheers: [p.new, ...state.cheers] });
        if (p.new.to_user === state.me) cheerListeners.forEach((fn) => fn(p.new));
      }
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, (p) => {
      if (p.new?.id) set({ profiles: { ...state.profiles, [p.new.id]: { name: p.new.name, ...p.new.data } } });
    })
    .subscribe();
}

export async function initBackend() {
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  if (data.session) {
    try { await loadRemote(data.session.user.id); } catch (e) { console.error(e); set({ ready: true, me: data.session.user.id }); }
  } else {
    set({ ready: true, me: null });
  }
  supabase.auth.onAuthStateChange((evt, session) => {
    if (evt === 'SIGNED_OUT') set({ me: null, entries: [], profiles: {}, cheers: [] });
    if (evt === 'PASSWORD_RECOVERY') set({ recovery: true });
    if (evt === 'SIGNED_IN' && session && state.me !== session.user.id) loadRemote(session.user.id).catch(fail);
  });
  // Hämta om när appen öppnas igen
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.me) loadRemote(state.me).catch(console.error);
  });
}

export const auth = {
  async signUp(email, password, name) {
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
    if (error) throw error;
    if (!data.session) throw new Error('Kontot skapat! Logga in nu. (Om det inte går: stäng av "Confirm email" i Supabase.)');
    await supabase.from('profiles').upsert({ id: data.user.id, name, data: {} }, { onConflict: 'id' });
    await loadRemote(data.user.id);
  },
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await loadRemote(data.user.id);
  },
  async resetPassword(email) {
    const redirectTo = location.origin + location.pathname;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
  },
  async setNewPassword(password) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    set({ recovery: false });
  },
  async signOut() {
    await supabase.auth.signOut();
  },
};

// ---------- Åtgärder ----------
export const actions = {
  async setProfile(patch) {
    const me = state.me;
    const cur = state.profiles[me] || {};
    const next = { ...cur, ...patch };
    set({ profiles: { ...state.profiles, [me]: next } });
    if (supabase) {
      const { name = '', ...data } = next;
      const { error } = await supabase.from('profiles').upsert({ id: me, name, data, updated_at: new Date().toISOString() }, { onConflict: 'id' });
      if (error) fail(error, 'profil');
    }
  },
  async add(kind, data, date = todayStr()) {
    const e = { id: uid(), userId: state.me, kind, date, createdAt: new Date().toISOString(), data };
    upsertEntry(e);
    if (supabase) {
      const { error } = await supabase.from('entries').insert({ id: e.id, kind, date, data });
      if (error) fail(error, kind);
    }
    return e;
  },
  // En post per dag (t.ex. steg) ersätts
  async setDaily(kind, date, data) {
    const old = state.entries.filter((e) => e.userId === state.me && e.kind === kind && e.date === date);
    set({ entries: state.entries.filter((e) => !old.includes(e)) });
    if (supabase && old.length) await supabase.from('entries').delete().in('id', old.map((e) => e.id));
    return actions.add(kind, data, date);
  },
  async remove(id) {
    set({ entries: state.entries.filter((e) => e.id !== id) });
    if (supabase) {
      const { error } = await supabase.from('entries').delete().eq('id', id);
      if (error) fail(error);
    }
  },
  async cheer(toUser, emoji, message, entryId = null) {
    const c = { id: uid(), from_user: state.me, to_user: toUser, emoji, message, entry_id: entryId, created_at: new Date().toISOString() };
    set({ cheers: [c, ...state.cheers] });
    if (supabase) {
      const row = { id: c.id, to_user: toUser, emoji, message };
      if (entryId) row.entry_id = entryId;
      let { error } = await supabase.from('cheers').insert(row);
      if (error && entryId) ({ error } = await supabase.from('cheers').insert({ id: c.id, to_user: toUser, emoji, message: message + ' ' }));
      if (error) fail(error, 'pepp');
    }
  },
  setSettings(s) { set({ settings: { ...state.settings, ...s } }); },
  clearError() { set({ error: null }); },
  async stepsToken() {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('my_steps_token');
    if (error) throw error;
    return data;
  },
  getState: () => state,
};

export function useStore() {
  const [s, setS] = useState(state);
  useEffect(() => {
    listeners.add(setS);
    setS(state);
    return () => listeners.delete(setS);
  }, []);
  return s;
}

// ---------- Hjälpare ----------
export const mine = (s) => s.entries.filter((e) => e.userId === s.me);
export const forUser = (s, userId) => s.entries.filter((e) => e.userId === userId);
export const onDate = (entries, kind, date) => entries.filter((e) => e.kind === kind && e.date === date);
export const sortByDate = (arr) => [...arr].sort((a, b) => (a.date === b.date ? (a.createdAt < b.createdAt ? -1 : 1) : a.date < b.date ? -1 : 1));

export function latestWeight(entries, profile) {
  const w = sortByDate(entries.filter((e) => e.kind === 'weight'));
  return w.length ? w[w.length - 1].data.kg : profile?.startWeight;
}

export function useNow(ms = 60000) {
  const [now, setNow] = useState(() => new Date());
  const tick = useCallback(() => setNow(new Date()), []);
  useEffect(() => {
    const t = setInterval(tick, ms);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', tick); };
  }, [ms, tick]);
  return now;
}
