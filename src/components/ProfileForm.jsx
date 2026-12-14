import { useState } from 'react';
import { ACTIVITY, GOAL_DATE_DEFAULT, calorieTarget } from '../lib/calc';
import { NumberInput } from './ui';

export default function ProfileForm({ profile, onSave, intro, saveLabel = 'Spara' }) {
  const [p, setP] = useState({
    name: '', sex: 'kvinna', age: '', heightCm: '', startWeight: '', goalWeight: '',
    goalDate: GOAL_DATE_DEFAULT, activity: 1.375, workoutGoal: 3, shareWeight: false,
    ...profile,
  });
  const f = (k) => (v) => setP((x) => ({ ...x, [k]: v }));
  const num = (v) => Number(String(v).replace(',', '.'));
  const valid = p.name && num(p.age) > 0 && num(p.heightCm) > 100 && num(p.startWeight) > 30 && num(p.goalWeight) > 30;
  const clean = {
    ...p, age: num(p.age), heightCm: num(p.heightCm), startWeight: num(p.startWeight),
    goalWeight: num(p.goalWeight), activity: num(p.activity), workoutGoal: num(p.workoutGoal),
  };
  const preview = valid ? calorieTarget(clean, clean.startWeight) : null;

  return (
    <form className="profile-form" onSubmit={(e) => { e.preventDefault(); if (valid) onSave(clean); }}>
      {intro}
      <label>Namn<input value={p.name} onChange={(e) => f('name')(e.target.value)} required /></label>
      <div className="row2">
        <label>Kön
          <select value={p.sex} onChange={(e) => f('sex')(e.target.value)}>
            <option value="kvinna">Kvinna</option><option value="man">Man</option>
          </select>
        </label>
        <label>Ålder<NumberInput value={p.age} onChange={f('age')} /></label>
      </div>
      <div className="row2">
        <label>Längd (cm)<NumberInput value={p.heightCm} onChange={f('heightCm')} /></label>
        <label>Träningspass/vecka<NumberInput value={p.workoutGoal} onChange={f('workoutGoal')} /></label>
      </div>
      <div className="row2">
        <label>Vikt nu (kg)<NumberInput value={p.startWeight} onChange={f('startWeight')} /></label>
        <label>Målvikt (kg)<NumberInput value={p.goalWeight} onChange={f('goalWeight')} /></label>
      </div>
      <label>Klart till<input type="date" value={p.goalDate} onChange={(e) => f('goalDate')(e.target.value)} /></label>
      <label>Vardagsaktivitet
        <select value={p.activity} onChange={(e) => f('activity')(e.target.value)}>
          {ACTIVITY.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select>
      </label>
      <label>Proteinmål per dag (g, lämna tomt för förslag)<NumberInput value={p.proteinGoal || ''} onChange={f('proteinGoal')} placeholder={valid ? String(Math.round((num(p.goalWeight) * 1.6) / 5) * 5) : 'g'} /></label>
      <details className="goal-measures">
        <summary>📏 Mål för mått (valfritt)</summary>
        <div className="row3">
          <label>Midja<NumberInput value={p.goal_waist || ''} onChange={f('goal_waist')} placeholder="cm" /></label>
          <label>Rumpa<NumberInput value={p.goal_hip || ''} onChange={f('goal_hip')} placeholder="cm" /></label>
          <label>Lår<NumberInput value={p.goal_thigh || ''} onChange={f('goal_thigh')} placeholder="cm" /></label>
        </div>
      </details>
      <label className="check">
        <input type="checkbox" checked={p.shareWeight} onChange={(e) => f('shareWeight')(e.target.checked)} />
        Visa min exakta vikt för kompisen (annars syns bara kilo kvar och framsteg)
      </label>
      {preview && (
        <div className="preview">
          Ditt dagliga mål blir ca <b>{preview.target} kcal</b>, vilket ger runt <b>{preview.weeklyLossKg} kg/vecka</b>.
          {preview.deficit >= 1000 && <> Vi har satt ett tak så det blir hållbart. Träning visas som bonus, du håller kalorierna ändå! 💪</>}
        </div>
      )}
      <button className="btn big" disabled={!valid}>{saveLabel}</button>
    </form>
  );
}
