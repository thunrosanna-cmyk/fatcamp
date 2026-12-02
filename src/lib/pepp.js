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
  'Du är ju HELT på banan! 🎯 Fortsätt så!',
  'Snyggt jobbat! Du gör det här så bra. 🌟',
  'Wow, vilken kontroll! Du är en inspiration. 🙌',
  'Precis så här bygger man vanor. Stolt över dig! 💖',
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
  'VECKOMÅLET KLART! 🎉🎉 Du är en maskin!',
  'Alla pass avklarade! Ta en bild i spegeln och var stolt. 📸💪',
  'Mål uppnått! Allt härifrån är bonus. 🌈',
];
const WEIGHT_DOWN = [
  'Neråt! 📉 Hårt arbete lönar sig!',
  'Kolla in den siffran! Du gör framsteg. 🥳',
];
const WEIGHT_UP = [
  'Vikten svajar, det är helt normalt! Vatten, salt och hormoner. Trenden är det som räknas. 💖',
  'Upp en aning? Helt okej, kroppen är inte en rak linje. Vi kör vidare! 🌊',
];
const STREAK = (n) => `${n} dagar i rad med loggning! 🔥 Du är on fire!`;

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

export const CONFETTI_WORDS = ['Grymt!', 'Snyggt!', 'Yes!', 'Kör!', 'Wow!', 'Bra jobbat!', 'Stjärna!'];
