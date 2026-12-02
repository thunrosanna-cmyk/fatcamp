// Rosannas gymprogram. Egna program sparas i profilen.
const img = (k, i) => `ex/${k}-${i}.jpg`;

export const BUILTIN_PROGRAMS = [
  {
    id: 'overkropp', name: 'Överkropp · rygg och mage', emoji: '💪', minutes: 50,
    sub: 'Ca 45–50 min · maskiner, kabel och matta',
    exercises: [
      { name: 'Latsdrag', sets: '3 × 8–12', gear: 'Kabel', tip: 'Dra stången mot övre bröstet. Håll överkroppen stilla.', weight: 'Testa 15–20 kg', img: img('overkropp', 1) },
      { name: 'Sittande rodd', sets: '3 × 10–12', gear: 'Kabel', tip: 'Dra handtaget mot magen och släpp fram lugnt.', weight: 'Testa 15–20 kg', img: img('overkropp', 2) },
      { name: 'Face pull', sets: '3 × 12–15', gear: 'Kabel', tip: 'Dra repets ändar mot öronen med armbågarna högt.', weight: 'Testa 5–7,5 kg', img: img('overkropp', 3) },
      { name: 'Bröstpress', sets: '3 × 8–12', gear: 'Maskin', tip: 'Ställ sitsen så att handtagen börjar i brösthöjd.', weight: 'Testa 10–15 kg', img: img('overkropp', 4) },
      { name: 'Dead bug', sets: '3 × 6–10 per sida', gear: 'Matta', tip: 'Sänk motsatt arm och ben långsamt. Håll ländryggen mot mattan.', weight: 'Kroppsvikt', img: img('overkropp', 5) },
      { name: 'Pallofpress', sets: '3 × 8–12 per sida', gear: 'Kabel', tip: 'Stå med sidan mot kabeln. Pressa fram utan att vrida kroppen.', weight: 'Testa 2,5–5 kg', img: img('overkropp', 6) },
    ],
    notes: ['Värm upp 5 min och gör ett lätt set i latsdraget.', 'Vila 60–90 sek mellan styrkeseten och 30–60 sek mellan magseten.', 'Sikta på att ha 2–3 repetitioner kvar när setet är klart.'],
  },
  {
    id: 'ben', name: 'Ben och kondition', emoji: '🍑', minutes: 60,
    sub: '60 min · 25 min kondition + 35 min ben',
    exercises: [
      { name: 'Trappmaskin', sets: '5 min i jämnt tempo', gear: '00–05 min', tip: 'Börja lugnt och öka tempot efter första minuten.', weight: '', img: img('ben', 1) },
      { name: 'Löpband', sets: '20 min totalt', gear: '05–25 min', tip: '3 min gång → 15 min rask gång eller jogg → 2 min lugnt.', weight: '', img: img('ben', 2) },
      { name: 'Benpress', sets: '3 × 8–12', gear: '25–34 min', tip: 'Håll hela foten mot plattan. Låt knäna följa tårna.', weight: 'Tom släde eller 10–20 kg på viktmagasinet', img: img('ben', 3) },
      { name: 'Rumänska marklyft', sets: '3 × 8–12', gear: 'Hantlar · 34–43 min', tip: 'Skjut höfterna bakåt och håll hantlarna nära benen.', weight: 'Testa 6 kg per hantel', img: img('ben', 4) },
      { name: 'Lårcurl', sets: '3 × 10–15', gear: 'Maskin · 43–51 min', tip: 'Böj knäna och bromsa på vägen tillbaka.', weight: 'Testa 10–15 kg', img: img('ben', 5) },
      { name: 'Bakåtutfall', sets: '3 × 8 per ben', gear: 'Hantlar · 51–60 min', tip: 'Kliv bakåt och tryck dig upp genom främre foten.', weight: 'Testa kroppsvikt eller 3 kg per hantel', img: img('ben', 6) },
    ],
    notes: ['Tidsblocken för benen inkluderar vila och byte av station.', 'Vila 60–90 sek mellan seten. Börja första benövningen lätt.', 'Välj en vikt som lämnar ungefär två repetitioner kvar.'],
  },
];
