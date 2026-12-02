// Körs varje timme av GitHub Actions. Skickar peppiga push-notiser.
// Kräver: SUPABASE_URL, SUPABASE_SERVICE_KEY, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY
import * as wp from 'web-push';
const webpush = wp.default || wp;
import { createClient } from '@supabase/supabase-js';

import { readFileSync } from 'node:fs';

// Publika värden läses från .env.production, hemligheten från GitHub-secret
const envFile = Object.fromEntries(
  (() => { try { return readFileSync(new URL('../.env.production', import.meta.url), 'utf8'); } catch { return ''; } })()
    .split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);
const SUPABASE_URL = process.env.SUPABASE_URL || envFile.VITE_SUPABASE_URL;
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || envFile.VITE_VAPID_PUBLIC_KEY;
const { SUPABASE_SERVICE_KEY, FORCE_TEST } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !VAPID_PUBLIC_KEY) {
  console.log('Saknar inställningar (SUPABASE_SERVICE_KEY?), hoppar över.');
  process.exit(0);
}
const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
// Den privata push-nyckeln ligger i en låst tabell som bara servern kan läsa
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY
  || (await db.from('app_secrets').select('value').eq('key', 'vapid_private').single()).data?.value;
if (!VAPID_PRIVATE_KEY) { console.log('Saknar vapid_private i app_secrets.'); process.exit(0); }
webpush.setVapidDetails('https://github.com/thunrosanna-cmyk/fatcamp', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

// Tid i Stockholm
const parts = Object.fromEntries(
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Stockholm', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', weekday: 'short', hour12: false })
    .formatToParts(new Date()).map((p) => [p.type, p.value])
);
const today = `${parts.year}-${parts.month}-${parts.day}`;
const hour = Number(parts.hour) % 24;
const dow = ['mån', 'tis', 'ons', 'tors', 'fre', 'lör', 'sön'].indexOf(parts.weekday.replace('.', '')); // 0 = måndag
const weekStartDate = (() => { const d = new Date(today + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (dow < 0 ? 0 : dow)); return d.toISOString().slice(0, 10); })();
console.log({ today, hour, dow, weekStartDate });

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const MSG = {
  lunch: [
    'Lunchdags! 🥗 Vad blev det? Logga det på 30 sekunder, du är grym!',
    'Hej stjärna! ✨ Glöm inte logga frukost och lunch. Varje loggning räknas!',
    'Psst! Maten loggar inte sig själv 😄 Vi kör!',
  ],
  evening: [
    'Kvällspepp! 🌙 Inget loggat idag än, men det är inte för sent. Fyll i det du minns!',
    'Hallå queen 👑 Ta en minut och logga dagens mat. Ingen dom, bara pepp!',
    'Du har inte loggat idag än, och det är helt okej! Gör det nu så är dagen räddad 💖',
  ],
  workout: (left) => [
    `${left} pass kvar den här veckan! Du hinner, vi tror på dig 💪`,
    `Gymmet ropar ditt namn! 🏋️‍♀️ ${left} pass kvar till veckomålet.`,
    `Kom igen, ${left} pass till så är veckan i hamn! 🔥`,
  ],
  sunday: (left) => [`Sista chansen för veckan! ${left} pass kvar, även en promenad räknas som en vinst 🚶‍♀️✨`],
  monday: [
    'Ny vecka, nya möjligheter! 🌈 Veckans recept ligger i appen. Kör!',
    'Måndagspepp! ☀️ Den här veckan blir din. Kolla in nya recepten!',
  ],
};

async function sendTo(userId, payload, subsByUser) {
  const subs = subsByUser[userId] || [];
  for (const s of subs) {
    try {
      await webpush.sendNotification(s.subscription, JSON.stringify(payload), { TTL: 3600 * 6 });
    } catch (e) {
      console.log('push fel', e.statusCode);
      if (e.statusCode === 404 || e.statusCode === 410) await db.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
    }
  }
  return subs.length;
}

async function once(userId, key) {
  const { error } = await db.from('push_log').insert({ user_id: userId, key });
  return !error; // dubblett => redan skickad
}

const [{ data: subs }, { data: profiles }] = await Promise.all([
  db.from('push_subscriptions').select('*'),
  db.from('profiles').select('id,name,data'),
]);
const subsByUser = {};
(subs || []).forEach((s) => (subsByUser[s.user_id] ||= []).push(s));
const nameOf = (id) => profiles.find((p) => p.id === id)?.name || 'Kompisen';

if (FORCE_TEST) {
  for (const uid of Object.keys(subsByUser)) await sendTo(uid, { title: 'T&T Fatcamp 🔥', body: 'Testnotis! Påminnelserna funkar 🎉', tag: 'test' }, subsByUser);
  process.exit(0);
}

const { data: weekEntries } = await db.from('entries').select('user_id,kind,date,data').gte('date', weekStartDate).in('kind', ['food', 'workout']);
const foodToday = new Set(weekEntries.filter((e) => e.kind === 'food' && e.date === today).map((e) => e.user_id));
const goalDone = (uid) => weekEntries.filter((e) => e.user_id === uid && e.kind === 'workout' && e.data?.countsAsGoal).length;

for (const p of profiles) {
  const uid = p.id;
  if (!subsByUser[uid]) continue;
  const goal = Number(p.data?.workoutGoal) || 0;
  const left = Math.max(0, goal - goalDone(uid));

  if (hour >= 12 && hour <= 14 && !foodToday.has(uid) && (await once(uid, 'lunch:' + today))) {
    await sendTo(uid, { title: `Hej ${p.name}! 🍽️`, body: pick(MSG.lunch), tag: 'food', url: './?tab=today' }, subsByUser);
  }
  if (hour >= 20 && hour <= 22 && !foodToday.has(uid) && (await once(uid, 'evening:' + today))) {
    await sendTo(uid, { title: 'T&T Fatcamp 🌙', body: pick(MSG.evening), tag: 'food', url: './?tab=today' }, subsByUser);
  }
  if ((dow === 3 || dow === 5) && hour >= 17 && hour <= 19 && left > 0 && (await once(uid, 'workout:' + today))) {
    await sendTo(uid, { title: 'Träningspepp 💪', body: pick(MSG.workout(left)), tag: 'workout', url: './?tab=train' }, subsByUser);
  }
  if (dow === 6 && hour >= 10 && hour <= 12 && left > 0 && (await once(uid, 'sunday:' + today))) {
    await sendTo(uid, { title: 'Söndagspepp ☀️', body: pick(MSG.sunday(left)), tag: 'workout', url: './?tab=train' }, subsByUser);
  }
  if (dow === 0 && hour >= 7 && hour <= 9 && (await once(uid, 'monday:' + today))) {
    await sendTo(uid, { title: `God morgon ${p.name}! 🌈`, body: pick(MSG.monday), tag: 'week', url: './?tab=recipes' }, subsByUser);
  }
}

// Pepp från kompisen
const { data: cheers } = await db.from('cheers').select('*').is('pushed_at', null).gte('created_at', new Date(Date.now() - 2 * 86400000).toISOString());
for (const c of cheers || []) {
  await db.from('cheers').update({ pushed_at: new Date().toISOString() }).eq('id', c.id);
  await sendTo(c.to_user, { title: c.emoji === '💬' ? `💬 ${nameOf(c.from_user)}` : `${nameOf(c.from_user)} peppar dig! ${c.emoji}`, body: c.message, tag: 'cheer-' + c.id, url: './?tab=friends' }, subsByUser);
}

// Kompisen har tränat → heja och inspirera
const { data: workouts } = await db.from('entries').select('id,user_id,data').eq('kind', 'workout').is('notified_at', null).gte('created_at', new Date(Date.now() - 86400000).toISOString());
for (const w of workouts || []) {
  await db.from('entries').update({ notified_at: new Date().toISOString() }).eq('id', w.id);
  for (const p of profiles) {
    if (p.id === w.user_id) continue;
    await sendTo(p.id, { title: `${nameOf(w.user_id)} har tränat! 💪`, body: 'Skicka en pepp, och häng på! 🔥', tag: 'friend-' + w.id, url: './?tab=friends' }, subsByUser);
  }
}
console.log('Klart!');
