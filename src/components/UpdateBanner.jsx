import { useEffect, useState } from 'react';

// Kollar om en ny version finns när appen öppnas igen, och erbjuder att ladda om
const currentScript = () => document.querySelector('script[type="module"][src*="assets/"]')?.getAttribute('src');

export default function UpdateBanner() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const check = async () => {
      try {
        const html = await (await fetch('./?v=' + Date.now(), { cache: 'no-store' })).text();
        const m = html.match(/src="([^"]*assets\/index-[^"]+\.js)"/);
        const mine = currentScript();
        if (m && mine && !mine.endsWith(m[1].replace(/^\.\//, ''))) setReady(true);
      } catch { /* offline */ }
    };
    check();
    const onVis = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVis);
    const t = setInterval(check, 5 * 60 * 1000);
    return () => { document.removeEventListener('visibilitychange', onVis); clearInterval(t); };
  }, []);
  if (!ready) return null;
  return (
    <button className="update-banner" onClick={() => location.reload()}>
      ✨ Ny version av appen! Tryck här för att uppdatera
    </button>
  );
}
