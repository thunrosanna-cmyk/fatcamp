// Rosannas gymprogram. Egna program sparas i profilen.
const img = (k, i) => `ex/${k}-${i}.jpg`;

export const BUILTIN_PROGRAMS = [
  {
    id: 'gym30', kind: 'mix', name: '30 min på gymmet · helkropp', emoji: '⏱️', minutes: 30,
    sub: '30 min · trappmaskin + armar + ben + mage · efter Madison Appels reel',
    exercises: [
      { name: 'Trappmaskin', sets: '10 min', gear: 'Höj nivån varannan minut', tip: 'Börja lugnt, ett snäpp upp varannan minut. Sista två ska kännas! 🔥', weight: '', img: img('ben', 1) },
      { name: 'Bicepscurl', sets: '3 × 20', gear: 'Armcirkel · två hantlar', tip: 'Kör övning 2–4 i rad, 3 varv. Armbågarna still mot kroppen, curla upp och sänk långsamt.', weight: 'Testa 3–4 kg per hantel' },
      { name: 'Axelpress stående', sets: '3 × 20', gear: 'Armcirkel · två hantlar', tip: 'Pressa rakt upp, spänn magen så du inte svankar.', weight: 'Testa 3–4 kg per hantel' },
      { name: 'Triceps över huvudet', sets: '3 × 20', gear: 'Armcirkel · hantlar', tip: 'Armbågarna pekar uppåt och är still. Sänk bakom huvudet och sträck upp igen.', weight: 'Testa 2–3 kg per hantel' },
      { name: 'Rumänska marklyft', sets: '3 × 15', gear: 'Bencirkel · två hantlar', tip: 'Kör övning 5–7 i rad, 3 varv. Skjut höfterna bakåt, hantlarna nära benen, rak rygg.', weight: 'Testa 6–8 kg per hantel' },
      { name: 'Korsutfall bakåt (curtsy)', sets: '3 × 15', gear: 'Bencirkel · två hantlar', tip: 'Kliv snett bakåt bakom andra benet, som en nigning. Växla ben. Rumpan ska brinna! 🍑', weight: 'Testa 4–6 kg per hantel' },
      { name: 'Squat till axelpress', sets: '3 × 15', gear: 'Bencirkel · två hantlar', tip: 'Hantlarna vid axlarna, sitt djupt och pressa upp dem när du reser dig.', weight: 'Testa 3–4 kg per hantel' },
      { name: 'Russian twist', sets: '50 st', gear: 'Matta + en hantel', tip: 'Luta bakåt med rak rygg och vrid hanteln sida till sida.', weight: 'Testa 3–5 kg' },
      { name: 'Suitcases', sets: '40 st', gear: 'Matta + en lätt hantel', tip: 'Sitt lutad bakåt med fötterna i luften. Dra in knäna, sträck ut benen, upprepa.', weight: 'Testa 1–2 kg eller utan vikt' },
    ],
    notes: ['Armcirkeln: kör de tre armövningarna i rad, 3 varv. Sen bencirkeln på samma sätt. Bocka av när alla varv är klara.', 'Vila så lite du kan, max 30 sek mellan varven, annars spricker 30 minuter.', 'Vikterna är förslag, de står inte i reelen. Nu fan kör vi! 🔥'],
  },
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
  {
    id: 'boxning', kind: 'mix', name: 'Boxning & sparkar', emoji: '🥊', minutes: 45,
    sub: '45 min · säck eller kompis med mittsar · ronder à 2 min',
    exercises: [
      { name: 'Uppvärmning: skuggboxning', sets: '5 min', gear: 'Ingen utrustning', tip: 'Lätt på tå, gardet uppe, slå i luften. Öka tempot sista minuten.', weight: '' },
      { name: 'Jab–cross', sets: '3 ronder × 2 min', gear: 'Säck eller mittsar', tip: 'Rak vänster, rak höger. Vrid höften och foten på höger. Händerna tillbaka till ansiktet!', weight: '' },
      { name: 'Krokar och uppercuts', sets: '3 ronder × 2 min', gear: 'Säck eller mittsar', tip: 'Krok: armbågen i 90°, rotera från höften. Uppercut: underifrån, kraft från benen.', weight: '' },
      { name: 'Frontsparkar', sets: '3 × 10 per ben', gear: 'Säck eller sköld', tip: 'Knät upp först, tryck ut med hälen. Luta dig lite bakåt.', weight: '' },
      { name: 'Rundsparkar', sets: '3 × 10 per ben', gear: 'Säck eller sköld', tip: 'Vrid på stödfoten, träffa med smalbenet. Kraften kommer från höften.', weight: '' },
      { name: 'Knästötar', sets: '3 × 30 sek', gear: 'Säck eller sköld', tip: 'Dra ner säcken mot dig och kör knät upp, växla ben. Snabbt och hårt!', weight: '' },
      { name: 'Kombo: jab–cross–krok–spark', sets: '4 ronder × 2 min', gear: 'Säck eller mittsar', tip: 'Slå hela kombon, andas ut på varje slag. Sista 20 sek: allt du har! 🔥', weight: '' },
      { name: 'Russian twist', sets: '3 × 20', gear: 'Matta', tip: 'Magen som slagkraft. Luta bakåt och vrid sida till sida.', weight: '' },
      { name: 'Stretch', sets: '5 min', gear: 'Matta', tip: 'Axlar, höfter, baksida lår. Du är en fighter! 🥊', weight: '' },
    ],
    notes: ['Vila 1 min mellan ronderna.', 'Med kompis: en håller mittsar/sköld, en slår. Byt efter varje rond.', 'Lindor och handskar skyddar händerna. Slå med knogarna, rak handled!'],
  },
  {
    id: 'core', kind: 'styrka', name: 'Core med viktskiva', emoji: '🔥', minutes: 30,
    sub: '30 min · en viktskiva + matta · 3 varv',
    exercises: [
      { name: 'Knäindrag med viktskiva', sets: '3 × 12', gear: 'Viktskiva + matta', tip: 'Ligg på rygg, skivan rakt upp över bröstet. Dra knäna mot bröstet och sträck ut igen utan att tappa ländryggen från mattan.', weight: 'Testa 5 kg' },
      { name: 'Höftlyft med marsch', sets: '3 × 20 (10 per ben)', gear: 'Viktskiva på höften', tip: 'Håll höften uppe hela tiden och lyft ett knä i taget. Höften får inte sjunka!', weight: 'Testa 10 kg' },
      { name: 'Hälträffar', sets: '3 × 20 (10 per sida)', gear: 'Matta', tip: 'Ligg på rygg med böjda knän, lyft axlarna och nudda hälen sida till sida. Kläm midjan.', weight: 'Kroppsvikt' },
      { name: 'Vrid & press', sets: '3 × 16 (8 per sida)', gear: 'Viktskiva', tip: 'Sitt lutad bakåt, vrid skivan mot ena sidan och pressa den upp när du kommer till mitten.', weight: 'Testa 5 kg' },
      { name: 'Plankrull', sets: '3 × 10 per sida', gear: 'Matta', tip: 'Från planka på underarmar: rulla upp till sidoplanka, tillbaka, andra sidan.', weight: 'Kroppsvikt' },
      { name: 'Plankdrag', sets: '3 × 10 per arm', gear: 'Viktskiva', tip: 'Raka armar i planka, skivan bredvid. Dra den under kroppen till andra sidan utan att vicka på höften.', weight: 'Testa 5 kg' },
      { name: 'Planka med viktskiva', sets: '3 × 30–45 sek', gear: 'Viktskiva på ryggen', tip: 'Be någon lägga skivan på övre ryggen. Spänn allt och andas!', weight: 'Testa 10 kg' },
    ],
    notes: ['Kör övningarna i rad, vila 20–30 sek mellan och 1 min mellan varven.', 'Magen spänd hela tiden. Kvalitet före fart! 🔥'],
  },
];

// Hemmaträning: tre tydliga styrkepass, vart och ett på 15 och 30 min. Ingen cardio.
export const HOME_PROGRAMS = [
  {
    id: 'hem-ben15', home: true, area: 'ben15', name: 'Ben & rumpa · 15 min', emoji: '🍑', minutes: 15,
    sub: '15 min · hantlar + matta · bara styrka',
    exercises: [
      { name: 'Goblet squat', sets: '3 × 12', gear: 'En hantel', tip: 'Hanteln mot bröstet, sitt djupt bakåt, tryck upp genom hälarna.', weight: 'Testa 8–10 kg' },
      { name: 'Rumänska marklyft', sets: '3 × 12', gear: 'Två hantlar', tip: 'Höften bakåt, hantlarna nära benen, rak rygg. Känn baksida lår!', weight: 'Testa 6–8 kg per hantel' },
      { name: 'Bakåtutfall, växelvis', sets: '3 × 10 per ben', gear: 'Två hantlar', tip: 'Stort kliv bakåt, tryck upp genom främre hälen.', weight: 'Testa 4–6 kg per hantel' },
      { name: 'Sumo squat med paus nere', sets: '3 × 12', gear: 'En hantel', tip: 'Brett ben, tårna utåt, håll 2 sek längst ner 🔥', weight: 'Testa 8–10 kg' },
      { name: 'Höftlyft med hantel', sets: '3 × 15', gear: 'Matta + hantel', tip: 'Hanteln på höften, kläm rumpan i toppen och håll 1 sek 🍑', weight: 'Testa 8–10 kg' },
    ],
    notes: ['Kör övningarna i rad, vila 30 sek mellan och 1 min mellan varven. 3 varv.', 'Bara styrka, kondisen tar du på gymmet. Kör! 🔥'],
  },
  {
    id: 'hem-ben30', home: true, area: 'ben30', name: 'Ben & rumpa · 30 min', emoji: '🍑', minutes: 30,
    sub: '30 min · hantlar + matta + band · bara styrka',
    exercises: [
      { name: 'Goblet squat', sets: '4 × 12', gear: 'En hantel', tip: 'Hanteln mot bröstet, sitt djupt bakåt, tryck upp genom hälarna.', weight: 'Testa 8–10 kg' },
      { name: 'Rumänska marklyft', sets: '4 × 12', gear: 'Två hantlar', tip: 'Höften bakåt, hantlarna nära benen, rak rygg. Känn baksida lår!', weight: 'Testa 6–8 kg per hantel' },
      { name: 'Bulgarisk split squat', sets: '3 × 10 per ben', gear: 'Stol/soffa + hantlar', tip: 'Bakre foten på stolen, sjunk rakt ner.', weight: 'Testa 4 kg per hantel' },
      { name: 'Bakåtutfall, växelvis', sets: '3 × 10 per ben', gear: 'Två hantlar', tip: 'Stort kliv bakåt, tryck upp genom främre hälen.', weight: 'Testa 4–6 kg per hantel' },
      { name: 'Sumo squat med paus nere', sets: '3 × 12', gear: 'En hantel', tip: 'Brett ben, tårna utåt, håll 2 sek längst ner 🔥', weight: 'Testa 8–10 kg' },
      { name: 'Höftlyft med hantel', sets: '4 × 15', gear: 'Matta + hantel', tip: 'Hanteln på höften, kläm rumpan i toppen och håll 1 sek 🍑', weight: 'Testa 8–10 kg' },
      { name: 'Krabbgång med band', sets: '3 × 10 steg åt varje håll', gear: 'Gummiband', tip: 'Bandet runt knäna, låg position, håll spänningen.', weight: 'Band' },
      { name: 'Stretch', sets: '3 min', gear: 'Matta', tip: 'Andas lugnt och stretcha det du kört. Du är grym!', weight: '' },
    ],
    notes: ['Kör alla set på en övning innan du går vidare. Vila 45–60 sek mellan set.', 'Öka vikten när sista repsen känns lätt. 💪'],
  },
  {
    id: 'hem-mage15', home: true, area: 'mage15', name: 'Mage & rumpa · 15 min', emoji: '🔥', minutes: 15,
    sub: '15 min · hantel + matta · bara styrka',
    exercises: [
      { name: 'Höftlyft med hantel', sets: '3 × 15', gear: 'Matta + hantel', tip: 'Hanteln på höften, kläm rumpan i toppen och håll 1 sek 🍑', weight: 'Testa 8–10 kg' },
      { name: 'Planka', sets: '3 × 40 sek', gear: 'Matta', tip: 'Armbågar under axlarna, spänn mage och rumpa.', weight: 'Kroppsvikt' },
      { name: 'Höftlyft på ett ben', sets: '3 × 10 per ben', gear: 'Matta', tip: 'Håll höften rak, lyft genom hälen.', weight: 'Kroppsvikt' },
      { name: 'Dead bug', sets: '3 × 10 per sida', gear: 'Matta', tip: 'Ländryggen i mattan hela tiden. Långsamt!', weight: 'Kroppsvikt' },
      { name: 'Fallande ben', sets: '3 × 12', gear: 'Matta', tip: 'Raka ben upp, sänk långsamt utan att svanka.', weight: 'Kroppsvikt' },
    ],
    notes: ['Kör övningarna i rad, vila 30 sek mellan och 1 min mellan varven. 3 varv.', 'Bara styrka, kondisen tar du på gymmet. Kör! 🔥'],
  },
  {
    id: 'hem-mage30', home: true, area: 'mage30', name: 'Mage & rumpa · 30 min', emoji: '🔥', minutes: 30,
    sub: '30 min · hantel + matta + band · bara styrka',
    exercises: [
      { name: 'Sumo squat med paus nere', sets: '3 × 12', gear: 'En hantel', tip: 'Brett ben, tårna utåt, håll 2 sek längst ner 🔥', weight: 'Testa 8–10 kg' },
      { name: 'Höftlyft med hantel', sets: '4 × 15', gear: 'Matta + hantel', tip: 'Hanteln på höften, kläm rumpan i toppen och håll 1 sek 🍑', weight: 'Testa 8–10 kg' },
      { name: 'Höftlyft på ett ben', sets: '3 × 10 per ben', gear: 'Matta', tip: 'Håll höften rak, lyft genom hälen.', weight: 'Kroppsvikt' },
      { name: 'Krabbgång med band', sets: '3 × 10 steg åt varje håll', gear: 'Gummiband', tip: 'Bandet runt knäna, låg position, håll spänningen.', weight: 'Band' },
      { name: 'Planka', sets: '3 × 40 sek', gear: 'Matta', tip: 'Armbågar under axlarna, spänn mage och rumpa.', weight: 'Kroppsvikt' },
      { name: 'Planka med höftdipp', sets: '3 × 10 per sida', gear: 'Matta', tip: 'Vrid höften ner mot golvet, växla sida.', weight: 'Kroppsvikt' },
      { name: 'Russian twist', sets: '3 × 20', gear: 'Matta + en hantel', tip: 'Luta bakåt med rak rygg, vrid hanteln sida till sida.', weight: 'Testa 4–6 kg' },
      { name: 'Båthållning (V-sit)', sets: '3 × 30 sek', gear: 'Matta', tip: 'Rak rygg, benen upp, armarna framåt. Håll!', weight: 'Kroppsvikt' },
      { name: 'Sidoplanka', sets: '3 × 30 sek per sida', gear: 'Matta', tip: 'Armbågen under axeln, lyft höften högt.', weight: 'Kroppsvikt' },
      { name: 'Stretch', sets: '3 min', gear: 'Matta', tip: 'Andas lugnt och stretcha det du kört. Du är grym!', weight: '' },
    ],
    notes: ['Kör alla set på en övning innan du går vidare. Vila 45–60 sek mellan set.', 'Öka vikten när sista repsen känns lätt. 💪'],
  },
  {
    id: 'hem-rygg15', home: true, area: 'rygg15', name: 'Rygg & armar · 15 min', emoji: '💪', minutes: 15,
    sub: '15 min · hantlar + matta · bara styrka',
    exercises: [
      { name: 'Hantelrodd med böjd rygg', sets: '3 × 12', gear: 'Två hantlar', tip: 'Fäll fram med rak rygg, dra hantlarna mot naveln. Kläm skulderbladen.', weight: 'Testa 6–8 kg per hantel' },
      { name: 'Axelpress stående', sets: '3 × 10', gear: 'Två hantlar', tip: 'Pressa rakt upp, spänn magen så du inte svankar.', weight: 'Testa 4–5 kg per hantel' },
      { name: 'Bicepscurl', sets: '3 × 12', gear: 'Två hantlar', tip: 'Armbågarna still mot kroppen, curla upp och sänk långsamt.', weight: 'Testa 4–6 kg per hantel' },
      { name: 'Triceps kickback', sets: '3 × 12 per arm', gear: 'En hantel + stol/soffa', tip: 'Överarmen still längs kroppen, sträck armen bakåt.', weight: 'Testa 3–4 kg' },
      { name: 'Armhävningar (på knä går bra)', sets: '3 × 8–12', gear: 'Matta', tip: 'Rak kropp, bröstet hela vägen ner.', weight: 'Kroppsvikt' },
    ],
    notes: ['Kör övningarna i rad, vila 30 sek mellan och 1 min mellan varven. 3 varv.', 'Bara styrka, kondisen tar du på gymmet. Kör! 🔥'],
  },
  {
    id: 'hem-rygg30', home: true, area: 'rygg30', name: 'Rygg & armar · 30 min', emoji: '💪', minutes: 30,
    sub: '30 min · hantlar + matta · bara styrka',
    exercises: [
      { name: 'Hantelrodd med böjd rygg', sets: '4 × 12', gear: 'Två hantlar', tip: 'Fäll fram med rak rygg, dra hantlarna mot naveln. Kläm skulderbladen.', weight: 'Testa 6–8 kg per hantel' },
      { name: 'Hantelrodd, ett arm i taget', sets: '3 × 10 per arm', gear: 'En hantel + stol/soffa', tip: 'Stöd handen, dra hanteln mot höften.', weight: 'Testa 8–10 kg' },
      { name: 'Axelpress stående', sets: '4 × 10', gear: 'Två hantlar', tip: 'Pressa rakt upp, spänn magen så du inte svankar.', weight: 'Testa 4–5 kg per hantel' },
      { name: 'Sidolyft', sets: '3 × 12', gear: 'Två hantlar', tip: 'Lyft ut åt sidorna till axelhöjd, lätt böjda armar, långsamt ner.', weight: 'Testa 2–3 kg per hantel' },
      { name: 'Bicepscurl', sets: '3 × 12', gear: 'Två hantlar', tip: 'Armbågarna still mot kroppen, curla upp och sänk långsamt.', weight: 'Testa 4–6 kg per hantel' },
      { name: 'Triceps kickback', sets: '3 × 12 per arm', gear: 'En hantel + stol/soffa', tip: 'Överarmen still längs kroppen, sträck armen bakåt.', weight: 'Testa 3–4 kg' },
      { name: 'Armhävningar (på knä går bra)', sets: '3 × 8–12', gear: 'Matta', tip: 'Rak kropp, bröstet hela vägen ner.', weight: 'Kroppsvikt' },
      { name: 'Superman', sets: '3 × 12', gear: 'Matta', tip: 'Ligg på mage, lyft armar och ben samtidigt, håll 2 sek. Stärker ryggen!', weight: 'Kroppsvikt' },
      { name: 'Planka med axelklapp', sets: '3 × 20', gear: 'Matta', tip: 'Klappa motsatt axel utan att höften vickar.', weight: 'Kroppsvikt' },
      { name: 'Stretch', sets: '3 min', gear: 'Matta', tip: 'Andas lugnt och stretcha det du kört. Du är grym!', weight: '' },
    ],
    notes: ['Kör alla set på en övning innan du går vidare. Vila 45–60 sek mellan set.', 'Öka vikten när sista repsen känns lätt. 💪'],
  },
];

// Rosannas egna extrapass
export const EXTRA_HOME_PROGRAMS = [
  {
    id: 'hem-benbooty', home: true, name: 'Ben & booty kroppsvikt', emoji: '🍑', minutes: 40,
    sub: 'Rosannas pass 15/12 · kroppsvikt + gummiband · 3 varv',
    exercises: [
      { name: 'Squat, hel + halv', sets: '3 × 10 + 10', gear: 'Ingen utrustning', tip: '10 hela djupa, direkt 10 halva pulser i botten. Det ska brinna 🔥', weight: 'Kroppsvikt' },
      { name: 'Bulgarisk split squat', sets: '3 × 10 per ben', gear: 'Stol/soffa', tip: 'Bakre foten på stolen, sjunk rakt ner, tryck upp genom främre hälen.', weight: 'Kroppsvikt' },
      { name: 'Höftlyft med svart band', sets: '3 × 15', gear: 'Svart gummiband + matta', tip: 'Bandet ovanför knäna, tryck ut mot bandet och kläm rumpan i toppen.', weight: 'Svart band' },
      { name: 'Pistolsquat', sets: '3 × 5 per ben', gear: 'Stol att sätta sig mot', tip: 'Sätt dig ner mot en stol på ett ben om den hela är för tung. Kontroll!', weight: 'Kroppsvikt' },
      { name: 'Krabbgång med 3 svarta band', sets: '3 × 10 steg åt varje håll', gear: '3 svarta gummiband', tip: 'Låg position, tårna framåt, håll spänningen hela tiden.', weight: '3 svarta band' },
      { name: 'Jägarvila', sets: '3 × 1 min', gear: 'Vägg', tip: 'Rygg mot väggen, 90° i knäna. Bit ihop! 😅', weight: 'Kroppsvikt' },
      { name: 'Fallande ben', sets: '3 × 12', gear: 'Matta', tip: 'Ligg på rygg, raka ben rakt upp. Sänk dem långsamt mot golvet utan att svanka, och upp igen. Tryck ländryggen i mattan!', weight: 'Kroppsvikt' },
      { name: 'Mage: crunches med raka ben', sets: '3 × 15', gear: 'Matta', tip: 'Benen rakt upp i luften, sträck händerna mot tårna.', weight: 'Kroppsvikt' },
      { name: 'Stretch', sets: '5 min', gear: 'Matta', tip: 'Lår, rumpa, vader och höftböjare. Du är grym! 💃', weight: '' },
    ],
    notes: ['Vila 30 sek mellan övningarna och 1 min mellan varven.', 'Fulast vinner. Kör! 💃💃💃'],
  },  {
    id: 'hem-mage', home: true, name: 'Mage & midja', emoji: '🔥', minutes: 20,
    sub: '20 min · bara matta · 3 varv',
    exercises: [
      { name: 'Planka på underarmar', sets: '3 × 40 sek', gear: 'Matta', tip: 'Armbågar under axlarna, spänn magen och rumpan. Rak som en planka!', weight: 'Kroppsvikt' },
      { name: 'Planka med höftdipp', sets: '3 × 20 (10 per sida)', gear: 'Matta', tip: 'Från plankan: vrid höften ner mot golvet åt ena sidan, tillbaka, andra sidan.', weight: 'Kroppsvikt' },
      { name: 'Båthållning (V-sit)', sets: '3 × 30 sek', gear: 'Matta', tip: 'Luta dig bakåt med rak rygg, lyft benen och sträck armarna framåt. Håll!', weight: 'Kroppsvikt' },
      { name: 'Sidoplanka', sets: '3 × 30 sek per sida', gear: 'Matta', tip: 'Armbågen under axeln, lyft höften högt. Ta ner knät om det är för tungt.', weight: 'Kroppsvikt' },
      { name: 'Stående sidocrunch', sets: '3 × 20 (10 per sida)', gear: 'Ingen utrustning', tip: 'Händerna bakom huvudet, dra knät upp mot samma sidas armbåge. Kläm midjan!', weight: 'Kroppsvikt' },
      { name: 'Planka, knä mot armbåge', sets: '3 × 20 (10 per sida)', gear: 'Matta', tip: 'Från plankan: dra knät mot armbågen, långsamt och kontrollerat.', weight: 'Kroppsvikt' },
      { name: 'Stretch: mage och rygg', sets: '2 min', gear: 'Matta', tip: 'Kobra och barnets position. Andas djupt. Du är grym!', weight: '' },
    ],
    notes: ['Vila 20–30 sek mellan övningarna och 1 min mellan varven.', 'Magen syns i köket, men byggs här. Kör! 🔥'],
  },];

// Veckans hemmapass: underkropp (ben/rumpa/mage) och överkropp (rygg/axlar/armar) varvas
// dag för dag, så varje muskelgrupp får en vilodag emellan. Längden blandas 15–30 min
// och veckorna växlar mellan två upplägg. Söndag = vila.
const WEEK_A = ['hem-ben30', 'hem-rygg15', 'hem-mage30', 'hem-rygg30', 'hem-ben15', 'hem-mage', null];
const WEEK_B = ['hem-mage15', 'hem-rygg30', 'hem-ben30', 'hem-rygg15', 'hem-mage30', 'hem-ben15', null];
export function weekHomePlan(week) {
  const all = [...HOME_PROGRAMS, ...EXTRA_HOME_PROGRAMS];
  return (week % 2 ? WEEK_B : WEEK_A).map((id) => all.find((p) => p.id === id) || null);
}
