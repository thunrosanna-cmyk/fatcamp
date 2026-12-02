// Supabase Edge Function: gissar maträtt, kalorier och protein från ett foto ELLER en text med Claude.
// Kräver hemligheten ANTHROPIC_API_KEY (Edge Functions → Secrets).
import Anthropic from "npm:@anthropic-ai/sdk";
import { z } from "npm:zod";
import { zodOutputFormat } from "npm:@anthropic-ai/sdk/helpers/zod";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const Guess = z.object({
  name: z.string(),
  kcal: z.number(),
  items: z.array(z.object({ name: z.string(), kcal: z.number() })),
  protein_g: z.number(),
  comment: z.string(),
});

const client = new Anthropic(); // läser ANTHROPIC_API_KEY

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
  try {
    const { image, mediaType = "image/jpeg", hint = "", text = "" } = await req.json();
    const isText = !image && typeof text === "string" && text.trim().length > 0;
    if (!isText && (!image || typeof image !== "string" || image.length > 7_000_000)) {
      return Response.json({ error: "Ingen bild eller text" }, { status: 400, headers: cors });
    }
    const content = isText
      ? [{ type: "text" as const, text: `Det här har jag ätit: ${text.trim().slice(0, 500)}` }]
      : [
        { type: "image" as const, source: { type: "base64" as const, media_type: mediaType, data: image } },
        { type: "text" as const, text: hint ? `Användarens anteckning: ${String(hint).slice(0, 200)}` : "Vad är detta och hur många kcal?" },
      ];
    const response = await client.messages.parse({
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
});
