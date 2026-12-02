// Matfoton: krymp, ladda upp till Supabase Storage och låt AI gissa kcal
import { useEffect, useState } from 'react';
import { supabase, uid, actions } from './store';

const BUCKET = 'meal-photos';

// Krymp bilden till max 1024 px och gör om till JPEG (snabbare och billigare)
export async function shrink(file, max = 1024) {
  const bmp = await createImageBitmap(file).catch(() => null);
  let w, h, draw;
  if (bmp) {
    w = bmp.width; h = bmp.height; draw = (ctx, W, H) => ctx.drawImage(bmp, 0, 0, W, H);
  } else {
    const img = await new Promise((res, rej) => {
      const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file);
    });
    w = img.naturalWidth; h = img.naturalHeight; draw = (ctx, W, H) => ctx.drawImage(img, 0, 0, W, H);
  }
  const scale = Math.min(1, max / Math.max(w, h));
  const W = Math.round(w * scale), H = Math.round(h * scale);
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  draw(canvas.getContext('2d'), W, H);
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.82));
  const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
  return { blob, base64: dataUrl.split(',')[1], preview: dataUrl };
}

export async function uploadPhoto(blob) {
  if (!supabase) return null;
  const me = actions.getState().me;
  const path = `${me}/${uid()}.jpg`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg' });
  if (error) { console.error(error); return null; }
  return path;
}

export async function recipeAI(body) {
  if (!supabase) throw new Error('AI kräver att appen är kopplad.');
  const { data, error } = await supabase.functions.invoke('food-photo', { body: { action: 'recipe', ...body } });
  if (error) {
    let msg = 'AI:n svarar inte än. Den behöver sättas upp i Supabase (API-nyckel + funktionen food-photo).';
    try { const b = await error.context?.json?.(); if (b?.error) msg = b.error + ' 🙈'; } catch { /* ignore */ }
    throw new Error(msg);
  }
  return data;
}

export async function guessFromText(text) {
  if (!supabase) throw new Error('AI-gissning kräver att appen är kopplad.');
  const { data, error } = await supabase.functions.invoke('food-photo', { body: { text } });
  if (error) {
    let msg = 'AI:n svarar inte än. Den behöver sättas upp i Supabase (API-nyckel + funktionen food-photo). Fyll i kcal själv så länge! 💪';
    try { const body = await error.context?.json?.(); if (body?.error) msg = body.error + ' 🙈'; } catch { /* ignore */ }
    throw new Error(msg);
  }
  return data;
}

export async function guessFromPhoto(base64) {
  if (!supabase) throw new Error('AI-gissning kräver att appen är kopplad.');
  const { data, error } = await supabase.functions.invoke('food-photo', { body: { image: base64, mediaType: 'image/jpeg' } });
  if (error) {
    let msg = 'AI:n kunde inte gissa just nu, fyll i själv så länge! 💪';
    try { const body = await error.context?.json?.(); if (body?.error) msg = body.error + ' 🙈'; } catch { /* ignore */ }
    throw new Error(msg);
  }
  return data;
}

const urlCache = new Map();
export function usePhotoUrl(path) {
  const [url, setUrl] = useState(() => (path?.startsWith('data:') ? path : urlCache.get(path)?.url || null));
  useEffect(() => {
    if (path?.startsWith('data:')) { setUrl(path); return; }
    if (!path || !supabase) return;
    const hit = urlCache.get(path);
    if (hit && hit.exp > Date.now()) { setUrl(hit.url); return; }
    let live = true;
    supabase.storage.from(BUCKET).createSignedUrl(path, 3600 * 6).then(({ data }) => {
      if (data?.signedUrl) {
        urlCache.set(path, { url: data.signedUrl, exp: Date.now() + 3600 * 5 * 1000 });
        if (live) setUrl(data.signedUrl);
      }
    });
    return () => { live = false; };
  }, [path]);
  return url;
}
