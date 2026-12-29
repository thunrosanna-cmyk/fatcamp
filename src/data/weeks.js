import { TAICHI_WEEK, LANDA, OPPNA, SIDA, FAMN, LUGN } from './taichi';

// Färdiga, skonsamma veckor som kan ligga på startsidan i stället för hemmapassen.
// Armar & rygg: 15 min hemma mån–sön för nybörjare. Varje pass är fem övningar à ca 3 min: mest lugn
// qigong och ett par lätta styrkeövningar, tre på tisdagen. Inget på golvet, inget över axelhöjd, inga vridningar eller framåtböjningar.
const ex = (name, sets, gear, tip, move) => ({ name, sets, gear, tip, move, weight: '' });

const CURL = ex('Armböj', '2 × 8', 'Sittande eller stående', 'Armbågarna still intill kroppen. Böj armarna lugnt upp och ännu lugnare ner. Börja utan vikter. När det känns lätt: en liten vattenflaska i varje hand.', 'gcurl');
const SKULD = ex('Skulderbladen ihop', '2 × 8', 'Sittande eller stående', 'Armbågarna böjda intill kroppen. Dra dem lite bakåt, känn skulderbladen mötas i 2 sekunder och släpp. Svanka inte.', 'gsqueeze');
const VAGG = ex('Armhävning mot vägg', '2 × 6', 'Vägg', 'Händerna mot väggen i brösthöjd, fötterna ett litet steg ut. Böj armarna lite och tryck lugnt ifrån. Kroppen rak.', 'gwallpush');
const BAK = ex('Armarna bakåt', '2 × 8', 'Utan vikter', 'Stå rak. För raka armar en liten bit bakåt, håll 1 sekund, tillbaka. Fäll inte fram kroppen.', 'gback');
const RES = ex('Res dig från stolen', '2 × 5', 'Stadig stol mot en vägg', 'Sitt långt fram. Res dig lugnt med rak rygg och sätt dig långsamt. Ta gärna stöd med händerna på stolen.', 'gsitstand');
const BEN = ex('Benlyft bakåt', '2 × 6 per ben', 'Köksbänk att hålla i', 'Stärker ryggen och rumpan. Stå rak med händerna på bänken. För ett rakt ben en liten bit bakåt, håll 2 sekunder och sätt ner. Luta dig inte fram och svanka inte.', 'gleglift');
const HOFT = ex('Höftlyft i sängen', '2 × 6', 'Säng', 'Stärker ryggen och rumpan. Ligg på rygg med böjda knän. Lyft höften en liten bit, håll 2 sekunder och sänk långsamt. Rulla över på sidan när du ska upp.', 'gbridge');

const day = (id, short, emoji, middle) => ({
  id: 'armrygg-' + id, home: true, whole: true, name: short, short, emoji, minutes: 15,
  sub: '5 lätta övningar, ungefär 3 min var. Ha en stadig stol bredvid dig. Gör rörelsen mindre om det drar i ryggen, och sluta om det gör mer ont.',
  exercises: [LANDA, ...middle, LUGN],
  notes: [
    'Vila så länge du vill mellan omgångarna. Det ska kännas lätt, och du ska orka mer när du slutar.',
    'Sämre rygg idag? Ta onsdagens pass på stol i stället, eller vila.',
    'Nyligen ramlat, ryggopererad, benskör eller ofta yr? Fråga vårdcentralen innan du börjar.',
    'Sök vård direkt vid ryggont tillsammans med domningar i underlivet, svårt att känna när du behöver kissa, domningar eller svaghet i båda benen, eller feber. Ring 1177 om du är osäker.',
  ],
});

const ARMRYGG_WEEK = [
  day('man', 'Armar & rygg', '💪', [OPPNA, CURL, SKULD]),
  day('tis', 'Starkare rygg', '🌿', [SKULD, BEN, RES]),
  { ...day('ons', 'Qigong på stol', '🪑', []), sub: TAICHI_WEEK[2].sub, exercises: TAICHI_WEEK[2].exercises },
  day('tor', 'Armar & qigong', '💪', [OPPNA, VAGG, FAMN]),
  day('fre', 'Starkare rygg', '🌿', [SIDA, BEN, HOFT]),
  day('lor', 'Armar & rygg', '⭐', [FAMN, BAK, SKULD]),
  day('son', 'Lugn qigong', '☀️', [OPPNA, SIDA, FAMN]),
];

export const WEEKS = {
  armrygg: { id: 'armrygg', emoji: '💪', title: 'Armar & rygg hemma', mini: 'Veckans pass', when: 'mån–sön', days: [0, 1, 2, 3, 4, 5, 6], week: ARMRYGG_WEEK,
    text: '15 minuter om dagen, mån–sön. Lätta övningar som stärker rygg och armar, med lugn qigong. Inget på golvet. Tryck på dagen så guidar appen dig.' },
  taichi: { id: 'taichi', emoji: '☯️', title: 'Tai chi för ryggen', mini: 'Veckans tai chi', when: 'mån–fre', days: [0, 1, 2, 3, 4], week: TAICHI_WEEK,
    text: '15 lugna minuter om dagen, mån–fre. Snällt mot ryggen och lätt att börja med. Tryck på dagen så guidar appen dig.' },
};

// Vecka som ligger färdig från start, per förnamn. Bara för den som inte har en egen viktresa,
// och det man själv väljer (profile.homePlan) går alltid före.
const READY = { carina: 'armrygg' };
export function weekOf(profile) {
  const first = (profile?.name || '').trim().split(' ')[0].toLowerCase();
  return WEEKS[profile?.homePlan || (!profile?.goalWeight && READY[first])] || null;
}
