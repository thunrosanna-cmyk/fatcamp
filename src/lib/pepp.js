// Pepp! Glada meddelanden för varje läge. Aldrig skuld, alltid heja.
const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
const daySeed = () => Math.floor(Date.now() / 86400000);

const MORNING = [
  'Ny dag. Nu fan kör vi! ☀️🔥',
  'Upp och hoppa. Dagen är din! 💪',
  'Kaffe. Fokus. Kör! ☕',
  'Ingen snooze på målen. Kör! ⏰🔥',
];
const NOT_LOGGED = [
  'Inget loggat än. In med det, nu! 🥗',
  'Logga maten. 30 sek. Kör! ⏱️',
  'Hallå! Vad har du ätit? In med det! 🔥',
  'Chokladbiten räknas också. Logga och kör! 🍫',
];
const ON_TRACK = [
  'Fan vad bra du är! 🔥',
  'Helt på banan. Kör hårt! 💪',
  'Snygg du kommer bli! 😍',
  'Ingen stoppar dig nu. 💅',
  'MASKIN! Fortsätt! 🚀',
  'Maj, se upp. Hon kommer! 💥',
];
const OVER = [
  'Lite över? Skit i det. Imorgon kör vi! 💪',
  'En dag är ingenting. Veckan räknas. Kör! 🔥',
  'Du loggade ändå. Det är styrka! 🏆',
  'Över idag? Ta en promenad och kör vidare! 🚶\u200d♀️',
];
const WORKOUT_BEHIND = [
  'Veckan är inte slut. Upp och kör! 🏋️\u200d♀️',
  'Gymmet väntar. Nu fan kör vi! 🔥',
  'Inga ursäkter idag. Kör! 💥',
  '20 minuter räcker. Gå nu! 💪',
];
const WORKOUT_DONE = [
  'VECKOMÅLET KLART! Fan vad stark du är! 🔥',
  'Alla pass klara. Kolla spegeln, snygging! 📸',
  'Ostoppbar. Punkt. 👑',
  'Veckan är din. Allt nu är bonus! 💥',
];
const WEIGHT_DOWN = [
  'NERÅT! Fan vad bra! 📉🔥',
  'Snygg du kommer bli! 😍',
  'Siffran rör sig. Kör vidare! 💪',
];
const WEIGHT_UP = [
  'Vågen svajar. Skit i den, trenden räknas. Kör! 💪',
  'Vatten och salt, inget annat. Kör vidare! 🔥',
];
const PROTEIN = [
  (g) => `${g} g protein kvar. Kyckling, kvarg, ägg. In med det! 🍗`,
  (g) => `Proteinet släpar! ${g} g kvar. Musklerna skriker! 💪`,
  (g) => `Protein före allt. ${g} g kvar idag. Kör! 🥚`,
  (g) => `Mätt och stark = protein. ${g} g kvar, fixa det! 🍗🔥`,
];
const PROTEIN_DONE = [
  'Proteinmålet KLART! Musklerna jublar! 💪🔥',
  'Protein i mål. Maskin! 🍗👑',
];
const STREAK = (n) => `${n} dagar i rad! Nu fan kör vi! 🔥`;

export const pepp = {
  morning: (s = daySeed()) => pick(MORNING, s),
  notLogged: (s = daySeed()) => pick(NOT_LOGGED, s),
  onTrack: (s = daySeed()) => pick(ON_TRACK, s),
  over: (s = daySeed()) => pick(OVER, s),
  workoutBehind: (s = daySeed()) => pick(WORKOUT_BEHIND, s),
  workoutDone: (s = daySeed()) => pick(WORKOUT_DONE, s),
  weightDown: (s = daySeed()) => pick(WEIGHT_DOWN, s),
  weightUp: (s = daySeed()) => pick(WEIGHT_UP, s),
  protein: (g, s = daySeed()) => pick(PROTEIN, s)(g),
  proteinDone: (s = daySeed()) => pick(PROTEIN_DONE, s),
  streak: STREAK,
};

export const CONFETTI_WORDS = [
  'Fan vad bra! 🔥', 'WOW!', 'Snygging! 😍', 'Maskin! 💪', 'Ostoppbar!', 'Queen! 👑',
  'Kaxigt! 💅', 'Grymt!', 'Yes queen!', 'Du äger! 🚀',
];

export const FOOD_LOGGED = [
  'Loggat! Fan vad disciplinerad du är! 🔥', 'Ärlig OCH snygg? Orättvist! 😍', 'Kontroll-queen! 👑',
  'WOW, du är ju proffs på det här! 💅', 'Snyggt! Kroppen tackar dig! 💪', 'Hell yeah, du äger dagen! 🚀',
];
export const WORKOUT_LOGGED = [
  'PASS KLART! Fan vad stark du är! 💪', 'Svettig och snygg! Snygg du kommer bli! 😍', 'Maskin-läge: PÅ! 🔥',
  'WOW! Gymmet borde betala DIG! 💥', 'Benen darrar, men attityden? Stenhård! 👑',
];
export const WATER_GLASS = [
  'Glas 1! Hydrerad och het! 💧🔥', 'Glas 2! Halvvägs, du glöder! ✨', 'Glas 3! Huden tackar dig, snygging! 😍',
];
export const WATER_DONE = 'EN LITER! HELL YEAHHH! 🎆💧';
