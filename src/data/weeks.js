import { TAICHI_WEEK } from './taichi';

// Färdiga, skonsamma veckor som kan ligga på startsidan i stället för hemmapassen.
// Armar & rygg: 15 min hemma mån–sön. Stol, vägg och lätta vikter, inga framåtböjda lyft eller vridningar.
const LATT = '½–1 kg per hand, eller två vattenflaskor';
const ex = (name, sets, gear, tip, move, weight = '') => ({ name, sets, gear, tip, move, weight });

const VARM = ex('Gå på stället', '3 min', 'Stol att hålla i', 'Lyft fötterna lugnt och låt armarna pendla. Lagom varm, inte andfådd.', 'gmarch');
const SLUT = ex('Andas och sträck på dig', '3 min', '', 'Andas in och låt armarna flyta upp till brösthöjd, andas ut och sänk dem. Långa andetag.', 'tcopen');
const CURL = ex('Armböj med lätta vikter', '2 × 10', 'Lätta vikter', 'Armbågarna still intill kroppen. Upp lugnt, ännu lugnare ner. Går bra att sitta.', 'gcurl', LATT);
const SIDO = ex('Armlyft åt sidan', '2 × 8', 'Lätta vikter', 'Lyft armarna ut åt sidorna, inte högre än axlarna. Axlarna nere. Går bra utan vikter.', 'glateral', LATT);
const VAGG = ex('Armhävning mot vägg', '2 × 8', 'Vägg', 'Stå en armlängd från väggen med händerna i brösthöjd. Böj armarna, tryck lugnt ifrån. Kroppen rak som en planka.', 'gwallpush');
const BAK = ex('Armpress bakåt', '2 × 10', 'Lätta vikter', 'Stå rak. För raka armar en liten bit bakåt, håll 1 sekund, tillbaka. Fäll inte fram kroppen.', 'gback', LATT);
const SKULD = ex('Skulderbladen ihop', '2 × 10', '', 'Armbågarna böjda intill kroppen. Dra dem bakåt och kläm ihop skulderbladen 2 sekunder. Svanka inte.', 'gsqueeze');
const ANGEL = ex('Armar längs väggen', '2 × 8', 'Vägg', 'Stå med ryggen mot väggen. Låt armarna glida uppåt så långt det känns skönt, och ner igen.', 'gangel');
const DIAG = ex('Diagonallyft på alla fyra', '2 × 6 per sida', 'Matta', 'Sträck ena armen fram och motsatt ben bakåt, håll 2 sekunder. Ryggen still. Svårt på golvet? Stå med händerna på köksbänken och lyft ett ben i taget lite bakåt.', 'gbirddog');
const HOFT = ex('Höftlyft', '2 × 8', 'Matta eller säng', 'Ligg på rygg med böjda knän. Lyft höften lugnt tills kroppen är rak, sänk långsamt. Går bra att göra i sängen.', 'gbridge');
const RES = ex('Res dig från stolen', '2 × 6', 'Stadig stol', 'Sitt långt fram, res dig med rak rygg och sätt dig långsamt. Ta stöd med händerna om du behöver.', 'gsitstand');
const FAMN = ex('Öppna famnen', '3 min', 'Stol', 'Händerna framför bröstet. Andas in och öppna armarna åt sidorna, andas ut och samla dem. Svanka inte.', 'tcsitchest');
const HAL = ex('Häl och tå', '3 min', 'Stol', 'Lyft hälarna, sänk, lyft tårna, sänk. Sitt rak hela tiden.', 'tcheel');
const LYFT = ex('Armarna fram och upp', '3 min', 'Stol', 'Sitt rak. Andas in, låt armarna flyta upp till brösthöjd. Andas ut och sänk dem mjukt.', 'tcsitopen');
const SIDA = ex('Sida till sida', '3 min', 'Stol att hålla i', 'Stå lite bredare än höfterna. För över tyngden lugnt från fot till fot med rak överkropp.', 'tcshift');

const day = (id, short, emoji, middle) => ({
  id: 'armrygg-' + id, home: true, whole: true, name: short, short, emoji, minutes: 15,
  sub: '15 min hemma. Ta det lugnt och andas hela tiden. Gör rörelsen mindre om det drar i ryggen, och sluta om det gör mer ont.',
  exercises: [VARM, ...middle, SLUT],
  notes: [
    'Vila en halv minut mellan omgångarna. Du ska orka ett par till när du slutar.',
    'Sämre rygg idag? Ta onsdagens lugna pass i stället, eller vila.',
    'Nyligen ramlat, ryggopererad, benskör eller ofta yr? Fråga vårdcentralen innan du börjar.',
    'Sök vård direkt vid ryggont tillsammans med domningar i underlivet, svårt att känna när du behöver kissa, domningar eller svaghet i båda benen, eller feber. Ring 1177 om du är osäker.',
  ],
});

const ARMRYGG_WEEK = [
  day('man', 'Armar', '💪', [CURL, SIDO, VAGG]),
  day('tis', 'Rygg', '🌿', [SKULD, DIAG, HOFT]),
  day('ons', 'Lugnt på stol', '🪑', [LYFT, FAMN, HAL]),
  day('tor', 'Armar', '💪', [CURL, BAK, VAGG]),
  day('fre', 'Rygg', '🌿', [ANGEL, HOFT, RES]),
  day('lor', 'Armar & rygg', '⭐', [SKULD, SIDO, DIAG]),
  day('son', 'Lugn söndag', '☀️', [SIDA, FAMN, HAL]),
];

export const WEEKS = {
  armrygg: { id: 'armrygg', emoji: '💪', title: 'Armar & rygg hemma', mini: 'Veckans pass', when: 'mån–sön', days: [0, 1, 2, 3, 4, 5, 6], week: ARMRYGG_WEEK,
    text: '15 minuter om dagen, mån–sön. Snällt mot ryggen, med lätta vikter, stol och vägg. Tryck på dagen så guidar appen dig.' },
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
