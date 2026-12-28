// Eingebaute Ideensammlung. Läuft komplett offline.
// THEMEN: Schlüssel -> Wörter, an denen das Thema in den Notizen erkannt wird.
// IDEEN:  [Geschenk, ungefährer Preis in Euro, Themen, Mindestalter, Höchstalter]
// Beides lässt sich einfach erweitern.
const THEMEN = {
  lesen: ['Lesen', /liest|lesen|buch|büch|roman|krimi|thriller|fantasy|literatur|schnulze/],
  krimi: ['Krimis', /krimi|thriller|detektiv|true crime/],
  fantasy: ['Fantasy', /fantasy|science.?fiction|sci-?fi|drachen|magie/],
  geschichte: ['Geschichte', /histor|geschichte|mittelalter|antike|museum/],
  romantik: ['Romantisches', /liebes|romanti|schnulze/],
  sprachen: ['Sprachen', /englisch|französisch|spanisch|italienisch|sprache/],
  raetsel: ['Rätsel und Knobeln', /rätsel|knobel|logik|mensa|puzzle|quiz|sudoku|escape/],
  spiele: ['Spiele', /brettspiel|gesellschaftsspiel|kartenspiel|spieleabend|spielt gern/],
  gaming: ['Gaming', /gaming|videospiel|konsole|playstation|xbox|nintendo|switch|zockt/],
  fussball: ['Fußball', /fu(ß|ss)ball|st\. ?pauli|bundesliga|stadion|hsv|bvb|fc |werder|schalke/],
  sport: ['Sport', /sport|fitness|joggen|läuft|laufen|yoga|tennis|schwimm|klettern/],
  rad: ['Radfahren', /fahrrad|radfahr|radtour|rennrad|mountainbike|e-?bike/],
  wandern: ['Wandern', /wander|berge|outdoor|camping|zelten|trekking/],
  reisen: ['Reisen', /reise|reist|urlaub|städtetrip|fernweh/],
  garten: ['Garten', /garten|gärtner|balkon|pflanze|blume|gemüse/],
  kochen: ['Kochen', /koch|küche|gewürz|grill|kulinar/],
  backen: ['Backen', /back(en|t)|kuchen|torte|brot/],
  genuss: ['Genuss', /genuss|gourmet|schokolade|pralinen|käse|feinkost|süßigkeit/],
  kaffee: ['Kaffee', /kaffee|espresso|barista|cappuccino/],
  tee: ['Tee', /\btee\b|teetrinker/],
  wein: ['Wein und Bier', /\bwein|bier|whisk|gin\b|cocktail/],
  musik: ['Musik', /musik|konzert|gitarre|klavier|singt|chor|vinyl|schallplatte|festival/],
  film: ['Filme und Serien', /film|serie|kino|streaming/],
  kunst: ['Kunst und Kreatives', /mal(t|en)\b|zeichn|kunst|kreativ|bastel|töpfer/],
  handarbeit: ['Handarbeit', /strick|häkel|näh(t|en)|handarbeit/],
  heimwerken: ['Heimwerken', /handwerk|heimwerk|werkstatt|werkzeug|holz/],
  technik: ['Technik', /technik|computer|smart|gadget|programmier|elektronik/],
  foto: ['Fotografie', /foto|kamera/],
  wellness: ['Entspannung', /entspann|wellness|sauna|massage|baden|spa\b/],
  tiere: ['Tiere', /\bhund(e|\b)|katze|pferd|\btier|vögel|vogel/],
  natur: ['Natur und Sterne', /natur|astronomie|sterne|weltall|wald/],
  deko: ['Wohnen', /deko|einricht|wohnen|kerzen/],
  mode: ['Mode', /\bmode\b|schmuck|kleidung|schuhe|tasche/],
  nachhaltig: ['Nachhaltigkeit', /nachhaltig|umwelt|vegan|zero waste|bio\b/],
  bauen: ['Bauen', /lego|modellbau|klemmbaustein|bauen|baut/]
};
const IDEEN = [
  ['Roman als signierte oder besondere Ausgabe', 30, 'lesen', 14, 99], ['Gutschein der Lieblingsbuchhandlung', 30, 'lesen', 10, 99], ['Akku-Leselampe zum Anklemmen', 20, 'lesen', 7, 99], ['Hörbuch-Abo für drei Monate', 30, 'lesen reisen', 12, 99], ['Buchpaket aus dem Antiquariat, verpackt als Überraschungsdates', 25, 'lesen', 14, 99], ['E-Book-Reader', 130, 'lesen reisen technik', 12, 99],
  ['Karten für ein Krimidinner', 90, 'krimi', 16, 99], ['Krimispiel mit echten Fallakten', 28, 'krimi raetsel spiele', 14, 99], ['Krimiwanderung oder True-Crime-Stadtführung', 30, 'krimi wandern', 16, 99],
  ['Illustrierte Schmuckausgabe eines Fantasy-Klassikers', 40, 'fantasy lesen', 12, 99], ['Fantasy-Reihe im englischen Original als Schuber', 45, 'fantasy sprachen', 14, 99], ['Buchstützen im Fantasy-Stil', 35, 'fantasy lesen deko', 12, 99], ['Kooperatives Fantasy-Brettspiel', 45, 'fantasy spiele', 10, 99],
  ['Historischer Roman samt Ausflug an den Schauplatz', 50, 'geschichte lesen reisen', 14, 99], ['Jahreskarte für ein Museum', 60, 'geschichte kunst', 10, 99], ['Nachdruck eines alten Stadtplans im Rahmen', 45, 'geschichte deko', 18, 99], ['Zeitung vom Tag der Geburt', 35, 'geschichte', 18, 99],
  ['Liebesroman mit Tee und Pralinen im Paket', 30, 'romantik lesen tee', 16, 99], ['Kinoabend mit Lieblingsfilm und Snackbox', 25, 'romantik film', 14, 99], ['Theater- oder Musicalkarten', 110, 'romantik musik film', 12, 99],
  ['Vokabel-Kartenspiel oder zweisprachiges Buch', 20, 'sprachen reisen', 12, 99], ['Jahresabo einer fremdsprachigen Zeitschrift', 70, 'sprachen lesen', 16, 99],
  ['Escape-Room-Besuch', 110, 'raetsel spiele', 12, 99], ['Escape-Spiel für zu Hause', 15, 'raetsel spiele', 10, 99], ['Knobelbox aus Holz mit verstecktem Fach', 35, 'raetsel', 10, 99], ['Puzzle nach eigenem Foto', 30, 'raetsel foto', 8, 99], ['Schweres Logikrätselbuch', 15, 'raetsel lesen', 12, 99], ['Kniffliges Strategiespiel', 45, 'raetsel spiele', 12, 99],
  ['Kooperatives Brettspiel für den Spieleabend', 30, 'spiele', 8, 99], ['Quizspiel zu einem Lieblingsthema', 25, 'spiele raetsel', 12, 99], ['Hochwertige Spielkarten mit Etui', 18, 'spiele', 10, 99],
  ['Guthabenkarte für die Spieleplattform', 25, 'gaming', 12, 99], ['Bequemes Gaming-Headset', 60, 'gaming technik', 12, 99], ['Kunstband zu einem Lieblingsspiel', 35, 'gaming kunst', 12, 99],
  ['Stadionkarten für ein Heimspiel', 60, 'fussball', 6, 99], ['Fanschal oder Trikot des Lieblingsvereins', 60, 'fussball mode', 4, 99], ['Stadionführung mit Museum', 25, 'fussball', 6, 99], ['Buch zur Vereinsgeschichte', 25, 'fussball lesen', 12, 99],
  ['Massagepistole oder Faszienrolle', 50, 'sport wellness', 16, 99], ['Probetraining in einer neuen Sportart', 30, 'sport', 10, 99], ['Hochwertige Trinkflasche mit Gravur', 30, 'sport wandern rad nachhaltig', 6, 99], ['Zehnerkarte für Schwimmbad oder Kletterhalle', 80, 'sport', 8, 99],
  ['Multitool fürs Fahrrad', 30, 'rad heimwerken', 12, 99], ['Fahrradtasche in Lieblingsfarbe', 60, 'rad', 14, 99], ['Geführte Radtour oder Tourenbuch der Region', 35, 'rad reisen', 14, 99],
  ['Wanderführer mit eingeplantem gemeinsamen Termin', 20, 'wandern', 10, 99], ['Leichte Hängematte für unterwegs', 35, 'wandern reisen natur', 8, 99], ['Hüttenübernachtung', 90, 'wandern natur', 8, 99], ['Kompaktes Picknickset', 40, 'wandern rad', 12, 99],
  ['Rubbel-Weltkarte', 25, 'reisen deko', 10, 99], ['Packtaschen-Set für den Koffer', 25, 'reisen', 14, 99], ['Reisetagebuch mit persönlicher Widmung', 20, 'reisen lesen', 10, 99], ['Städtetrip am Wochenende', 250, 'reisen', 16, 99],
  ['Saatgut-Kalender mit alten Sorten', 25, 'garten nachhaltig', 14, 99], ['Gute Gartenschere mit Holster', 45, 'garten', 16, 99], ['Hochbeet für Balkon oder Terrasse', 90, 'garten', 16, 99], ['Kräutergarten für die Fensterbank', 25, 'garten kochen', 8, 99], ['Insektenhotel mit Wildblumensamen', 30, 'garten natur nachhaltig', 5, 99],
  ['Kochkurs zu zweit', 140, 'kochen', 14, 99], ['Gewürzset aus einer Manufaktur', 30, 'kochen genuss', 16, 99], ['Gusseiserne Pfanne', 45, 'kochen', 18, 99], ['Selbst gestaltetes Familienrezeptbuch', 25, 'kochen backen lesen', 16, 99], ['Grillthermometer', 35, 'kochen technik', 18, 99],
  ['Gärkorb-Set mit Brotbackbuch', 35, 'backen', 14, 99], ['Schöne Kuchenform mit Backmischung im Glas', 25, 'backen', 8, 99], ['Torten- oder Pralinenkurs', 80, 'backen genuss', 14, 99],
  ['Schokoladen-Verkostung mit Tafeln aus vier Ländern', 25, 'genuss', 8, 99], ['Feinkostkorb aus der Region', 50, 'genuss', 18, 99], ['Käse-Probierpaket', 40, 'genuss', 18, 99],
  ['Bohnen-Abo einer kleinen Rösterei', 45, 'kaffee', 18, 99], ['Handkaffeemühle', 60, 'kaffee', 18, 99], ['Barista-Workshop', 90, 'kaffee', 18, 99],
  ['Teeauswahl mit schöner Dose', 25, 'tee', 14, 99], ['Teekanne aus Keramik', 40, 'tee deko', 16, 99],
  ['Weinprobe beim Winzer', 60, 'wein', 18, 99], ['Bier-Brauset für die Küche', 45, 'wein kochen', 18, 99],
  ['Konzertkarten', 80, 'musik', 12, 99], ['Kleiner Bluetooth-Lautsprecher', 50, 'musik technik', 10, 99], ['Lieblingsalbum auf Vinyl', 30, 'musik', 14, 99], ['Schnupperstunden an einem Instrument', 60, 'musik', 6, 99],
  ['Kinogutschein mit Popcorn', 30, 'film', 6, 99], ['Gerahmtes Filmplakat', 40, 'film deko', 12, 99], ['Mini-Beamer', 120, 'film technik', 14, 99],
  ['Töpferkurs', 60, 'kunst', 10, 99], ['Aquarellset mit gutem Papier', 40, 'kunst', 8, 99], ['Malen nach Zahlen vom eigenen Foto', 35, 'kunst foto', 10, 99],
  ['Handgefärbte Wolle mit Anleitung', 35, 'handarbeit', 12, 99], ['Nähkurs-Gutschein', 60, 'handarbeit mode', 12, 99], ['Stickset für Einsteiger', 20, 'handarbeit kunst', 10, 99],
  ['Präzisions-Schraubendreherset', 30, 'heimwerken technik', 14, 99], ['Holzbau-Workshop', 120, 'heimwerken', 16, 99], ['Taschenmesser mit Gravur', 40, 'heimwerken wandern', 18, 99],
  ['Smarte Lampe mit Lichtstimmungen', 45, 'technik deko', 12, 99], ['Schlanke Powerbank', 35, 'technik reisen', 14, 99], ['Elektronik-Bausatz', 40, 'technik bauen', 10, 99], ['Schlüsselfinder', 30, 'technik', 14, 99],
  ['Fotobuch mit gemeinsamen Erlebnissen', 40, 'foto', 0, 99], ['Sofortbildkamera', 85, 'foto', 8, 99], ['Gemeinsamer Fotospaziergang mit Profi', 70, 'foto kunst', 14, 99],
  ['Tageskarte für die Therme', 40, 'wellness', 16, 99], ['Massage-Gutschein', 65, 'wellness', 18, 99], ['Kuscheldecke in guter Qualität', 45, 'wellness deko lesen', 5, 99], ['Badezusätze aus einer Seifenmanufaktur', 25, 'wellness nachhaltig', 14, 99],
  ['Tierpatenschaft im Zoo oder Tierheim', 50, 'tiere natur nachhaltig', 5, 99], ['Porträt des eigenen Haustiers', 50, 'tiere kunst', 10, 99], ['Futterhaus für Vögel', 35, 'tiere garten natur', 5, 99],
  ['Karten fürs Planetarium', 25, 'natur', 6, 99], ['Drehbare Sternkarte mit gemeinsamer Sternennacht', 15, 'natur', 8, 99], ['Einsteiger-Fernglas', 90, 'natur tiere wandern', 10, 99],
  ['Duftkerze aus Sojawachs', 25, 'deko wellness', 16, 99], ['Pflanze im schönen Übertopf', 30, 'deko garten', 14, 99], ['Gerahmtes Bild eines gemeinsamen Orts', 35, 'deko foto', 14, 99],
  ['Schmuckstück mit persönlicher Gravur', 60, 'mode', 14, 99], ['Weicher Schal aus Wolle', 45, 'mode', 12, 99], ['Ledergeldbörse mit Initialen', 50, 'mode', 14, 99],
  ['Set aus Bienenwachstüchern', 20, 'nachhaltig kochen', 16, 99], ['Baumpatenschaft', 40, 'nachhaltig natur', 5, 99], ['Veganes Kochbuch mit Zutatenpaket', 40, 'nachhaltig kochen', 16, 99],
  ['Klemmbaustein-Modell zum Lieblingsthema', 60, 'bauen', 8, 99], ['3D-Holzpuzzle mit Mechanik', 40, 'bauen raetsel', 12, 99],
  ['Gemeinsamer Ausflug nach Wahl als gestalteter Gutschein', 30, '', 4, 99], ['Frühstück ans Bett oder Brunch-Einladung', 30, '', 14, 99], ['Glas mit 52 Erinnerungen, eine für jede Woche', 10, '', 10, 99], ['Zeitschriftenabo zum Hobby', 45, '', 12, 99], ['Kalender mit gemeinsamen Fotos', 25, 'foto', 5, 99],
  ['Bilderbuch zum gemeinsamen Vorlesen', 15, 'lesen', 0, 6], ['Holzbausteine', 35, 'bauen', 1, 6], ['Kinderinstrumente im Set', 30, 'musik', 1, 6], ['Bastelkoffer', 25, 'kunst', 4, 11], ['Experimentierkasten', 30, 'natur technik', 7, 13], ['Forscherset mit Becherlupe', 18, 'natur tiere', 4, 10], ['Laufrad oder Roller', 80, 'sport rad', 2, 8], ['Kinderbuchreihe zum Selberlesen', 25, 'lesen fantasy', 7, 12], ['Jahreskarte für Zoo oder Tierpark', 80, 'tiere natur', 2, 12]
];

// Liefert bis zu fünf Vorschläge: passende Themen zuerst, dann allgemeine Ideen.
function findeIdeen({ text, beliebt = '', unbeliebt = '', alter, max, art, ausschluss = [] }) {
  text = text.toLowerCase();
  const nein = [];
  text = text.replace(/(?:\bkein\p{L}*|\bohne|\bmag nicht|\ballergi\p{L}* (?:gegen|auf))\s+(\p{L}+)/gu, (_, w) => { nein.push(w); return ' '; });
  const treffer = s => Object.keys(THEMEN).filter(k => THEMEN[k][1].test(s));
  const mag = treffer(text), gut = treffer(beliebt.toLowerCase()), schlecht = treffer(unbeliebt.toLowerCase());
  const tabu = nein.flatMap(w => treffer(w));
  const weg = ausschluss.map(s => s.toLowerCase());
  return IDEEN.map(([t, p, th, von, bis]) => {
    const themen = th.split(' ').filter(Boolean), l = t.toLowerCase(), passt = themen.filter(x => mag.includes(x));
    if (max != null && p > max || art === 'Gruppengeschenk' && p < 50) return;
    if (alter != null ? alter < von || alter > bis : bis < 18) return;
    if (themen.some(x => tabu.includes(x)) || nein.some(w => l.includes(w)) || weg.some(a => a === l || a.length > 4 && l.includes(a))) return;
    const punkte = passt.length * 3 + themen.filter(x => gut.includes(x)).length - themen.filter(x => schlecht.includes(x)).length * 2 + (bis < 18 ? 1.5 : 0) + Math.random() * 2;
    return { t, p, punkte, g: art ? art === 'Gruppengeschenk' : p >= 100, w: passt.length ? 'Passt zu: ' + passt.map(x => THEMEN[x][0]).join(', ') : 'Allgemeine Idee, die oft gut ankommt' };
  }).filter(Boolean).sort((a, b) => b.punkte - a.punkte).slice(0, 5);
}
