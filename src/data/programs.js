// Rosannas gymprogram. Egna program sparas i profilen.
const img = (k, i) => `ex/${k}-${i}.jpg`;

export const BUILTIN_PROGRAMS = [
  {
    id: 'overkropp', kind: 'styrka', name: 'Överkropp · rygg och mage', emoji: '💪', minutes: 50,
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
    id: 'ben', kind: 'mix', name: 'Ben och kondition', emoji: '🍑', minutes: 60,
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
  {
    id: 'mix1', kind: 'mix', name: 'Mix 45 · helkropp + löpning', emoji: '🔥', minutes: 45,
    sub: '45 min · minst 2 km löpning + styrka i hela kroppen',
    exercises: [
      { name: 'Löpband: jogga minst 2 km', sets: 'Ca 15 min', gear: '00–15 min', tip: '3 min rask gång som uppvärmning, sen jogga tills du passerat 2 km. Gå om du måste, men kör klart!', weight: '' },
      { name: 'Benpress', sets: '3 × 10–12', gear: 'Maskin · 15–22 min', tip: 'Hela foten mot plattan, knäna följer tårna.', weight: 'Testa 10–20 kg', img: img('ben', 3) },
      { name: 'Latsdrag', sets: '3 × 10–12', gear: 'Kabel · 22–29 min', tip: 'Dra stången mot övre bröstet, håll överkroppen still.', weight: 'Testa 15–20 kg', img: img('overkropp', 1) },
      { name: 'Goblet squat', sets: '3 × 12', gear: 'Hantel · 29–35 min', tip: 'Håll hanteln mot bröstet och sätt dig djupt.', weight: 'Testa 8–10 kg' },
      { name: 'Bröstpress', sets: '3 × 10–12', gear: 'Maskin · 35–41 min', tip: 'Handtagen i brösthöjd, pressa ut lugnt.', weight: 'Testa 10–15 kg', img: img('overkropp', 4) },
      { name: 'Planka', sets: '3 × 30 sek', gear: 'Matta · 41–45 min', tip: 'Spänn magen och rumpan, rak linje från huvud till häl.', weight: 'Kroppsvikt' },
    ],
    notes: ['Löpningen först medan benen är pigga.', 'Vila 45–60 sek mellan styrkeseten.', 'Har du bara tid för en sak: spring 2 km, det räknas!'],
  },
  {
    id: 'mix2', kind: 'mix', name: 'Mix 45 · rumpa, rygg + löpning', emoji: '⚡', minutes: 45,
    sub: '45 min · styrka, sen minst 2 km löpning med fartökningar',
    exercises: [
      { name: 'Rumänska marklyft', sets: '3 × 10', gear: 'Hantlar · 00–07 min', tip: 'Skjut höfterna bakåt, hantlarna nära benen.', weight: 'Testa 6–8 kg per hantel', img: img('ben', 4) },
      { name: 'Sittande rodd', sets: '3 × 10–12', gear: 'Kabel · 07–14 min', tip: 'Dra mot magen, släpp fram lugnt.', weight: 'Testa 15–20 kg', img: img('overkropp', 2) },
      { name: 'Bakåtutfall', sets: '3 × 8 per ben', gear: 'Hantlar · 14–21 min', tip: 'Kliv bakåt och tryck upp genom främre foten.', weight: 'Testa 3–5 kg per hantel', img: img('ben', 6) },
      { name: 'Höftlyft', sets: '3 × 12', gear: 'Matta/bänk · 21–27 min', tip: 'Kläm rumpan i toppen och håll en sekund.', weight: 'Testa 10 kg på höften' },
      { name: 'Löpband: jogga minst 2 km', sets: 'Ca 15 min', gear: '27–42 min', tip: 'Jogga lugnt, och kör 30 sek snabbare varannan minut. Minst 2 km!', weight: '' },
      { name: 'Stretch och nedvarvning', sets: '3 min', gear: '42–45 min', tip: 'Lår, höfter och vader. Andas lugnt.', weight: '' },
    ],
    notes: ['Styrkan först, sen springer du ut resten.', 'Vila 45–60 sek mellan seten.', 'Har du bara tid för en sak: spring 2 km, det räknas!'],
  },
  {
    id: 'styrka1', kind: 'styrka', name: 'Styrka 45 · ben och rumpa', emoji: '🍑', minutes: 45,
    sub: '45 min · bara styrka, maskiner och hantlar',
    exercises: [
      { name: 'Benpress', sets: '4 × 10', gear: 'Maskin', tip: 'Hela foten mot plattan, knäna följer tårna.', weight: 'Testa 15–25 kg', img: img('ben', 3) },
      { name: 'Rumänska marklyft', sets: '3 × 10', gear: 'Hantlar', tip: 'Skjut höfterna bakåt, hantlarna nära benen.', weight: 'Testa 8 kg per hantel', img: img('ben', 4) },
      { name: 'Höftlyft', sets: '3 × 12', gear: 'Bänk + hantel', tip: 'Kläm rumpan i toppen och håll en sekund.', weight: 'Testa 10–15 kg' },
      { name: 'Lårcurl', sets: '3 × 12', gear: 'Maskin', tip: 'Böj knäna och bromsa på vägen tillbaka.', weight: 'Testa 10–15 kg', img: img('ben', 5) },
      { name: 'Bakåtutfall', sets: '3 × 8 per ben', gear: 'Hantlar', tip: 'Kliv bakåt och tryck upp genom främre foten.', weight: 'Testa 4–6 kg per hantel', img: img('ben', 6) },
      { name: 'Goblet squat', sets: '3 × 12', gear: 'Hantel', tip: 'Håll hanteln mot bröstet och sätt dig djupt.', weight: 'Testa 10 kg' },
    ],
    notes: ['Värm upp 5 min på cykel eller trappmaskin.', 'Vila 60–90 sek mellan seten.', 'Lämna ca 2 reps kvar i varje set.'],
  },
];

// Hemmaträning med hantlar och matta. Två på 15 min, två på 30 min.
export const HOME_PROGRAMS = [
  {
    id: 'hem15-helkropp', home: true, name: 'Snabb helkropp 15', emoji: '⚡', minutes: 15,
    sub: '15 min · hantlar + matta · 3 varv',
    exercises: [
      { name: 'Uppvärmning: jumping jacks + armcirklar', sets: '2 min', gear: 'Ingen utrustning', tip: 'Kör lugnt första minuten, öka sen.', weight: '' },
      { name: 'Goblet squat', sets: '3 varv × 12', gear: 'En hantel', tip: 'Håll hanteln mot bröstet, sitt ner bakåt som på en stol.', weight: 'Testa 6–8 kg' },
      { name: 'Armhävningar (på knä går bra)', sets: '3 varv × 8–10', gear: 'Matta', tip: 'Rak kropp från knä/fötter till huvud. Bröstet mot golvet.', weight: 'Kroppsvikt' },
      { name: 'Hantelrodd med böjd rygg', sets: '3 varv × 12', gear: 'Två hantlar', tip: 'Fäll fram överkroppen med rak rygg, dra hantlarna mot naveln.', weight: 'Testa 4–6 kg per hantel' },
      { name: 'Höftlyft (glute bridge)', sets: '3 varv × 15', gear: 'Matta + hantel på höften', tip: 'Tryck genom hälarna och kläm rumpan i toppen 🍑', weight: 'Testa 6–8 kg' },
      { name: 'Planka', sets: '3 varv × 30 sek', gear: 'Matta', tip: 'Spänn magen, rumpan i linje med axlarna.', weight: 'Kroppsvikt' },
    ],
    notes: ['Kör övningarna i rad som ett varv, vila 30–45 sek, och kör 3 varv.', 'Bocka av en övning när du kört alla tre varven.'],
  },
  {
    id: 'hem15-rumpa', home: true, name: 'Rumpa och mage 15', emoji: '🍑', minutes: 15,
    sub: '15 min · hantlar + matta · intervaller 40/20',
    exercises: [
      { name: 'Uppvärmning: höga knän + bensvingar', sets: '2 min', gear: 'Ingen utrustning', tip: 'Få igång pulsen och höfterna.', weight: '' },
      { name: 'Sumo squat', sets: '2 varv × 40 sek', gear: 'En hantel', tip: 'Brett ben, tårna utåt, hanteln hänger mellan benen.', weight: 'Testa 8 kg' },
      { name: 'Bakåtutfall, växelvis', sets: '2 varv × 40 sek', gear: 'Två hantlar', tip: 'Stort kliv bakåt, främre knät över foten.', weight: 'Testa 3–4 kg per hantel' },
      { name: 'Höftlyft på ett ben', sets: '2 varv × 40 sek (byt ben andra varvet)', gear: 'Matta', tip: 'Håll höften rak, kläm rumpan i toppen.', weight: 'Kroppsvikt' },
      { name: 'Dead bug', sets: '2 varv × 40 sek', gear: 'Matta', tip: 'Ländryggen mot mattan hela tiden. Långsamt!', weight: 'Kroppsvikt' },
      { name: 'Russian twist', sets: '2 varv × 40 sek', gear: 'Matta + en hantel', tip: 'Luta bakåt med rak rygg, vrid hanteln sida till sida.', weight: 'Testa 3–4 kg' },
    ],
    notes: ['Jobba 40 sek, vila 20 sek, nästa övning. Kör hela listan 2 gånger.', 'Ta i! Det är bara 15 minuter 🔥'],
  },
  {
    id: 'hem15-ben', home: true, name: 'Ben och rumpa 15', emoji: '🦵', minutes: 15,
    sub: '15 min · hantlar + matta · 2 varv',
    exercises: [
      { name: 'Uppvärmning: höga knän + bensvingar', sets: '2 min', gear: 'Ingen utrustning', tip: 'Väck benen och höfterna.', weight: '' },
      { name: 'Goblet squat', sets: '2 varv × 15', gear: 'En hantel', tip: 'Sitt djupt, tryck upp genom hälarna.', weight: 'Testa 8–10 kg' },
      { name: 'Rumänska marklyft', sets: '2 varv × 12', gear: 'Två hantlar', tip: 'Höften bakåt, känn sträcket bak i låren. Rak rygg!', weight: 'Testa 6–8 kg per hantel' },
      { name: 'Bakåtutfall, växelvis', sets: '2 varv × 10 per ben', gear: 'Två hantlar', tip: 'Stort kliv bakåt, tryck upp genom främre hälen.', weight: 'Testa 4 kg per hantel' },
      { name: 'Sumo squat med paus nere', sets: '2 varv × 12', gear: 'En hantel', tip: 'Brett ben, håll 2 sek längst ner. Det ska bränna 🔥', weight: 'Testa 8–10 kg' },
      { name: 'Höftlyft med hantel', sets: '2 varv × 15', gear: 'Matta + hantel', tip: 'Kläm rumpan i toppen och håll 1 sek 🍑', weight: 'Testa 8–10 kg' },
      { name: 'Höftlyft på ett ben', sets: '2 varv × 10 per ben', gear: 'Matta', tip: 'Håll höften rak, lyft genom hälen.', weight: 'Kroppsvikt' },
      { name: 'Stretch: lår och rumpa', sets: '1 min', gear: 'Matta', tip: 'Andas lugnt. Du är grym!', weight: '' },
    ],
    notes: ['Kör övningarna i rad, vila 30 sek mellan och 1 min mellan varven.', 'Benen ska skaka efteråt. Då har du gjort rätt 😅'],
  },
  {
    id: 'hem30-styrka', home: true, name: 'Helkroppsstyrka 30', emoji: '💪', minutes: 30,
    sub: '30 min · hantlar + matta · 3 set per övning',
    exercises: [
      { name: 'Uppvärmning: marsch, armcirklar, knäböj utan vikt', sets: '4 min', gear: 'Ingen utrustning', tip: 'Värm upp leder och puls.', weight: '' },
      { name: 'Goblet squat', sets: '3 × 12', gear: 'En hantel', tip: 'Djupt och kontrollerat, bröstet upp.', weight: 'Testa 8–10 kg' },
      { name: 'Rumänska marklyft', sets: '3 × 10', gear: 'Två hantlar', tip: 'Skjut höften bakåt, hantlarna nära benen, rak rygg.', weight: 'Testa 6 kg per hantel' },
      { name: 'Axelpress stående', sets: '3 × 10', gear: 'Två hantlar', tip: 'Pressa rakt upp, spänn magen så du inte svankar.', weight: 'Testa 3–5 kg per hantel' },
      { name: 'Hantelrodd, ett arm i taget', sets: '3 × 10 per arm', gear: 'En hantel + stol/soffa', tip: 'Stöd handen mot stolen, dra hanteln mot höften.', weight: 'Testa 6–8 kg' },
      { name: 'Armhävningar', sets: '3 × 8–12', gear: 'Matta', tip: 'På knä eller tår, bröstet hela vägen ner.', weight: 'Kroppsvikt' },
      { name: 'Planka med axelklapp', sets: '3 × 30 sek', gear: 'Matta', tip: 'Klappa motsatt axel utan att höften vickar.', weight: 'Kroppsvikt' },
      { name: 'Stretch', sets: '3 min', gear: 'Matta', tip: 'Lår, rumpa, bröst och axlar. Andas lugnt.', weight: '' },
    ],
    notes: ['Vila 45–60 sek mellan seten.', 'Välj vikter där de sista 2 repetitionerna är tunga.'],
  },
  {
    id: 'hem30-svett', home: true, name: 'Svettig kondis + rumpa 30', emoji: '🔥', minutes: 30,
    sub: '30 min · hantlar + matta · 4 varv intervaller',
    exercises: [
      { name: 'Uppvärmning: jogga på stället + höga knän', sets: '3 min', gear: 'Ingen utrustning', tip: 'Upp med pulsen!', weight: '' },
      { name: 'Thrusters (knäböj + press)', sets: '4 varv × 40 sek', gear: 'Två hantlar', tip: 'Knäböj, och pressa hantlarna upp när du reser dig.', weight: 'Testa 3–4 kg per hantel' },
      { name: 'Utfall framåt, växelvis', sets: '4 varv × 40 sek', gear: 'Två hantlar', tip: 'Långt kliv, tryck tillbaka genom hälen.', weight: 'Testa 3–4 kg per hantel' },
      { name: 'Mountain climbers', sets: '4 varv × 30 sek', gear: 'Matta', tip: 'Snabba knän mot bröstet, höften låg.', weight: 'Kroppsvikt' },
      { name: 'Höftlyft med hantel', sets: '4 varv × 40 sek', gear: 'Matta + hantel', tip: 'Paus och kläm i toppen varje gång 🍑', weight: 'Testa 8–10 kg' },
      { name: 'Squat jumps (eller snabba knäböj)', sets: '4 varv × 30 sek', gear: 'Ingen utrustning', tip: 'Landa mjukt. Hoppa över hoppet om grannarna klagar 😅', weight: 'Kroppsvikt' },
      { name: 'Nedvarvning + stretch', sets: '3 min', gear: 'Matta', tip: 'Gå runt, andas, stretcha lår och rumpa.', weight: '' },
    ],
    notes: ['Jobba på tiden, vila 15–20 sek mellan övningar och 1 min mellan varven.', 'Det ska kännas! Svettig selfie efteråt = obligatoriskt 💦'],
  },
];
