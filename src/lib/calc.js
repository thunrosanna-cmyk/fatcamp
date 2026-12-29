// Datum- och kaloriberäkningar
export const GOAL_DATE_DEFAULT = '2027-05-31';
export const KCAL_PER_KG = 7700;

export const todayStr = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};

export const daysBetween = (a, b) =>
  Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);

// Måndag i veckan som innehåller datumet
export const weekStart = (dateStr = todayStr()) => {
  const d = new Date(dateStr + 'T12:00:00');
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  return todayStr(d);
};

export const isoWeek = (dateStr = todayStr()) => {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const w1 = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round(((d - w1) / 86400000 - 3 + ((w1.getDay() + 6) % 7)) / 7);
};

export const ACTIVITY = [
  { id: 1.2, label: 'Mest stillasittande' },
  { id: 1.375, label: 'Lite aktiv (1–3 pass/vecka)' },
  { id: 1.55, label: 'Aktiv (3–5 pass/vecka)' },
  { id: 1.725, label: 'Väldigt aktiv' },
];

export function bmr({ sex, age, heightCm, weightKg }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'man' ? base + 5 : base - 161;
}

// Dagligt kalorimål: underhåll minus det underskott som krävs för att nå målet till måldatum,
// med säkra gränser (max 1000 kcal underskott, aldrig under 1200/1500 kcal).
export function calorieTarget(profile, currentWeight, date = todayStr()) {
  if (!profile) return null;
  const w = currentWeight ?? profile.startWeight;
  const maintenance = bmr({ ...profile, weightKg: w }) * Number(profile.activity || 1.375);
  const daysLeft = Math.max(1, daysBetween(date, profile.goalDate || GOAL_DATE_DEFAULT));
  const kgLeft = Math.max(0, w - profile.goalWeight);
  const needed = (kgLeft * KCAL_PER_KG) / daysLeft;
  const deficit = Math.min(1000, needed);
  const floor = profile.sex === 'man' ? 1500 : 1200;
  const auto = Math.max(floor, Math.round((maintenance - deficit) / 10) * 10);
  // Egen justering (t.ex. -200 om man går ner för långsamt). Aldrig under golvet.
  const adjust = Number(profile.kcalAdjust) || 0;
  const target = Math.max(floor, auto + adjust);
  return {
    target,
    auto,
    adjust,
    floor,
    maintenance: Math.round(maintenance),
    deficit: Math.round(maintenance - target),
    daysLeft,
    kgLeft: Math.round(kgLeft * 10) / 10,
    weeklyLossKg: Math.round(((maintenance - target) * 7 / KCAL_PER_KG) * 100) / 100,
  };
}

// Uppskattad förbränning av en aktivitet (MET * vikt * timmar)
export const MET = {
  gym: 5, hemma: 5, promenad: 3.5, löpning: 9, intervaller: 10, cykel: 7, simning: 7, yoga: 3, taichi: 3, dans: 5.5, padel: 6, fotboll: 7, annat: 4.5,
};
export const burnKcal = (type, minutes, weightKg) =>
  Math.round((MET[type] ?? 4.5) * weightKg * (minutes / 60));

// Proteinmål: ca 1,6 g per kg målvikt (bra när man bygger muskler och går ner i vikt)
export const proteinGoal = (p) => Number(p?.proteinGoal) || Math.round(((p?.goalWeight || 65) * 1.6) / 5) * 5;

export const stepsKcal = (steps, weightKg) => Math.round(steps * 0.0005 * weightKg);
