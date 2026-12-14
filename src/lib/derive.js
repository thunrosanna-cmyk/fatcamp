// Räknar ut dagens läge för en användare
import { calorieTarget, todayStr, weekStart, stepsKcal, proteinGoal } from './calc';
import { latestWeight, onDate } from './store';
import { pepp } from './pepp';

export function dayStats(entries, profile, date = todayStr()) {
  const weight = latestWeight(entries, profile);
  const t = calorieTarget(profile, weight, date);
  const foods = onDate(entries, 'food', date);
  const eaten = foods.reduce((s, e) => s + (Number(e.data.kcal) || 0), 0);
  const protein = foods.reduce((s, e) => s + (Number(e.data.protein) || 0), 0);
  const workouts = onDate(entries, 'workout', date);
  const steps = onDate(entries, 'steps', date)[0]?.data.steps || 0;
  const stepBonus = stepsKcal(Math.max(0, steps - 5000), weight || 70);
  const burned = workouts.reduce((s, e) => s + (Number(e.data.kcal) || 0), 0) + stepBonus;
  const target = t?.target || 0;
  return { weight, t, foods, eaten, protein, proteinGoal: proteinGoal(profile), workouts, steps, stepBonus, burned, target, remaining: target - eaten };  // träning räknas inte in, bara bonus
}

export function weekWorkouts(entries, date = todayStr()) {
  const ws = weekStart(date);
  const all = entries.filter((e) => e.kind === 'workout' && e.date >= ws && e.date <= date);
  return { all, goalCount: all.filter((e) => e.data.countsAsGoal).length };
}

export function streak(entries, date = todayStr()) {
  const days = new Set(entries.filter((e) => e.kind === 'food' || e.kind === 'dayoff').map((e) => e.date));
  const d = new Date(date + 'T12:00:00');
  if (!days.has(date)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(todayStr(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function headline(entries, profile, now = new Date()) {
  const date = todayStr(now);
  const s = dayStats(entries, profile, date);
  const w = weekWorkouts(entries, date);
  const goal = profile.workoutGoal || 0;
  const dow = (now.getDay() + 6) % 7; // 0 = måndag
  const hour = now.getHours();
  const st = streak(entries, date);
  const out = [];
  if (!s.foods.length) out.push({ tone: hour < 10 ? 'sun' : 'nudge', text: hour < 10 ? pepp.morning() : pepp.notLogged() });
  else if (s.remaining < -150) out.push({ tone: 'love', text: pepp.over() });
  else out.push({ tone: 'win', text: pepp.onTrack() });
  // Protein först: pusha om man ligger efter dagens takt
  const pace = hour < 10 ? 0.15 : hour < 14 ? 0.35 : hour < 18 ? 0.6 : 0.85;
  if (s.foods.length && s.protein < s.proteinGoal * pace) out.unshift({ tone: 'nudge', text: pepp.protein(s.proteinGoal - s.protein) });
  else if (s.protein >= s.proteinGoal) out.push({ tone: 'fire', text: pepp.proteinDone() });
  if (st >= 2) out.push({ tone: 'fire', text: pepp.streak(st) });
  if (goal) {
    // "veckomålet klart" visas redan i Veckans pass-kortet
    if (dow >= 3 && goal - w.goalCount >= 7 - dow - 1) out.push({ tone: 'nudge', text: `${pepp.workoutBehind()} ${goal - w.goalCount} pass kvar den här veckan.` });
  }
  return out;
}

// Dagens "ringar". Funkar utan Apple Watch: då räknas rörelse från steg + loggade pass,
// och träningsminuter från passen i appen.
export function healthDay(entries, profile, date = todayStr()) {
  const s = dayStats(entries, profile, date);
  const h = onDate(entries, 'health', date)[0]?.data || {};
  const workoutKcal = s.workouts.reduce((a, e) => a + (Number(e.data.kcal) || 0), 0);
  const workoutMin = s.workouts.reduce((a, e) => a + (Number(e.data.minutes) || 0), 0);
  const move = h.move != null ? Math.max(h.move, workoutKcal) : workoutKcal + stepsKcal(s.steps, s.weight || 70);
  const exercise = Math.max(h.exercise || 0, workoutMin);
  return {
    move, exercise, steps: s.steps, stand: h.stand, sleep: h.sleep, distance: h.distance, flights: h.flights,
    hasWatchData: h.exercise != null,
    moveGoal: Number(profile.moveGoal) || 400, exerciseGoal: Number(profile.exerciseGoal) || 30, stepGoal: Number(profile.stepGoal) || 10000,
  };
}

export function weekMove(entries, profile, date = todayStr()) {
  const d = new Date(weekStart(date) + 'T12:00:00');
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    const ds = todayStr(d);
    if (ds > date) break;
    sum += healthDay(entries, profile, ds).move;
    d.setDate(d.getDate() + 1);
  }
  return Math.round(sum);
}
