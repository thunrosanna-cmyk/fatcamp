// Pepp! Glada meddelanden för varje läge. Aldrig skuld, alltid heja.
const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
const daySeed = () => Math.floor(Date.now() / 86400000);

const MORNING = [
  'God morgon, superstjärna! ☀️ Idag är en ny chans att vara grym.',
  'Ny dag, nya möjligheter! Du fixar det här. 💪',
  'Rise and shine, queen! 👑 Kroppen tackar dig för varje litet val.',
  'Kaffe i handen, mål i sikte. Kör! ☕✨',
];
const NOT_LOGGED = [
  'Hallå där! 👋 Inget loggat än idag. Det tar 30 sekunder, och du är värd det!',
  'Psst! Maten väntar på att bli registrerad. Ingen dom, bara pepp! 🥗',
  'Du har inte loggat något än, men det är aldrig för sent! Vi kör! 🚀',
  'Kom igen bästa du! Logga det du ätit, även chokladbiten. Ärlighet = superkraft. 🍫💖',
];
const ON_TRACK = [
  'Fan vad bra du är! 🔥 Helt på banan!',
  'WOW. Vilken kontroll! Du är ju sjukt grym. 🙌',
  'Snygg du kommer bli, och snygg du är redan! 😍',
  'Kolla in dig! Ingen stoppar dig nu. 💅',
  'Du är en MASKIN. Fortsätt exakt så här! 🚀',
  'Maj 2027 vet inte vad som väntar. Du kommer krossa! 💥',
];
const OVER = [
  'Lite över idag? Helt okej! En dag förstör ingenting. Imorgon kör vi igen! 💪',
  'Livet ska levas! 🎉 Det är veckan som räknas, inte en dag.',
  'Du loggade ändå, och DET är det viktiga. Ärlighet vinner! 🏆',
  'Över målet, men du är fortfarande en stjärna. Kanske en promenad ikväll? 🚶‍♀️✨',
];
const WORKOUT_BEHIND = [
  'Veckan är inte slut än! Ett pass i taget, du hinner! 🏋️‍♀️',
  'Kroppen längtar efter att röra på sig. Även 20 minuter räknas! 💃',
  'Du är starkare än du tror! Dags för ett pass? 💥',
  'Gymmet saknar dig! (Ja, på riktigt.) 😄',
];
const WORKOUT_DONE = [
  'VECKOMÅLET KLART! 🎉 Fan vad stark du är!',
  'Alla pass klara! Gå och titta dig i spegeln, snygging. 📸💪',
  'Mål uppnått! Du är ju helt ostoppbar. 🔥',
  'Kaxig? Ja. Förtjänat? JA! Veckan är din. 👑',
];
const WEIGHT_DOWN = [
  'NERÅT! 📉 Fan vad bra du är!',
  'Kolla in den siffran! Snygg du kommer bli! 😍',
  'Wow wow wow! Kroppen gör precis som du säger. 💪',
];
const WEIGHT_UP = [
  'Vikten svajar, det är helt normalt! Vatten, salt och hormoner. Trenden är det som räknas. 💖',
  'Upp en aning? Helt okej, kroppen är inte en rak linje. Vi kör vidare! 🌊',
];
const STREAK = (n) => `${n} dagar i rad! 🔥 Ingen kan stoppa dig nu!`;

export const pepp = {
  morning: (s = daySeed()) => pick(MORNING, s),
  notLogged: (s = daySeed()) => pick(NOT_LOGGED, s),
  onTrack: (s = daySeed()) => pick(ON_TRACK, s),
  over: (s = daySeed()) => pick(OVER, s),
  workoutBehind: (s = daySeed()) => pick(WORKOUT_BEHIND, s),
  workoutDone: (s = daySeed()) => pick(WORKOUT_DONE, s),
  weightDown: (s = daySeed()) => pick(WEIGHT_DOWN, s),
  weightUp: (s = daySeed()) => pick(WEIGHT_UP, s),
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
