// Standardmål: snabba, proteinrika vardagsmåltider. Välj en per måltid.
export const BASICS = [
  // Frukost
  { meal: 'frukost', name: 'Bärskål med grekisk yoghurt', emoji: '🫐', kcal: 270, protein: 23, min: 3,
    ing: ['200 g grekisk yoghurt 0 %', '150 g bär (gärna frysta)', '20 g granola'],
    steps: ['Yoghurt i en skål.', 'Bär på toppen, strö över granolan. Klart!'] },
  { meal: 'frukost', name: 'Proteintallrik: ägg och kyckling', emoji: '🥚', kcal: 390, protein: 34, min: 12,
    ing: ['3 kokta ägg', '1 liten kycklingfilé (ca 100 g)', 'Salt, peppar, gärna lite grönt'],
    steps: ['Koka äggen 8–9 min.', 'Stek kycklingen eller ta färdigstekt.', 'Upp på tallrik och kör.'] },
  { meal: 'frukost', name: 'Hot honey-ägg på surdeg', emoji: '🍯', kcal: 450, protein: 28, min: 10,
    ing: ['60 g surdegsbröd', '2 stora ägg', '70 g keso', '30 g mosad avokado', '1 tsk honung + chiliflakes'],
    steps: ['Rosta brödet.', 'Bred på avokado och keso.', 'Stek eller pocha äggen och lägg på.', 'Ringla honung med chili över.'] },
  // Lunch
  { meal: 'lunch', name: 'Teriyakikyckling med ris', emoji: '🍱', kcal: 370, protein: 40, min: 20,
    ing: ['150 g kycklingfilé', '40 g ris (okokt vikt)', 'Paprika och lök', '30 g teriyakisås'],
    steps: ['Koka riset.', 'Stek kyckling, paprika och lök.', 'Vänd i teriyakisåsen och servera på riset.'] },
  { meal: 'lunch', name: 'Krämig pastasallad med kyckling', emoji: '🥗', kcal: 315, protein: 31, min: 15,
    ing: ['50 g pasta (okokt vikt)', '100 g kyckling', 'Sallad och rödlök', '15 g lätt majonnäs'],
    steps: ['Koka pastan och skölj kallt.', 'Blanda med kyckling, sallad, rödlök och majo.'] },
  { meal: 'lunch', name: 'BBQ-kyckling med potatis', emoji: '🥔', kcal: 440, protein: 45, min: 25,
    ing: ['150 g kycklingfilé', '200 g potatis', '20 g BBQ-sås', '20 g riven ost', 'Sallad'],
    steps: ['Koka eller ugnsbaka potatisen.', 'Stek kycklingen och vänd i BBQ-såsen.', 'Lägg på potatisen, toppa med ost, sallad bredvid.'] },
  // Mellanmål
  { meal: 'mellis', name: 'Proteinyoghurt + äpple', emoji: '🍏', kcal: 190, protein: 20, min: 1,
    ing: ['1 proteinyoghurt/kvarg (ca 150 g)', '1 äpple'],
    steps: ['Ät. Klart. Lätt som fan.'] },
  { meal: 'mellis', name: 'Proteinbar', emoji: '🍫', kcal: 200, protein: 20, min: 0,
    ing: ['1 proteinbar (ca 20 g protein)'],
    steps: ['Kolla att den har runt 20 g protein och max ca 200 kcal.'] },
  // Middag
  { meal: 'middag', name: 'Cheeseburger-bowl', emoji: '🍔', kcal: 490, protein: 43, min: 25,
    ing: ['150 g nötfärs 5 %', '200 g småpotatis', 'Sallad och gurka', '30 g rödlök', '30 g lätt cheddar/riven ost', '15 g lätt ketchup + 15 g lätt majo'],
    steps: ['Koka eller rosta potatisen.', 'Bryn färsen med salt och peppar.', 'Bygg skålen: sallad, gurka, lök, potatis, färs, ost.', 'Toppa med ketchup och majo.'] },
  { meal: 'middag', name: 'Ostig köttfärssås', emoji: '🍝', kcal: 470, protein: 41, min: 25,
    ing: ['40 g pasta (okokt vikt)', '125 g extra mager färs', '100 g grönsaker (lök, morot, tomat)', '30 g riven ost'],
    steps: ['Koka pastan.', 'Bryn färsen, i med grönsakerna och låt puttra.', 'Servera och toppa med osten.'] },
  { meal: 'middag', name: 'Krämiga kycklingkorvar med dijon', emoji: '🌭', kcal: 520, protein: 34, min: 20,
    ing: ['4 små kycklingkorvar', '25 g lätt färskost', '1 dl kycklingbuljong', '1 tsk dijonsenap', '30 g riven ost'],
    steps: ['Stek korvarna.', 'Häll i buljong, färskost och senap, låt puttra till krämig sås.', 'Toppa med osten.'] },
  { meal: 'middag', name: 'Crispy rice-bowl med lax', emoji: '🍣', kcal: 665, protein: 38, min: 30, portions: 2,
    ing: ['ca 3 dl kokt basmatiris (gärna från igår)', '2 msk chilihonung + 2 tsk kokosaminos eller japansk soja', 'Olivolja på sprayflaska', '2 laxfiléer à ca 110 g', 'Salt, vitlökspulver, paprikapulver', '1 gurka i skivor', '½ avokado i tärningar', 'ca 2 dl edamamebönor', '2–4 noriark, rivna', '2 msk vårlök + 2 tsk sesamfrön'],
    dressing: ['2 msk grekisk yoghurt', '2 msk sriracha', '2 tsk chilihonung', '2 tsk kokosaminos eller soja', '1 tsk dijonsenap'],
    steps: ['Ugnen på 200°, bakplåtspapper på två plåtar.', 'Vänd riset med chilihonung och kokosaminos, bred ut på ena plåten, spraya med olja. In 15–20 min, vänd halvvägs, tills det är krispigt.', 'Krydda laxen och lägg in på andra plåten de sista 10–12 min (eller airfryer 180° i 8–10 min).', 'Rör ihop dressingen.', 'Fördela riset i två skålar med gurka, avokado och edamame. Smula laxen över.', 'Ringla dressing och toppa med nori, vårlök och sesam. Mjölkfritt? Byt till kokosyoghurt.'] },
];

export const BASIC_MEALS = [
  { id: 'frukost', label: 'Frukost', emoji: '🍳' },
  { id: 'lunch', label: 'Lunch', emoji: '🥗' },
  { id: 'mellis', label: 'Mellanmål', emoji: '🍎' },
  { id: 'middag', label: 'Middag', emoji: '🍝' },
];
