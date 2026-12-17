// Supabase Edge Function för Fatcamp. Gör två saker:
// 1) Gissar maträtt, kcal och protein från ett foto eller en text med Claude (kräver hemligheten ANTHROPIC_API_KEY).
// 2) Skickar push-påminnelser. Anropas var 5:e minut av pg_cron (se supabase/patch-7-push-cron.sql).
// Viktigt: stäng av "Enforce JWT verification" för funktionen; vi kollar inloggning/cron-nyckel själva nedan.
import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import { z } from "npm:zod";
import { zodOutputFormat } from "npm:@anthropic-ai/sdk/helpers/zod";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const Guess = z.object({
  name: z.string(),
  kcal: z.number(),
  items: z.array(z.object({ name: z.string(), kcal: z.number() })),
  protein_g: z.number(),
  comment: z.string(),
});

const Ing = z.object({ amount: z.string(), unit: z.string(), name: z.string() });
const RecipeOut = z.object({
  name: z.string(),
  emoji: z.string(),
  portions: z.number(),
  minutes: z.number(),
  kcal_per_portion: z.number(),
  protein_per_portion: z.number(),
  ingredients: z.array(Ing),
  dressing: z.array(Ing),
  steps: z.array(z.string()),
  comment: z.string(),
});
const RECIPE_SYSTEM = `Du är en peppig kostcoach i appen Fatcamp och hjälper till med recept på svenska.
Du får antingen ett foto (av ett recept, en kokbokssida, en skärmdump eller en färdig rätt) eller en ingredienslista.
- Läs av eller uppskatta: name, emoji (en passande), portions (antal portioner, gissa 2 om okänt), minutes (tillagningstid).
- ingredients och dressing: dela upp varje ingrediens i amount (t.ex. "4", "1/2", "" om okänt), unit (en av: st, näve, dl, msk, tsk, krm, g, kg, ml, l, klyfta, burk, paket, nypa, eller "" ) och name. Lägg allt som hör till dressing/sås i dressing.
- Om du fick en ingredienslista: behåll användarens ingredienser och mängder, gissa rimliga mängder där de saknas.
- kcal_per_portion och protein_per_portion: beräkna från ingredienserna inklusive dressing, delat på portions. Avrunda kcal till närmaste 10.
- steps: korta steg. Om inga steg finns, skriv 2–4 rimliga steg.
- comment: en kort, kaxig peppande mening (max 12 ord), t.ex. "Proteinbomb! Snygg du kommer bli! 🔥".`;

let _client: Anthropic | null = null;
const ai = () => (_client ||= new Anthropic()); // läser ANTHROPIC_API_KEY

// Servernyckeln finns automatiskt i alla Supabase Edge Functions
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const VAPID_PUBLIC_KEY = "BN4vWIYc9_tPiTOOvmRIXmvOzAtxMpdoKDXsSmTl4Ay8Dlrri5zmNCBUnhy_dolPCoycs0OC1p3LA79ya_rMhDE";
const secret = async (key: string) => (await db.from("app_secrets").select("value").eq("key", key).maybeSingle()).data?.value as string | undefined;

const SYSTEM = `Du är en glad och peppig kostcoach i appen Fatcamp. Du får ett foto på en måltid, eller en text där användaren skriver vad hon ätit (t.ex. "två ägg och en macka med ost").
Uppskatta vad det är och ungefär hur många kalorier (kcal) hela portionen innehåller. Anta vanliga svenska portionsstorlekar om inget annat sägs.
- name: kort svenskt namn på måltiden, t.ex. "Havregrynsgröt med blåbär".
- items: de viktigaste delarna med ungefärliga kcal var.
- kcal: summan för hela portionen, avrundad till närmaste 10.
- protein_g: ungefärligt protein i gram.
- comment: en kort, kaxig och peppande mening på svenska (max 15 ord), t.ex. "Fan vad gott och smart, snygging!". Aldrig dömande.
Om bilden eller texten inte handlar om mat: name "Ingen mat hittad", kcal 0, items tom, och en glad kommentar.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* tom */ }
  // Push från pg_cron
  if (body.action === "reminders") {
    const cron = await secret("cron_secret");
    if (!cron || req.headers.get("x-cron-secret") !== cron) return Response.json({ error: "nej" }, { status: 401, headers: cors });
    try { return Response.json(await runReminders(false), { headers: cors }); } catch (e) { console.error(e); return Response.json({ error: String(e) }, { status: 500, headers: cors }); }
  }
  // Allt annat kräver inloggad användare
  const token = (req.headers.get("authorization") || "").replace(/^Bearer /i, "");
  const { data: who } = await db.auth.getUser(token);
  if (!who?.user) return Response.json({ error: "Logga in igen" }, { status: 401, headers: cors });
  if (body.action === "recipe") return recipe(body);
  if (body.action === "test-push") {
    try { return Response.json(await runReminders(who.user.id), { headers: cors }); } catch (e) { console.error(e); return Response.json({ error: String(e) }, { status: 500, headers: cors }); }
  }
  return guess(body);
});

async function recipe(body: Record<string, unknown>) {
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return Response.json({ error: "AI-nyckeln är inte inlagd än (ANTHROPIC_API_KEY)" }, { status: 500, headers: cors });
  const { image, mediaType = "image/jpeg", text = "" } = body as { image?: string; mediaType?: string; text?: string };
  if (!image && !String(text).trim()) return Response.json({ error: "Ingen bild eller ingredienser" }, { status: 400, headers: cors });
  if (image && image.length > 7_000_000) return Response.json({ error: "För stor bild" }, { status: 400, headers: cors });
  try {
    const content = image
      ? [
        { type: "image" as const, source: { type: "base64" as const, media_type: mediaType as "image/jpeg", data: image } },
        { type: "text" as const, text: "Gör ett recept av det här." + (text ? ` Användarens anteckning: ${String(text).slice(0, 1500)}` : "") },
      ]
      : [{ type: "text" as const, text: `Räkna kcal och protein per portion för det här receptet:\n${String(text).slice(0, 3000)}` }];
    const response = await ai().messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { effort: "low", format: zodOutputFormat(RecipeOut) },
      system: RECIPE_SYSTEM,
      messages: [{ role: "user", content }],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) return Response.json({ error: "Kunde inte läsa receptet" }, { status: 422, headers: cors });
    return Response.json(response.parsed_output, { headers: cors });
  } catch (e) {
    console.error(e);
    if (e instanceof Anthropic.APIError) return Response.json({ error: `AI-fel (${e.status})` }, { status: 502, headers: cors });
    return Response.json({ error: "Något gick fel" }, { status: 500, headers: cors });
  }
}

async function guess(body: Record<string, unknown>) {
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return Response.json({ error: "AI-nyckeln är inte inlagd än (ANTHROPIC_API_KEY)" }, { status: 500, headers: cors });
  try {
    const { image, mediaType = "image/jpeg", hint = "", text = "" } = body as { image?: string; mediaType?: string; hint?: string; text?: string };
    const isText = !image && typeof text === "string" && text.trim().length > 0;
    if (!isText && (!image || typeof image !== "string" || image.length > 7_000_000)) {
      return Response.json({ error: "Ingen bild eller text" }, { status: 400, headers: cors });
    }
    const content = isText
      ? [{ type: "text" as const, text: `Det här har jag ätit: ${String(text).trim().slice(0, 500)}` }]
      : [
        { type: "image" as const, source: { type: "base64" as const, media_type: mediaType as "image/jpeg", data: image as string } },
        { type: "text" as const, text: hint ? `Användarens anteckning: ${String(hint).slice(0, 200)}` : "Vad är detta och hur många kcal?" },
      ];
    const response = await ai().messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { effort: "low", format: zodOutputFormat(Guess) },
      system: SYSTEM,
      messages: [{
        role: "user",
        content,
      }],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) {
      return Response.json({ error: "Kunde inte gissa den här" }, { status: 422, headers: cors });
    }
    return Response.json(response.parsed_output, { headers: cors });
  } catch (e) {
    console.error(e);
    if (e instanceof Anthropic.AuthenticationError) {
      return Response.json({ error: "API-nyckeln saknas eller är fel" }, { status: 500, headers: cors });
    }
    if (e instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "Lite för många bilder just nu, testa om en stund" }, { status: 429, headers: cors });
    }
    if (e instanceof Anthropic.APIError) {
      return Response.json({ error: `AI-fel (${e.status})` }, { status: 502, headers: cors });
    }
    return Response.json({ error: "Något gick fel" }, { status: 500, headers: cors });
  }
}


// ---------- Push-påminnelser ----------
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const MSG = {
  lunch: ["Lunchdags! 🥗 Logga maten på 30 sek. Kör!", "Maten loggar inte sig själv 😏 In med det!", "Snygging! Vad blev det till lunch? Logga nu 🔥"],
  evening: ["Inget loggat idag. Inga ursäkter, fyll i det du minns! 🌙", "Hallå queen 👑 En minut. Logga dagens mat. Nu!", "Dagen är inte slut förrän maten är loggad. Kör! 💥"],
  workout: (left: number) => [`${left} pass kvar den här veckan. Nu fan kör vi! 💪`, `Gymmet ropar ditt namn! 🏋️‍♀️ ${left} pass kvar.`, `${left} pass till så är veckan i hamn. Inga ursäkter! 🔥`],
  sunday: (left: number) => [`Sista chansen! ${left} pass kvar, en promenad räknas också 🚶‍♀️🔥`],
  morning: ["Glöm inte fylla i frukosten 👍🏻💪🏻", "Frukost först, sen världsherravälde. Logga den! 🍳", "Ny dag, nya möjligheter. In med frukosten! ☕️"],
  planDay: ["Idag är det träningsdag enligt din plan. Nu fan kör vi! 💪", "Du sa att du skulle träna idag. Håll vad du lovar, queen 👑"],
  planNudge: ["Passet väntar fortfarande! Du planerade träning idag 💪", "Inte tränat än? Planen säger idag. 15 minuter hemma räcker! 🔥", "Tick tack ⏰ Dagens planerade pass är inte gjort. Kör!"],
  walk: ["Inget pass idag än? Ta en promenad på 20 min, det räknas! 🚶‍♀️🔥", "Ut och gå, snygging! 20 minuter frisk luft = mer pepp 🚶‍♀️☀️", "Benen vill röra sig! En promenad eller ett 15-minuterspass hemma. Kör! 💪", "Stegen tickar inte av sig själv 😏 Ta en sväng ute!"],
  planWeek: ["Planera veckans träning! Tryck i dagarna i appen så pushar jag dig 📅", "Ny vecka imorgon. Vilka dagar kör du? Lägg in planen 📅💪"],
};

async function runReminders(testUser: string | false) {
  const priv = await secret("vapid_private");
  if (!priv) return { error: "Saknar vapid_private i app_secrets" };
  webpush.setVapidDetails("https://thunrosanna-cmyk.github.io/fatcamp/", VAPID_PUBLIC_KEY, priv);

  const [{ data: subs }, { data: profiles }] = await Promise.all([
    db.from("push_subscriptions").select("*"),
    db.from("profiles").select("id,name,data"),
  ]);
  const subsByUser: Record<string, any[]> = {};
  (subs || []).forEach((s: any) => (subsByUser[s.user_id] ||= []).push(s));
  const nameOf = (id: string) => (profiles || []).find((p: any) => p.id === id)?.name || "Kompisen";
  let sent = 0;
  const sendTo = async (userId: string, payload: Record<string, unknown>) => {
    for (const s of subsByUser[userId] || []) {
      try { await webpush.sendNotification(s.subscription, JSON.stringify(payload), { TTL: 3600 * 6 }); sent++; } catch (e: any) {
        console.log("push fel", e?.statusCode, e?.body);
        if (e?.statusCode === 404 || e?.statusCode === 410) await db.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
      }
    }
  };

  if (testUser) {
    if (!subsByUser[testUser]) return { sent: 0, error: "Inga påminnelser påslagna på den här enheten än" };
    await sendTo(testUser, { title: "T&T Fatcamp 🔥", body: "Testnotis! Påminnelserna funkar. Fan vad bra du är! 🎉", tag: "test" });
    return { sent };
  }

  const parts = Object.fromEntries(new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", weekday: "short", hour12: false }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  const hour = Number(parts.hour) % 24;
  const dow = ["mån", "tis", "ons", "tors", "fre", "lör", "sön"].indexOf(String(parts.weekday).replace(".", ""));
  const ws = (() => { const d = new Date(today + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - (dow < 0 ? 0 : dow)); return d.toISOString().slice(0, 10); })();
  const once = async (uid: string, key: string) => !(await db.from("push_log").insert({ user_id: uid, key })).error;

  const { data: weekEntries } = await db.from("entries").select("user_id,kind,date,data").gte("date", ws).in("kind", ["food", "workout", "dayoff", "steps"]);
  const we = weekEntries || [];
  const foodToday = new Set(we.filter((e: any) => (e.kind === "food" || e.kind === "dayoff") && e.date === today).map((e: any) => e.user_id));
  const goalDone = (uid: string) => we.filter((e: any) => e.user_id === uid && e.kind === "workout" && e.data?.countsAsGoal).reduce((s: number, e: any) => s + ((Number(e.data?.minutes) || 0) > 0 && (Number(e.data?.minutes) || 0) < 25 ? 0.5 : 1), 0);

  for (const p of profiles || []) {
    const uid = p.id;
    if (!subsByUser[uid]) continue;
    const left = Math.max(0, (Number(p.data?.workoutGoal) || 0) - goalDone(uid));
    const first = String(p.name || "").split(" ")[0];
    const fam = p.data?.circle === "familj" && !p.data?.goalWeight; // familj: bara träningspepp
    const plan: number[] = Array.isArray(p.data?.trainDays) ? p.data.trainDays : [];
    const planToday = plan.includes(dow);
    const trainedToday = we.some((e: any) => e.user_id === uid && e.date === today && (e.kind === "workout" || e.kind === "dayoff"));
    if (hour >= 7 && hour <= 9 && (!fam || planToday) && await once(uid, "morning:" + today)) {
      const body = fam ? pick(MSG.planDay) : pick(MSG.morning) + (planToday && !trainedToday ? " Och idag är det träningsdag! 🏋️‍♀️" : " Ät nyttigt och ta en promenad idag 🚶‍♀️");
      await sendTo(uid, { title: `Godmorgon ${first}! ☀️`, body, tag: "morning", url: fam ? "./?tab=train" : "./?tab=today" });
    }
    if (planToday && !trainedToday && hour >= 16 && hour <= 18 && await once(uid, "plan:" + today)) await sendTo(uid, { title: "Träningsdag 💪", body: pick(MSG.planNudge), tag: "workout", url: "./?tab=train" });
    const stepsToday = we.filter((e: any) => e.user_id === uid && e.kind === "steps" && e.date === today).reduce((a: number, e: any) => a + (Number(e.data?.steps) || 0), 0);
    if (!planToday && !trainedToday && stepsToday < 6000 && hour >= 14 && hour <= 15 && await once(uid, "walk:" + today)) await sendTo(uid, { title: "Rör på dig! 🚶‍♀️", body: pick(MSG.walk), tag: "walk", url: "./?tab=train" });
    if (dow === 6 && hour >= 18 && hour <= 20 && await once(uid, "planweek:" + today)) await sendTo(uid, { title: "Söndagsplanering 📅", body: pick(MSG.planWeek), tag: "plan", url: "./?tab=train" });
    if (!fam && hour >= 12 && hour <= 14 && !foodToday.has(uid) && await once(uid, "lunch:" + today)) await sendTo(uid, { title: `Tjaooo ${first}! 🍽️`, body: pick(MSG.lunch), tag: "food", url: "./?tab=today" });
    if (!fam && hour >= 20 && hour <= 22 && !foodToday.has(uid) && await once(uid, "evening:" + today)) await sendTo(uid, { title: "T&T Fatcamp 🌙", body: pick(MSG.evening), tag: "food", url: "./?tab=today" });
    if (!plan.length && (dow === 3 || dow === 5) && hour >= 17 && hour <= 19 && left > 0 && await once(uid, "workout:" + today)) await sendTo(uid, { title: "Träningspepp 💪", body: pick(MSG.workout(left)), tag: "workout", url: "./?tab=train" });
    if (dow === 6 && hour >= 10 && hour <= 12 && left > 0 && await once(uid, "sunday:" + today)) await sendTo(uid, { title: "Söndagspepp ☀️", body: pick(MSG.sunday(left)), tag: "workout", url: "./?tab=train" });
  }

  // Pepp, high fives och chatt från kompisen
  const { data: cheers } = await db.from("cheers").select("*").is("pushed_at", null).gte("created_at", new Date(Date.now() - 2 * 86400000).toISOString());
  for (const c of cheers || []) {
    await db.from("cheers").update({ pushed_at: new Date().toISOString() }).eq("id", c.id);
    await sendTo(c.to_user, { title: c.emoji === "💬" ? `💬 ${nameOf(c.from_user)}` : `${nameOf(c.from_user)} peppar dig! ${c.emoji}`, body: c.message, tag: "cheer-" + c.id, url: "./?tab=friends" });
  }

  // Kompisen har tränat
  const { data: workouts } = await db.from("entries").select("id,user_id,data").eq("kind", "workout").is("notified_at", null).gte("created_at", new Date(Date.now() - 86400000).toISOString());
  for (const w of workouts || []) {
    await db.from("entries").update({ notified_at: new Date().toISOString() }).eq("id", w.id);
    for (const p of profiles || []) {
      if (p.id !== w.user_id) await sendTo(p.id, { title: `${nameOf(w.user_id)} har tränat! 💪`, body: "Ge en high five och häng på! 🙌", tag: "friend-" + w.id, url: "./?tab=friends" });
    }
  }
  return { sent, today, hour };
}
