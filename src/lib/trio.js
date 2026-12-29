// "Vi tre": Rosanna, mamma och Sara. Egen liten grupp där startsidan visar allas vecka.
// Gäster får profile.group = 'vitre' via länken ?join=vitre. Rosanna är alltid med.
export const TRIO = 'vitre';
export const TRIO_URL = 'https://thunrosanna-cmyk.github.io/fatcamp/?join=vitre';

const isHost = (p) => !!p?.goalWeight && /^rosanna\b/i.test((p.name || '').trim());
export const isTrioGuest = (p) => p?.group === TRIO && !isHost(p);
export const inTrio = (p) => isHost(p) || isTrioGuest(p);

// Rosanna först, sen gästerna i bokstavsordning
export const trioIds = (profiles) => Object.keys(profiles).filter((id) => inTrio(profiles[id]))
  .sort((a, b) => isHost(profiles[b]) - isHost(profiles[a]) || (profiles[a].name || '').localeCompare(profiles[b].name || '', 'sv'));

// Gästerna och resten av gänget (Linnea m.fl.) visas inte för varandra
export const canSee = (a, b) => (!isTrioGuest(a) && !isTrioGuest(b)) || (inTrio(a) && inTrio(b));
