// Beskärning av receptbilder: hitta matfotot i en skärmdump och klipp ut det
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });

// box = { x, y, w, h } som andelar 0–1 av bilden
export async function cropTo(src, box, max = 1200) {
  const img = await loadImg(src);
  const sx = box.x * img.naturalWidth, sy = box.y * img.naturalHeight, sw = box.w * img.naturalWidth, sh = box.h * img.naturalHeight;
  const scale = Math.min(1, max / Math.max(sw, sh));
  const c = document.createElement('canvas');
  c.width = Math.round(sw * scale); c.height = Math.round(sh * scale);
  c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
  const preview = c.toDataURL('image/jpeg', 0.85);
  return { blob, preview, base64: preview.split(',')[1] };
}

// Gissa var fotot sitter: fotopixlar är färgglada/mellantoner, text och sidbakgrund är svartvita.
// Returnerar null om hela bilden verkar vara ett foto (inget att beskära) eller om inget foto hittas.
export async function findPhoto(src) {
  const img = await loadImg(src);
  const S = 160;
  const scale = S / Math.max(img.naturalWidth, img.naturalHeight);
  const W = Math.max(1, Math.round(img.naturalWidth * scale)), H = Math.max(1, Math.round(img.naturalHeight * scale));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, W, H);
  const d = ctx.getImageData(0, 0, W, H).data;
  const photo = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const sat = mx ? (mx - mn) / mx : 0;
    photo[i] = (sat > 0.18 && mx > 40) || (mx > 45 && mx < 205 && sat > 0.06) ? 1 : 0;
  }
  const runs = (frac, n, thr) => { // längsta sträcka över tröskeln (små glapp är ok)
    const gap = Math.max(1, Math.round(n * 0.02));
    let best = [0, -1], s = -1, lastOn = -1;
    for (let i = 0; i <= n; i++) {
      const on = i < n && frac[i] >= thr;
      if (on) { if (s < 0) s = i; lastOn = i; }
      else if (s >= 0 && (i === n || i - lastOn > gap)) { if (lastOn - s > best[1] - best[0]) best = [s, lastOn]; s = -1; }
    }
    return best;
  };
  const rowF = Array.from({ length: H }, (_, y) => { let n = 0; for (let x = 0; x < W; x++) n += photo[y * W + x]; return n / W; });
  const [y0, y1] = runs(rowF, H, 0.25);
  if (y1 - y0 < H * 0.12) return null;
  const colF = Array.from({ length: W }, (_, x) => { let n = 0; for (let y = y0; y <= y1; y++) n += photo[y * W + x]; return n / (y1 - y0 + 1); });
  const [x0, x1] = runs(colF, W, 0.3);
  if (x1 - x0 < W * 0.15) return null;
  const box = { x: x0 / W, y: y0 / H, w: (x1 - x0 + 1) / W, h: (y1 - y0 + 1) / H };
  if (box.w * box.h > 0.85) return null; // redan ett rent foto
  // lite inåt så kanter/ramar försvinner
  const ix = box.w * 0.015, iy = box.h * 0.015;
  return { x: box.x + ix, y: box.y + iy, w: box.w - 2 * ix, h: box.h - 2 * iy };
}
