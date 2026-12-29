// Träningsgrupper: alla i en grupp ser varandras vecka mån–sön på startsidan.
// Gruppen är en post (kind 'group') hos den som skapade den: { name, invited: [ids], removed: [ids] }.
// Medlemskapet ligger i varje persons egen profil (profile.groups), för man kan bara ändra sin egen rad.
const APP_URL = 'https://thunrosanna-cmyk.github.io/fatcamp/';
export const groupUrl = (id) => `${APP_URL}?grupp=${id}`;
const UUID = /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i;
export const groupIdFrom = (text) => (String(text || '').match(UUID) || [null])[0]?.toLowerCase() || null;

export const findGroup = (s, id) => s.entries.find((e) => e.kind === 'group' && e.id === id);
export const isIn = (s, g, id) => !!s.profiles[id] && (g.userId === id || ((s.profiles[id].groups || []).includes(g.id) && !(g.data.removed || []).includes(id)));
export const groupsOf = (s, id) => s.entries.filter((e) => e.kind === 'group' && isIn(s, e, id)).sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
// Den som skapade gruppen först, sen i bokstavsordning
export const membersOf = (s, g) => Object.keys(s.profiles).filter((id) => isIn(s, g, id))
  .sort((a, b) => (b === g.userId) - (a === g.userId) || (s.profiles[a].name || '').localeCompare(s.profiles[b].name || '', 'sv'));
export const invitesTo = (s, id) => s.entries.filter((e) => e.kind === 'group' && (e.data.invited || []).includes(id) && !isIn(s, e, id) && !(s.profiles[id]?.declined || []).includes(e.id));

// Bara träning (ingen egen vikt/matresa) och med i en grupp: ser och syns bara för sin grupp,
// oavsett om hen kom in via grupplänken eller den gamla familjelänken
export const groupOnly = (s, id) => {
  const p = s.profiles[id];
  return !!p && !p.goalWeight && (!!p.viaGroup || groupsOf(s, id).length > 0);
};
export function canSee(s, a, b) {
  if (a === b) return true;
  if (!groupOnly(s, a) && !groupOnly(s, b)) return true;
  return s.entries.some((e) => e.kind === 'group' && isIn(s, e, a) && isIn(s, e, b));
}
