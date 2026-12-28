// Reine Rechenregeln ohne Oberfläche und ohne Datenbank.
// Ein Datum ist überall ein Text wie "2026-12-28", gerechnet in deutscher Zeit.
export const heuteIso = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const zuUtc = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const zuIso = d => d.toISOString().slice(0, 10);
export const plusTage = (iso, n) => { const d = zuUtc(iso); d.setUTCDate(d.getUTCDate() + n); return zuIso(d); };
export const plusMonate = (iso, n) => {
  const d = zuUtc(iso), tag = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n);
  d.setUTCDate(Math.min(tag, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return zuIso(d);
};
export const abstand = (von, bis) => Math.round((zuUtc(bis) - zuUtc(von)) / 864e5);
export const wochentag = iso => (zuUtc(iso).getUTCDay() + 6) % 7; // 0 = Montag
export const montag = iso => plusTage(iso, -wochentag(iso));
export const naechsterWochentag = (iso, tag) => plusTage(iso, (tag - wochentag(iso) + 7) % 7);

// Nächste Fälligkeit nach dem Erledigen. Gezählt wird ab dem Tag, an dem wirklich erledigt wurde.
export function naechsteFaelligkeit(rhythmus, heute) {
  if (!rhythmus) return null;
  const { n, einheit, tag } = rhythmus;
  if (einheit === 'monat') return plusMonate(heute, n);
  if (einheit === 'woche') return tag == null ? plusTage(heute, 7 * n) : plusTage(naechsterWochentag(plusTage(heute, 1), tag), 7 * (n - 1));
  return plusTage(heute, n);
}

export const TEILE = {
  tag: { typ: 'regelmaessig', max: 'maxTag', standard: 3, schluessel: h => h, beginn: h => h, spaeter: h => plusTage(h, 1) },
  woche: { typ: 'selten', max: 'maxWoche', standard: 1, schluessel: montag, beginn: montag, spaeter: h => plusTage(montag(h), 7) },
  monat: { typ: 'strategisch', max: 'maxMonat', standard: 1, schluessel: h => h.slice(0, 7), beginn: h => h.slice(0, 7) + '-01', spaeter: h => plusMonate(h.slice(0, 7) + '-01', 1) }
};
export const teilVon = typ => Object.keys(TEILE).find(k => TEILE[k].typ === typ);
export const faellig = (a, heute) => !a.pausiert && !a.fertig && a.faellig <= heute;
export const erledigtSeit = (a, beginn) => !!a.zuletzt && a.zuletzt >= beginn;
// Strategisch: Reihenfolge der Erstellung, von Hand änderbar. Sonst: am längsten überfällig zuerst.
export const nachRang = typ => typ === 'strategisch'
  ? (a, b) => (a.reihenfolge ?? a.erstellt) - (b.reihenfolge ?? b.erstellt) || (a.id < b.id ? -1 : 1)
  : (a, b) => (a.faellig < b.faellig ? -1 : a.faellig > b.faellig ? 1 : a.erstellt - b.erstellt || (a.id < b.id ? -1 : 1));

// Verteilt die Aufgaben auf Tag, Woche und Monat.
// - Unerledigtes bleibt stehen und zählt in der neuen Runde mit.
// - Erledigtes belegt seinen Platz bis zum Ende der Runde, es rückt also nichts nach.
// - Pausierte, gelöschte und verschobene Aufgaben machen ihren Platz frei.
export function verteile(plan, aufgaben, einstellungen, heute) {
  const nachId = new Map(aufgaben.map(a => [a.id, a])), neu = {};
  for (const [teil, t] of Object.entries(TEILE)) {
    const key = t.schluessel(heute), beginn = t.beginn(heute), max = einstellungen?.[t.max] ?? t.standard, alt = plan?.[teil];
    const gleich = alt?.key === key, altBeginn = alt?.key?.length === 7 ? alt.key + '-01' : alt?.key;
    let ids = (alt?.ids || []).filter(id => { const a = nachId.get(id); return a && a.typ === t.typ && (gleich ? faellig(a, heute) || !a.pausiert && erledigtSeit(a, beginn) : faellig(a, heute) && !erledigtSeit(a, altBeginn)); });
    if (!gleich) ids = ids.slice(0, max);
    if (ids.length < max) ids.push(...aufgaben.filter(a => a.typ === t.typ && faellig(a, heute) && !ids.includes(a.id)).sort(nachRang(t.typ)).slice(0, max - ids.length).map(a => a.id));
    neu[teil] = { key, ids };
  }
  return neu;
}
export const gleicherPlan = (a, b) => !!a && Object.keys(TEILE).every(k => a[k]?.key === b[k].key && a[k].ids.join() === b[k].ids.join());

// Felder, die sich beim Erledigen ändern. "vorher" macht das Abhaken rückgängig machbar.
export function erledigen(a, heute, wer) {
  return {
    zuletzt: heute, zuletztVon: wer || '', fertig: !a.rhythmus, faellig: naechsteFaelligkeit(a.rhythmus, heute) || a.faellig,
    ...(a.typ === 'strategisch' && a.rhythmus ? { reihenfolge: Date.now() } : {}),
    vorher: { zuletzt: a.zuletzt || null, zuletztVon: a.zuletztVon || '', faellig: a.faellig, reihenfolge: a.reihenfolge ?? a.erstellt }
  };
}
export const zuruecknehmen = a => ({ ...a.vorher, fertig: false, vorher: null });

export function rhythmusText(r) {
  if (!r) return 'einmalig';
  const tage = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
  const w = { tag: ['täglich', 'Tage'], woche: ['wöchentlich', 'Wochen'], monat: ['monatlich', 'Monate'] }[r.einheit];
  if (r.einheit === 'woche' && r.tag != null) return r.n === 1 ? 'jeden ' + tage[r.tag] : `alle ${r.n} Wochen am ${tage[r.tag]}`;
  return r.n === 1 ? w[0] : `alle ${r.n} ${w[1]}`;
}
