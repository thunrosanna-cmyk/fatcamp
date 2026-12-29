// Veckoupplägg per aktivitet, t.ex. fotboll 3 + gym/hemma 2 i veckan.
export const PLAN_ACTS = [
  { id: 'gym', label: 'Gym eller hemma', emoji: '💪', types: ['gym', 'hemma'] },
  { id: 'fotboll', label: 'Fotboll', emoji: '⚽', types: ['fotboll'] },
  { id: 'löpning', label: 'Löpning', emoji: '🏃', types: ['löpning', 'intervaller'] },
  { id: 'promenad', label: 'Promenad', emoji: '🚶', types: ['promenad'] },
  { id: 'annat', label: 'Annat (padel, dans, simning…)', emoji: '✨', types: ['padel', 'dans', 'simning', 'cykel', 'yoga', 'taichi', 'annat'] },
];
export const planTotal = (plan = {}) => Object.values(plan).reduce((s, n) => s + (Number(n) || 0), 0);
// Hur det går per aktivitet den här veckan
export function planProgress(plan, workouts) {
  if (!plan || !planTotal(plan)) return [];
  return PLAN_ACTS.filter((a) => plan[a.id] > 0).map((a) => ({
    ...a, n: plan[a.id], done: workouts.filter((e) => a.types.includes(e.data.type)).length,
  }));
}
