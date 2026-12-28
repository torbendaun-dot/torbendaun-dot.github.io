// Sortiert Einkäufe in Kategorien. Wörter lassen sich hier einfach ergänzen.
export const SONST = 'Sonstiges';
export const STANDARD = ['Obst und Gemüse', 'Brot und Backwaren', 'Kühlregal', 'Fleisch und Fisch', 'Vorrat', 'Backen und Gewürze', 'Tiefkühl', 'Süßes und Snacks', 'Getränke', 'Hygiene', 'Haushalt', 'Tierbedarf'];
// "^" = nur als ganzes Wort. Sonst zählt das Wortende: Kartoffelchips sind Chips, Apfelsaft ist Saft.
const WOERTER = {
  'Obst und Gemüse': 'apfel äpfel birne banane orange mandarine clementine zitrone limette traube beere erdbeere himbeere heidelbeere kirsche pfirsich nektarine pflaume zwetschge melone kiwi mango ananas avocado aprikose granatapfel ^obst ^gemüse tomate gurke paprika möhre karotte zwiebel knoblauch kartoffel salat rucola spinat brokkoli blumenkohl kohl kohlrabi wirsing lauch porree sellerie zucchini aubergine kürbis pilz champignon spargel radieschen rettich ingwer fenchel mangold pastinake chicorée rosenkohl bohnen erbsen petersilie basilikum schnittlauch koriander dill minze suppengrün sprossen süßkartoffel',
  'Brot und Backwaren': 'brot brötchen toast toastbrot baguette croissant brezel ciabatta fladenbrot wrap tortilla knäckebrot zwieback bagel semmel laugenstange kuchen aufbackbrötchen',
  'Kühlregal': 'milch buttermilch hafermilch sojamilch mandelmilch butter margarine joghurt jogurt quark käse feta mozzarella parmesan gouda frischkäse mascarpone ricotta sahne schmand crème creme fraîche saure ^ei ^eier hefe kefir skyr pudding tofu hummus blätterteig pizzateig camembert halloumi',
  'Fleisch und Fisch': 'fleisch hackfleisch ^hack hähnchen huhn pute schwein rind steak schnitzel wurst würstchen salami schinken speck aufschnitt leberwurst fisch lachs thunfischsteak forelle garnele gulasch filet bratwurst kassler',
  'Vorrat': 'nudel spaghetti penne fusilli tagliatelle lasagneplatte makkaroni pasta reis milchreis linse kichererbse kidneybohne bulgur couscous quinoa haferflocken müsli cornflakes passata tomatenmark soße sauce pesto ketchup senf mayonnaise mayo brühe suppe konserve mais thunfisch olive kapern essig öl marmelade honig nutella nussnougatcreme erdnussbutter kokosmilch gnocchi polenta aufstrich gewürzgurke sojasauce',
  'Backen und Gewürze': 'mehl zucker backpulver natron vanillezucker puderzucker stärke gelatine kakao ^salz pfeffer paprikapulver curry kurkuma zimt oregano thymian rosmarin muskat kümmel gewürz chili mandel haselnuss walnuss rosine kuvertüre sirup paniermehl semmelbrösel puddingpulver lorbeer',
  'Tiefkühl': '^eis tiefkühlpizza pizza pommes fischstäbchen eiswürfel speiseeis',
  'Süßes und Snacks': 'schokolade keks chips gummibärchen bonbon praline riegel salzstange cracker popcorn erdnüsse nüsse lakritz flips süßigkeiten kaugummi waffel',
  'Getränke': 'wasser mineralwasser saft schorle limo limonade cola bier wein sekt kaffee espresso ^tee kaffeebohnen kaffeepads smoothie energydrink radler sprudel gin rum wodka',
  'Hygiene': 'zahnpasta zahnbürste zahnseide mundspülung shampoo spülung duschgel seife deo deodorant creme sonnencreme handcreme rasierer rasierklinge rasierschaum toilettenpapier klopapier taschentücher tempos tampon binde slipeinlage wattepads wattestäbchen windel feuchttücher pflaster lotion haarspray haargel lippenpflege kondome',
  'Haushalt': 'spülmittel spülmaschinentabs geschirrspültabs tabs klarspüler regeneriersalz spülmaschinensalz waschmittel weichspüler reiniger allzweckreiniger badreiniger glasreiniger entkalker schwamm schwämme küchenrolle müllbeutel müllsack müllsäcke alufolie frischhaltefolie backpapier gefrierbeutel serviette batterie glühbirne kerze putzlappen staubsaugerbeutel streichhölzer feuerzeug kaffeefilter',
  'Tierbedarf': 'katzenfutter hundefutter katzenstreu futter leckerli vogelfutter streu'
};
const REGELN = Object.entries(WOERTER).flatMap(([k, w]) => w.split(' ').map(x => x[0] === '^' ? [x.slice(1), k, true] : [x, k, false]));

const MENGE = /^(?:(?:ca\.?|etwa|je)\s+)?(?:[\d.,/½¼¾-]+\s*(?:x|×)?\s*)?(?:(?:kg|g|gramm|mg|l|liter|ml|cl|el|tl|stk\.?|stück|pck\.?|pkg\.?|packung(?:en)?|päckchen|pack|dosen?|gläser|glas|flaschen?|becher|tüten?|beutel|bund|bd\.?|kopf|köpfe|zehen?|scheiben?|prisen?|tafeln?|kisten?|rollen?|netz|etwas)\s+)?/iu;
// "500 g Mehl" und "Mehl" sollen dasselbe Gelernte teilen
export const nameOhneMenge = t => { const n = t.trim().toLowerCase(); return n.replace(MENGE, '').replace(/\s*\(.*?\)/g, '').trim() || n; };

export function erkenne(text) {
  const t = text.toLowerCase();
  if (/\btk\b|tiefkühl|gefroren/.test(t)) return 'Tiefkühl';
  let best = null, punkte = 0;
  nameOhneMenge(text).split(/[^\p{L}]+/u).filter(Boolean).forEach(wort => {
    const formen = [wort, ...['n', 'en', 'e', 'er', 's'].filter(e => wort.endsWith(e) && wort.length - e.length > 2).map(e => wort.slice(0, -e.length))];
    for (const [w, k, ganz] of REGELN) {
      const p = formen.includes(w) ? 100 + w.length : !ganz && formen.some(f => f.endsWith(w)) ? w.length : 0;
      if (p > punkte) { punkte = p; best = k; }
    }
  });
  if (/(^|\s)(dosen?|glas|gläser|konserven?)\s/.test(t) && best === 'Obst und Gemüse') return 'Vorrat';
  return best || SONST;
}
export const listeVon = einst => { const l = (einst?.abteilungen?.length ? einst.abteilungen : STANDARD).filter(k => k !== SONST); return [...l, SONST]; };
// Von Hand Zugeordnetes geht vor. Gibt es die Kategorie nicht (mehr), landet der Eintrag unter Sonstiges.
export const kategorieVon = (text, gelernt, kategorien) => { const k = gelernt?.[nameOhneMenge(text)] || erkenne(text); return kategorien.includes(k) ? k : SONST; };
