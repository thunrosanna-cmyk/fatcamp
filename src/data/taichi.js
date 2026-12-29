// Tai chi för ryggen: mån–fre, 15 min om dagen. Skonsam start för den som har ont i ryggen:
// hög ställning, inga djupa böjningar, ingen vridning av bara ryggen, och en dag helt på stol.
const T = '3 min';
const ex = (name, tip, move) => ({ name, sets: T, gear: '', tip, weight: '', move });

export const LANDA = ex('Landa och andas', 'Fötterna höftbrett, armarna hänger. Andas in genom näsan och långsamt ut. Släpp ner axlarna.', 'tcbreathe');
export const OPPNA = ex('Öppningen', 'Andas in, låt armarna flyta upp till brösthöjd. Andas ut, sänk dem och mjuka knäna lite.', 'tcopen');
export const SIDA = ex('Sida till sida', 'Stå lite bredare än höfterna. För över tyngden långsamt från fot till fot med rak överkropp.', 'tcshift');
const TRAD = ex('Famna trädet', 'Armarna runt framför bröstet, som om du kramar ett stort träd. Stå stilla och andas. Sänk armarna när du vill vila.', 'tctree');
export const FAMN = ex('Öppna famnen', 'Händerna framför bröstet. Andas in och öppna armarna åt sidorna, andas ut och samla dem. Svanka inte.', 'tcchest');
const VAGEN = ex('Vågen', 'Ena foten en bit fram. För tyngden framåt och skjut händerna mjukt ifrån dig, sen bakåt och dra hem dem. Byt fot efter halva tiden.', 'tcwave');
const MOLN = ex('Molnhänder', 'För tyngden från sida till sida och låt händerna sväva förbi framför dig. Hela kroppen följer med, vrid inte bara ryggen.', 'tccloud');
export const LUGN = ex('Samla lugnet', 'För armarna ut och upp till brösthöjd, sänk dem framför magen. Avsluta med händerna på magen och tre lugna andetag.', 'tcgather');
const sitt = (e, move, tip = e.tip) => ({ ...e, tip, move });

const day = (id, name, exercises, sub) => ({
  id: 'taichi-' + id, home: true, type: 'taichi', name: `Tai chi · ${name}`, short: name, emoji: '☯️', minutes: 15,
  sub: sub || '5 lugna övningar à 3 min. Ha en stadig stol bredvid dig. Gör rörelsen mindre om det drar i ryggen, och sluta om det gör mer ont.',
  exercises,
  notes: [
    'Stå högt med lite mjuka knän. Du behöver aldrig gå ner djupt eller böja dig framåt.',
    'Sämre rygg idag? Kör onsdagens pass på stol i stället.',
    'Nyligen ramlat, ryggopererad, benskör eller ofta yr? Fråga vårdcentralen innan du börjar.',
    'Sök vård direkt vid ryggont tillsammans med domningar i underlivet, svårt att känna när du behöver kissa, domningar eller svaghet i båda benen, eller feber. Ring 1177 om du är osäker.',
  ],
});

export const TAICHI_WEEK = [
  day('man', 'Lugn start', [LANDA, OPPNA, SIDA, TRAD, LUGN]),
  day('tis', 'Vågen', [LANDA, OPPNA, FAMN, VAGEN, LUGN]),
  day('ons', 'På stol', [
    sitt(LANDA, 'tcsitbreathe', 'Sitt rak långt fram på stolen med fötterna i golvet. Andas in genom näsan och långsamt ut. Släpp ner axlarna.'),
    sitt(OPPNA, 'tcsitopen', 'Andas in, låt armarna flyta upp till brösthöjd. Andas ut och sänk dem mjukt.'),
    sitt(FAMN, 'tcsitchest'),
    ex('Häl och tå', 'Lyft hälarna, sänk, lyft tårna, sänk. Sitt rak hela tiden.', 'tcheel'),
    sitt(LUGN, 'tcsitgather'),
  ], '5 lugna övningar à 3 min, sittande på en stadig stol utan hjul. Gör rörelsen mindre om det drar i ryggen, och sluta om det gör mer ont.'),
  day('tor', 'Molnhänder', [LANDA, SIDA, MOLN, VAGEN, LUGN]),
  day('fre', 'Hela flödet', [LANDA, OPPNA, VAGEN, MOLN, LUGN]),
  null, null,
];
