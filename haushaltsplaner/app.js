import * as D from './daten.js';
import * as L from './logik.js';
import * as E from './einkauf.js';

const $ = i => document.getElementById(i), S = D.S;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const liste = s => [...S[s].values()], sort = (a, f) => a.sort((x, y) => String(f(x)).localeCompare(String(f(y)), 'de', { numeric: true }));
const TYP = { regelmaessig: 'Regelmäßig', selten: 'Selten', strategisch: 'Strategisch' };
const RUNDE = { tag: 'Heute dran', woche: 'Diese Woche', monat: 'Diesen Monat' };
const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const KAT = ['Küche', 'Bad', 'Boden', 'Wäsche', 'Fenster', 'Pflanzen', 'Ordnung', 'Papierkram', 'Draußen'];
let ich = null, offen = null, bereit = false, filter = { typ: 'regelmaessig' }, nurMeine = false, woche = 0, toastT, planT;
try { nurMeine = localStorage.getItem('haushalt-nurmeine') === '1'; } catch {}

const datum = (iso, o) => new Date(iso + 'T12:00:00Z').toLocaleDateString('de-DE', { timeZone: 'UTC', ...o });
const kurz = iso => datum(iso, { day: 'numeric', month: 'long' });
const heute = () => L.heuteIso();
const einst = () => S.haushalt.get('einstellungen') || {};
const person = id => S.personen.get(id);
const meinePerson = () => liste('personen').find(p => p.email && p.email === ich?.email);
const nameVon = id => person(id)?.name || '';
const toast = (t, f, l = 'Rückgängig') => { clearTimeout(toastT); const e = $('toast'); e.replaceChildren(t); if (f) { const b = document.createElement('button'); b.textContent = l; b.onclick = () => { e.hidden = true; f(); }; e.append(b); } e.hidden = false; toastT = setTimeout(() => e.hidden = true, f ? 8000 : 4000); };

/* Aufgabenplan: anzeigen sofort, gemeinsam speichern, sobald der Serverstand da ist */
// Solange die neue Runde noch nicht auf dem Server steht (oder offline), gilt die zuletzt hier gezeigte.
let lokal = null; try { lokal = JSON.parse(localStorage.getItem('haushalt-plan')); } catch {}
const basis = alt => Object.fromEntries(Object.entries(L.TEILE).map(([k, t]) => { const key = t.schluessel(heute()); return [k, alt?.[k]?.key !== key && lokal?.[k]?.key === key ? lokal[k] : alt?.[k]]; }));
const plan = () => {
  const n = L.verteile(basis(S.haushalt.get('plan')), liste('aufgaben'), einst(), heute());
  if (!L.gleicherPlan(lokal, n)) { lokal = n; if (!D.istDemo()) try { localStorage.setItem('haushalt-plan', JSON.stringify(n)); } catch {} }
  return n;
};
function planSpeichern() {
  clearTimeout(planT); planT = setTimeout(async () => {
    if (!D.vomServer() || !navigator.onLine || L.gleicherPlan(S.haushalt.get('plan'), plan())) return;
    try { await D.planAbgleichen(alt => { const n = L.verteile(basis(alt), liste('aufgaben'), einst(), heute()); return L.gleicherPlan(alt, n) ? null : n; }); }
    catch (e) { console.warn('Plan wird später abgeglichen', e); }
  }, 700);
}

/* Ansichten */
const faelligText = (a, h) => { const n = L.abstand(a.faellig, h); return n > 0 ? `<span class="rot">seit ${n} ${n === 1 ? 'Tag' : 'Tagen'} fällig</span>` : n === 0 ? 'heute fällig' : n === -1 ? 'morgen fällig' : 'fällig am ' + kurz(a.faellig); };
function aufgabe(a, o = {}) {
  const h = heute(), fertig = o.beginn ? L.erledigtSeit(a, o.beginn) : a.fertig;
  const info = [a.kategorie && esc(a.kategorie), esc(nameVon(a.person)), !o.beginn && L.rhythmusText(a.rhythmus), a.pausiert ? 'pausiert' : fertig ? 'erledigt' + (a.zuletztVon ? ' von ' + esc(a.zuletztVon) : '') : (a.typ === 'regelmaessig' || !o.beginn && (a.typ === 'selten' || a.faellig > h)) && faelligText(a, h)].filter(Boolean).join(' · ');
  return `<div class="auf ${fertig ? 'fertig' : ''} ${a.pausiert ? 'pause' : ''}"><button class="hak" role="checkbox" aria-checked="${fertig}" aria-label="${esc(a.titel)} erledigt" data-do="hak" data-id="${esc(a.id)}" data-an="${fertig ? 1 : ''}"></button>
  <button class="titel" data-do="aufgabe" data-id="${esc(a.id)}"><strong>${esc(a.titel)}</strong><span class="klein soft">${info}</span></button>
  ${o.beginn ? (fertig ? '' : `<button class="text klein" data-do="spaeter" data-id="${esc(a.id)}">Später</button>`) : o.pfeile ? `<div class="pfeile"><button data-do="rang" data-id="${esc(a.id)}" data-n="-1" aria-label="Nach oben" ${o.erste ? 'disabled' : ''}>↑</button><button data-do="rang" data-id="${esc(a.id)}" data-n="1" aria-label="Nach unten" ${o.letzte ? 'disabled' : ''}>↓</button></div>` : a.fertig ? '' : `<button class="text klein" data-do="pause" data-id="${esc(a.id)}">${a.pausiert ? 'Fortsetzen' : 'Pausieren'}</button>`}</div>`;
}
function zeigeHeute() {
  const h = heute(), p = plan(), meine = meinePerson(), mein = a => !nurMeine || !meine || !a.person || a.person === meine.id;
  const tag = p.tag.ids.map(i => S.aufgaben.get(i)).filter(Boolean), ok = tag.filter(a => L.erledigtSeit(a, h)).length;
  $('kopf').innerHTML = `<div class="oben"><div><p class="soft">${datum(h, { weekday: 'long' })}</p><h1>${kurz(h)}</h1></div><button class="zahnrad" data-do="einstellungen" aria-label="Einstellungen"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200"/></svg></button></div>${tag.length ? `<div class="stand" aria-hidden="true">${tag.map((_, i) => `<i class="${i < ok ? 'an' : ''}"></i>`).join('')}</div><p style="margin-top:8px">${ok === tag.length ? 'Für heute alles erledigt' : `${ok} von ${tag.length} erledigt`}</p>` : ''}`;
  $('wer').innerHTML = liste('personen').length > 1 && meine ? [['', 'Alle'], ['1', 'Für mich']].map(([v, t]) => `<button data-do="meine" data-v="${v}" aria-pressed="${nurMeine === !!v}">${t}</button>`).join('') : '';
  const e = liste('essen').filter(x => x.tag === h);
  $('heute').innerHTML = !S.aufgaben.size ? `<div class="runde"><h2>Noch keine Aufgaben</h2><p class="soft" style="margin:6px 0 14px">Leg eure Aufgaben an. Danach stehen hier jeden Tag bis zu ${einst().maxTag ?? 3} davon, dazu eine seltene pro Woche und eine strategische pro Monat.</p><button class="haupt" data-do="aufgabe">Erste Aufgabe anlegen</button></div>`
    : Object.entries(L.TEILE).map(([k, t]) => { const alle = p[k].ids.map(i => S.aufgaben.get(i)).filter(Boolean), l = alle.filter(mein); return `<div class="runde"><h2>${RUNDE[k]}</h2>${l.map(a => aufgabe(a, { beginn: t.beginn(h) })).join('') || `<p class="leer">${alle.length ? 'Nichts für dich dabei.' : { tag: 'Heute ist nichts fällig.', woche: 'Diese Woche steht nichts Seltenes an.', monat: 'Keine strategische Aufgabe offen.' }[k]}</p>`}</div>`; }).join('');
  $('heute').innerHTML += e.length ? `<a class="essenheute" href="#essen" style="text-decoration:none">Heute gibt es<strong>${e.map(x => esc(x.text)).join(', ')}</strong></a>` : '';
}
const strategieListe = () => liste('aufgaben').filter(a => a.typ === 'strategisch' && !a.fertig).sort(L.nachRang('strategisch'));
const kategorien = () => [...new Set([...liste('aufgaben').map(a => a.kategorie).filter(Boolean)])].sort((a, b) => a.localeCompare(b, 'de'));
const optionen = (l, w) => l.map(([v, t]) => `<option value="${esc(v)}" ${v === w ? 'selected' : ''}>${esc(t)}</option>`).join('');
function zeigeAufgaben() {
  $('f-typ').innerHTML = [...Object.entries(TYP), ['fertig', 'Erledigt']].map(([k, t]) => `<button data-do="typ" data-v="${k}" aria-pressed="${filter.typ === k}">${t}</button>`).join('');
  const kat = $('q-kat').value, per = $('q-per').value;
  $('q-kat').innerHTML = optionen([['', 'Alle Kategorien'], ...kategorien().map(k => [k, k])], kat);
  $('q-per').innerHTML = optionen([['', 'Alle Personen'], ['-', 'Niemand zugewiesen'], ...sort(liste('personen'), p => p.name).map(p => [p.id, p.name])], per);
  const q = $('q-text').value.toLowerCase().trim(), k = $('q-kat').value, w = $('q-per').value, frei = !q && !k && !w;
  let l = filter.typ === 'fertig' ? liste('aufgaben').filter(a => a.fertig).sort((a, b) => a.zuletzt < b.zuletzt ? 1 : -1) : filter.typ === 'strategisch' ? strategieListe() : liste('aufgaben').filter(a => a.typ === filter.typ && !a.fertig).sort((a, b) => a.pausiert - b.pausiert || L.nachRang('')(a, b));
  l = l.filter(a => a.titel.toLowerCase().includes(q) && (!k || a.kategorie === k) && (!w || (w === '-' ? !person(a.person) : a.person === w)));
  const str = filter.typ === 'strategisch';
  $('aufgaben').innerHTML = (str && l.length > 1 ? `<p class="soft klein" style="margin-top:14px">${frei ? 'Die oberste kommt als Nächstes dran. Mit den Pfeilen änderst du die Reihenfolge.' : 'Zum Umsortieren Suche und Filter leeren.'}</p>` : '') + l.map((a, i) => aufgabe(a, { pfeile: str && frei, erste: !i, letzte: i === l.length - 1 })).join('') || `<p class="leer">${frei ? { fertig: 'Einmalige Aufgaben landen hier, sobald sie erledigt sind.', strategisch: 'Noch keine strategischen Aufgaben, zum Beispiel „Abstellkammer optimieren“.', selten: 'Noch keine seltenen Aufgaben, zum Beispiel „Fenster putzen“.', regelmaessig: 'Noch keine regelmäßigen Aufgaben, zum Beispiel „Saugen“.' }[filter.typ] : 'Dazu passt keine Aufgabe.'}</p>`;
}
function zeigeEinkauf() {
  const l = liste('einkauf').sort((a, b) => a.erstellt - b.erstellt), auf = l.filter(x => !x.erledigt), ab = l.filter(x => x.erledigt);
  const z = x => `<div class="auf ${x.erledigt ? 'fertig' : ''}"><button class="hak" role="checkbox" aria-checked="${!!x.erledigt}" aria-label="${esc(x.text)}" data-do="ehak" data-id="${esc(x.id)}"></button><button class="titel" data-do="eintrag" data-id="${esc(x.id)}"><strong>${x.mal > 1 ? x.mal + ' × ' : ''}${esc(x.text)}</strong>${x.fuer ? `<span class="klein soft">für ${esc(x.fuer)}</span>` : ''}</button><span></span></div>`;
  const kats = E.listeVon(einst()), gelernt = S.haushalt.get('einkaufswissen')?.zuordnung, gruppen = new Map(kats.map(k => [k, []]));
  auf.forEach(x => gruppen.get(E.kategorieVon(x.text, gelernt, kats)).push(x));
  $('einkauf').innerHTML = ([...gruppen].filter(([, g]) => g.length).map(([k, g]) => `<div class="abt"><h2>${esc(k)}</h2>${g.map(z).join('')}</div>`).join('') || `<p class="leer">${ab.length ? 'Alles im Wagen.' : 'Die Liste ist leer. Zutaten kommen auch direkt aus dem Essensplan.'}</p>`) + (ab.length ? `<div class="runde"><div class="kopf" style="margin:0"><h2>Abgehakt</h2><button class="text" data-do="aufraeumen">Abgehakte entfernen</button></div>${ab.map(z).join('')}</div>` : '');
  $('d-einkauf').innerHTML = [...new Set(liste('gerichte').flatMap(g => g.zutaten || []))].slice(0, 300).map(t => `<option value="${esc(t)}">`).join('');
}
function zeigeEssen() {
  const h = heute(), mo = L.plusTage(L.montag(h), woche * 7), so = L.plusTage(mo, 6), fehlt = [];
  $('wochentitel').textContent = woche === 0 ? 'Diese Woche' : woche === 1 ? 'Nächste Woche' : `${datum(mo, { day: 'numeric', month: 'numeric' })} bis ${datum(so, { day: 'numeric', month: 'numeric' })}`;
  document.querySelector('[data-do=woche][data-n="-1"]').disabled = woche <= -4;
  const tage = TAGE.map((t, i) => { const d = L.plusTage(mo, i), l = liste('essen').filter(x => x.tag === d).sort((a, b) => a.erstellt - b.erstellt);
    return `<div class="tagz ${d === h ? 'istheute' : ''}"><div><b>${+d.slice(8)}</b>${t.slice(0, 2)}</div><div>${l.map(x => { const z = S.gerichte.get(x.gericht)?.zutaten?.length; if (z && !x.uebernommen && d >= h) fehlt.push(x.id); return `<div class="mahl"><button class="titel" data-do="mahl" data-id="${esc(x.id)}">${esc(x.text)}</button>${z ? x.uebernommen ? '<span class="klein soft">auf der Liste</span>' : `<button class="text" data-do="zutaten" data-id="${esc(x.id)}">Zutaten einkaufen</button>` : ''}</div>`; }).join('')}<button class="text klein" data-do="mahl" data-tag="${d}">${l.length ? 'Noch etwas eintragen' : 'Gericht eintragen'}</button></div></div>`; }).join('');
  $('essen').innerHTML = tage + (fehlt.length > 1 ? `<button class="haupt" style="margin-top:20px" data-do="zutaten" data-id="${esc(fehlt.join(' '))}">Alle offenen Zutaten einkaufen</button>` : '');
}
const seite = () => { const h = location.hash.slice(1); return ['aufgaben', 'einkauf', 'essen'].includes(h) ? h : 'heute'; };
function zeige() {
  if (!bereit) return;
  const v = seite();
  for (const s of ['heute', 'aufgaben', 'einkauf', 'essen']) $('v-' + s).hidden = s !== v;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  // Tastaturfokus auf Knöpfen beim Neuzeichnen erhalten
  const f = document.activeElement, wo = f?.dataset?.do && !f.closest('dialog') ? `[data-do="${f.dataset.do}"]` + (f.dataset.id ? `[data-id="${CSS.escape(f.dataset.id)}"]` : '') + (f.dataset.n ? `[data-n="${f.dataset.n}"]` : '') : null;
  ({ heute: zeigeHeute, aufgaben: zeigeAufgaben, einkauf: zeigeEinkauf, essen: zeigeEssen })[v]();
  if (wo && !f.isConnected) $('v-' + v).querySelector(wo)?.focus({ preventScroll: true });
  const n = $('hinweis'); n.textContent = D.istDemo() ? 'Demo mit Beispieldaten. Nichts wird gespeichert.' : !navigator.onLine ? 'Offline. Änderungen werden später übertragen.' : ''; n.hidden = !n.textContent;
}

/* Dialoge */
const feld = (id, l, h) => `<div class="f"><label for="${id}">${l}</label>${h}</div>`;
const ein = (id, l, v, x = '') => feld(id, l, `<input id="${id}" value="${esc(v)}" autocomplete="off" ${x}>`);
const wahl = (n, l, w) => `<div class="chips">${l.map(([v, t]) => `<label><input type="radio" name="${n}" id="${n}-${v}" value="${v}" ${v === w ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>`;
const rahmen = (t, h, weg) => `<form novalidate><div class="kopf"><h2>${t}</h2><button type="button" class="text" data-do="zu">Abbrechen</button></div>${h}<p class="fehler" id="x-err" role="alert" hidden></p><div class="akt">${weg ? `<button type="button" class="text rot" data-do="weg">${weg}</button>` : '<span></span>'}<button class="haupt">Speichern</button></div></form>`;
const wert = i => $(i)?.value.trim() ?? '', gewaehlt = n => document.querySelector(`#blatt input[name="${n}"]:checked`)?.value;
const fehler = t => { const e = $('x-err'); if (!e) return toast(t); e.textContent = t; e.hidden = !t; if (t) e.scrollIntoView({ block: 'nearest' }); };
const STD = { regelmaessig: { n: 1, einheit: 'woche' }, selten: { n: 3, einheit: 'monat' }, strategisch: null };
const F = {
  aufgabe: {
    bau(a, x) { const typ = x?.typ || (TYP[filter.typ] && seite() === 'aufgaben' ? filter.typ : 'regelmaessig'), r = x ? x.rhythmus : STD[typ];
      return rahmen(x ? 'Aufgabe bearbeiten' : 'Neue Aufgabe', ein('x-titel', 'Was ist zu tun?', x?.titel, 'maxlength="120"') + `<div class="f"><span>Art</span>${wahl('typ', Object.entries(TYP), typ)}<p class="klein soft" id="x-typinfo" style="margin-top:6px"></p></div>` +
        `<div class="zwei">${feld('x-einheit', 'Wiederholung', `<select id="x-einheit">${optionen([['', 'Einmalig'], ['tag', 'Nach Tagen'], ['woche', 'Nach Wochen'], ['monat', 'Nach Monaten']], r?.einheit || '')}</select>`)}<div id="w-n">${ein('x-n', 'Alle wie viele?', r?.n ?? 1, 'inputmode="numeric" maxlength="3"')}</div></div>` +
        `<div id="w-tag">${feld('x-tag', 'Fester Wochentag', `<select id="x-tag">${optionen([['', 'Keiner, zählt ab dem Erledigen'], ...TAGE.map((t, i) => [String(i), t])], r?.tag != null ? String(r.tag) : '')}</select>`)}</div>` +
        ein('x-ab', x ? 'Nächstes Mal fällig' : 'Zum ersten Mal fällig', x?.faellig || heute(), 'type="date"') +
        `<div class="zwei">${ein('x-kat', 'Kategorie', x?.kategorie, 'list="x-kats" maxlength="40"')}${feld('x-per', 'Zuständig', `<select id="x-per">${optionen([['', 'Alle'], ...sort(liste('personen'), p => p.name).map(p => [p.id, p.name])], x?.person || '')}</select>`)}</div><datalist id="x-kats">${[...new Set([...kategorien(), ...KAT])].map(k => `<option value="${esc(k)}">`).join('')}</datalist>` +
        feld('x-notiz', 'Notiz', `<textarea id="x-notiz" rows="2" maxlength="1000">${esc(x?.notiz)}</textarea>`) + `<label class="schalter"><input type="checkbox" id="x-pause" ${x?.pausiert ? 'checked' : ''}>Pausiert</label>`, x && 'Aufgabe löschen'); },
    sync(e) { if (e?.name === 'typ' && !offen.x) { const r = STD[e.value]; $('x-einheit').value = r?.einheit || ''; $('x-n').value = r?.n || 1; }
      const u = $('x-einheit').value; $('w-n').hidden = !u; $('w-tag').hidden = u !== 'woche';
      if (e?.id === 'x-tag' && e.value) $('x-ab').value = L.naechsterWochentag(heute(), +e.value);
      $('x-typinfo').textContent = { regelmaessig: `Bis zu ${einst().maxTag ?? 3} am Tag.`, selten: `Bis zu ${einst().maxWoche ?? 1} pro Woche.`, strategisch: `Bis zu ${einst().maxMonat ?? 1} im Monat, der Reihe nach.` }[gewaehlt('typ')]; },
    sichern(x) { const t = wert('x-titel'), u = $('x-einheit').value, n = +wert('x-n'), ab = $('x-ab').value, typ = gewaehlt('typ'), tag = $('x-tag').value;
      if (!t) return fehler('Bitte gib ein, was zu tun ist.'); if (u && !(Number.isInteger(n) && n >= 1 && n <= 365)) return fehler('Bitte gib bei der Wiederholung eine Zahl von 1 bis 365 ein.'); if (!ab) return fehler('Bitte wähle ein Datum.');
      const jetzt = Date.now(), neu = { titel: t, typ, kategorie: wert('x-kat'), person: $('x-per').value, notiz: wert('x-notiz'), pausiert: $('x-pause').checked, faellig: ab, rhythmus: u ? { n, einheit: u, ...(u === 'woche' && tag ? { tag: +tag } : {}) } : null };
      if (x) D.aendere('aufgaben', x.id, { ...neu, ...(x.fertig && (u || ab !== x.faellig) ? { fertig: false, vorher: null } : {}) }); else D.setze('aufgaben', { id: D.neueId(), ...neu, erstellt: jetzt, reihenfolge: jetzt, fertig: false, zuletzt: null });
      if (seite() === 'aufgaben') filter.typ = typ; return true; },
    weg(x) { D.loesche('aufgaben', x.id); toast('Aufgabe gelöscht', () => D.setze('aufgaben', x)); }, slot: 'aufgaben'
  },
  eintrag: {
    bau: (a, x) => rahmen('Eintrag ändern', ein('x-titel', 'Was?', x.text, 'maxlength="120"') + ein('x-n', 'Wie oft?', x.mal || 1, 'inputmode="numeric" maxlength="3"') + feld('x-abt', 'Kategorie', `<select id="x-abt">${optionen(E.listeVon(einst()).map(k => [k, k]), E.kategorieVon(x.text, S.haushalt.get('einkaufswissen')?.zuordnung, E.listeVon(einst())))}</select>`) + '<p class="klein soft">Die App merkt sich deine Zuordnung fürs nächste Mal.</p>', 'Löschen'),
    sichern(x) { const n = +wert('x-n'); if (!wert('x-titel')) return fehler('Der Eintrag braucht einen Namen.'); if (!(Number.isInteger(n) && n > 0)) return fehler('Bitte gib eine Zahl ab 1 ein.'); const t = wert('x-titel'), w = S.haushalt.get('einkaufswissen')?.zuordnung || {}, k = $('x-abt').value;
      if (offen.abtGewaehlt && k !== E.kategorieVon(t, w, E.listeVon(einst()))) D.setze('haushalt', { id: 'einkaufswissen', zuordnung: { ...w, [E.nameOhneMenge(t)]: k } });
      D.aendere('einkauf', x.id, { text: t, mal: n }); return true; },
    sync(e) { if (e?.id === 'x-abt') offen.abtGewaehlt = true; },
    weg(x) { D.loesche('einkauf', x.id); toast('Eintrag gelöscht', () => D.setze('einkauf', x)); }, slot: 'einkauf'
  },
  mahl: {
    bau(a, x) { const tag = x?.tag || a.tag; return rahmen(datum(tag, { weekday: 'long', day: 'numeric', month: 'long' }), ein('x-titel', 'Was gibt es?', x?.text, 'maxlength="120" placeholder="Eintippen oder unten auswählen"') + `<div class="f"><span>Gespeicherte Gerichte</span><div class="chips" id="x-gerichte"></div></div><div id="w-neu"><label class="schalter"><input type="checkbox" id="x-merken">Als neues Gericht speichern</label><div id="w-zut">${feld('x-zut', 'Zutaten, eine pro Zeile', `<textarea id="x-zut" rows="4" maxlength="3000"></textarea>`)}</div></div>` + (x ? ein('x-tagneu', 'Tag', x.tag, 'type="date"') : ''), x && 'Aus dem Plan nehmen'); },
    sync() { const q = wert('x-titel').toLowerCase(), g = sort(liste('gerichte'), g => g.name), da = g.some(g => g.name.toLowerCase() === q), t = q && !da ? g.filter(g => g.name.toLowerCase().includes(q)) : g;
      $('x-gerichte').innerHTML = t.slice(0, 40).map(g => `<button type="button" data-do="nimm" data-id="${esc(g.id)}" aria-pressed="${g.name.toLowerCase() === q}">${esc(g.name)}</button>`).join('') || `<p class="soft klein">${g.length ? 'Kein passendes Gericht gespeichert.' : 'Noch keine Gerichte gespeichert.'}</p>`; $('w-neu').hidden = !q || da; $('w-zut').hidden = !$('x-merken').checked; },
    sichern(x, a) { const t = wert('x-titel'), tag = x ? $('x-tagneu').value : a.tag; if (!t) return fehler('Bitte gib ein, was es gibt.'); if (!tag) return fehler('Bitte wähle einen Tag.');
      let g = liste('gerichte').find(g => g.name.toLowerCase() === t.toLowerCase()); if (!g && $('x-merken').checked) { g = { id: D.neueId(), name: t, zutaten: zeilen(wert('x-zut')), notiz: '' }; D.setze('gerichte', g); }
      const d = { tag, text: g?.name || t, gericht: g?.id || '' }; if (x) D.aendere('essen', x.id, { ...d, ...(d.gericht !== x.gericht ? { uebernommen: false } : {}) }); else D.setze('essen', { id: D.neueId(), ...d, erstellt: Date.now(), uebernommen: false }); return true; },
    weg(x) { D.loesche('essen', x.id); toast('Aus dem Plan genommen', () => D.setze('essen', x)); }, slot: 'essen'
  },
  gericht: {
    bau: (a, x) => rahmen(x ? 'Gericht bearbeiten' : 'Neues Gericht', ein('x-titel', 'Name', x?.name, 'maxlength="120"') + feld('x-zut', 'Zutaten, eine pro Zeile', `<textarea id="x-zut" rows="7" maxlength="3000" placeholder="500 g Spaghetti">${esc((x?.zutaten || []).join('\n'))}</textarea>`) + feld('x-notiz', 'Rezept, Link oder Notiz', `<textarea id="x-notiz" rows="3" maxlength="5000">${esc(x?.notiz)}</textarea>`) + (/https?:\/\/\S+/.test(x?.notiz || '') ? `<a class="text" target="_blank" rel="noopener" href="${esc(x.notiz.match(/https?:\/\/\S+/)[0])}">Link öffnen</a>` : ''), x && 'Gericht löschen'),
    sichern(x) { const n = wert('x-titel'); if (!n) return fehler('Das Gericht braucht einen Namen.'); if (liste('gerichte').some(g => g.id !== x?.id && g.name.toLowerCase() === n.toLowerCase())) return fehler('Dieses Gericht gibt es schon.');
      const d = { name: n, zutaten: zeilen(wert('x-zut')), notiz: wert('x-notiz') }; if (x) { D.aendere('gerichte', x.id, d); liste('essen').filter(e => e.gericht === x.id && e.text !== n).forEach(e => D.aendere('essen', e.id, { text: n })); } else D.setze('gerichte', { id: D.neueId(), ...d }); return 'gerichte'; },
    weg(x) { D.loesche('gerichte', x.id); toast('Gericht gelöscht', () => D.setze('gerichte', x)); }, slot: 'gerichte'
  },
  gerichte: { bau: () => `<div class="inhalt"><div class="kopf"><h2>Gerichte</h2><button class="text" data-do="zu">Schließen</button></div><div>${sort(liste('gerichte'), g => g.name).map(g => `<div class="reihe"><button data-do="gericht" data-id="${esc(g.id)}"><strong>${esc(g.name)}</strong><br><span class="klein soft">${g.zutaten?.length || 'Keine'} ${g.zutaten?.length === 1 ? 'Zutat' : 'Zutaten'}</span></button></div>`).join('') || '<p class="soft">Gespeicherte Gerichte lassen sich im Essensplan mit einem Tipp eintragen.</p>'}</div><div><button class="haupt" data-do="gericht">Neues Gericht</button></div></div>` },
  person: {
    bau: (a, x) => rahmen(x ? 'Person bearbeiten' : 'Neue Person', ein('x-titel', 'Name', x?.name, 'maxlength="40"') + ein('x-mail', 'Google-Adresse, falls vorhanden', x?.email, 'type="email" inputmode="email" maxlength="120"') + '<p class="klein soft">Mit der Adresse erkennt die App, welche Aufgaben zu wem gehören. Zugang gibt es erst über „Zugang“.</p>', x && x.email !== ich?.email && 'Person löschen'),
    sichern(x) { if (!wert('x-titel')) return fehler('Bitte gib einen Namen ein.'); const d = { name: wert('x-titel'), email: wert('x-mail').toLowerCase() }; x ? D.aendere('personen', x.id, d) : D.setze('personen', { id: D.neueId(), ...d }); return 'einstellungen'; },
    weg(x) { D.loesche('personen', x.id); toast('Person gelöscht', () => D.setze('personen', x)); }, slot: 'personen'
  },
  einstellungen: {
    bau() { const e = einst(), z = S.haushalt.get('zugang')?.emails || [];
      return `<form novalidate><div class="kopf"><h2>Einstellungen</h2><button type="button" class="text" data-do="zu">Schließen</button></div>
      <h3>Höchstens so viele Aufgaben</h3><div class="drei">${ein('x-t', 'Pro Tag', e.maxTag ?? 3, 'inputmode="numeric" maxlength="2"')}${ein('x-w', 'Pro Woche', e.maxWoche ?? 1, 'inputmode="numeric" maxlength="2"')}${ein('x-m', 'Pro Monat', e.maxMonat ?? 1, 'inputmode="numeric" maxlength="2"')}</div>${feld('x-abts', 'Kategorien der Einkaufsliste', `<textarea id="x-abts" rows="7" maxlength="1500">${esc(E.listeVon(e).filter(k => k !== E.SONST).join('\n'))}</textarea>`)}<p class="klein soft">Eine pro Zeile, am besten in der Reihenfolge eures Ladens. „${E.SONST}“ steht immer am Ende.</p><p class="fehler" id="x-err" role="alert" hidden></p><div><button class="haupt">Speichern</button></div>
      <h3>Personen</h3><div>${sort(liste('personen'), p => p.name).map(p => `<div class="reihe"><button type="button" data-do="person" data-id="${esc(p.id)}"><strong>${esc(p.name)}</strong>${p.email ? `<br><span class="klein soft">${esc(p.email)}</span>` : ''}</button></div>`).join('')}</div><div><button type="button" class="zweit" data-do="person">Person hinzufügen</button></div>
      <h3>Zugang</h3><p class="klein soft">Diese Google-Konten dürfen die App nutzen, zusätzlich zur Verwalterin oder zum Verwalter. Nur diese Person kann die Liste ändern.</p><div>${z.map(m => `<div class="reihe"><span>${esc(m)}</span><button type="button" class="text rot" data-do="ausladen" data-id="${esc(m)}">Entfernen</button></div>`).join('')}</div><div class="zeile"><input id="x-ein" type="email" inputmode="email" placeholder="name@gmail.com" aria-label="Google-Adresse einladen"><button type="button" class="zweit" data-do="einladen">Einladen</button></div>
      <h3>Sicherung</h3><div class="akt" style="justify-content:flex-start"><button type="button" class="zweit" data-do="export">Exportieren</button><button type="button" class="zweit" data-do="import">Importieren</button></div>
      <p class="klein soft">Angemeldet als ${esc(ich?.email)}</p><div><button type="button" class="zweit" data-do="abmelden">${D.istDemo() ? 'Demo beenden' : 'Abmelden'}</button></div></form>`; },
    sichern() { const n = ['x-t', 'x-w', 'x-m'].map(i => wert(i) === '' ? NaN : +wert(i)); if (n.some(v => !Number.isInteger(v) || v < 0 || v > 20)) return fehler('Bitte Zahlen von 0 bis 20 eingeben.'); D.setze('haushalt', { ...einst(), id: 'einstellungen', maxTag: n[0], maxWoche: n[1], maxMonat: n[2], abteilungen: [...new Set(zeilen(wert('x-abts')))] }); toast('Gespeichert'); return true; }
  }
};
const zeilen = t => t.split('\n').map(z => z.trim()).filter(Boolean).slice(0, 80);
function oeffne(art, a = {}) {
  const f = F[art], x = a.id && f.slot ? S[f.slot].get(a.id) : null; if (a.id && !x) return;
  offen = { art, a, x: x && structuredClone(x) }; $('blatt').innerHTML = f.bau(a, x); f.sync?.();
  if (!$('blatt').open) $('blatt').showModal(); $('blatt').scrollTop = 0; if (!x && $('x-titel')) $('x-titel').focus();
}
function schliesse() { offen = null; if ($('blatt').open) $('blatt').close(); $('blatt').innerHTML = ''; }

/* Einkauf: gleiche Einträge zusammenzählen statt doppelt aufführen */
function kaufe(texte, fuer = '') {
  const neu = new Map(liste('einkauf').filter(x => !x.erledigt).map(x => [x.text.toLowerCase(), x]));
  for (const t of texte) { const da = neu.get(t.toLowerCase());
    if (da) { da.mal = (da.mal || 1) + 1; const f = [...new Set([...(da.fuer ? da.fuer.split(', ') : []), ...(fuer ? [fuer] : [])])].join(', '); da.fuer = f; D.aendere('einkauf', da.id, { mal: da.mal, fuer: f }); }
    else { const x = { id: D.neueId(), text: t, mal: 1, fuer, erledigt: false, erstellt: Date.now() + neu.size / 1000 }; neu.set(t.toLowerCase(), { ...x }); D.setze('einkauf', x); } }
}
const speichereDatei = (name, inhalt) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([inhalt], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
const text = v => typeof v === 'string', tagOk = v => /^\d{4}-\d\d-\d\d$/.test(v);
const gueltig = { aufgaben: d => text(d.titel) && TYP[d.typ] && tagOk(d.faellig), einkauf: d => text(d.text), gerichte: d => text(d.name) && Array.isArray(d.zutaten), essen: d => text(d.text) && tagOk(d.tag), personen: d => text(d.name) };
function importiere() {
  const f = document.createElement('input'); f.type = 'file'; f.hidden = true; document.body.append(f); f.oncancel = () => f.remove();
  f.onchange = async () => { const d = f.files[0]; f.remove(); if (!d) return; let l = [];
    try { const j = JSON.parse(await d.text()); if (j.app === 'haushalt') for (const s in gueltig) for (const x of j[s] || []) if (/^[\w-]{1,60}$/.test(x?.id) && gueltig[s](x)) l.push([s, x]);
      if (j.app === 'haushalt') { const w = j.einkaufswissen?.zuordnung, e = j.einstellungen;
        if (w && Object.values(w).every(text)) l.push(['haushalt', { id: 'einkaufswissen', zuordnung: w }]);
        if (e && ['maxTag', 'maxWoche', 'maxMonat'].every(k => e[k] == null || Number.isInteger(e[k])) && (!e.abteilungen || e.abteilungen.every(text))) l.push(['haushalt', { ...e, id: 'einstellungen' }]); } } catch {}
    if (!l.length) return toast('Darin steckt keine Sicherung der Haushalts-App.');
    if (!navigator.onLine) return toast('Zum Importieren bitte online sein.');
    try { await D.setzeViele(l); schliesse(); toast(`${l.length} Einträge importiert`); } catch (e) { meldeFehler(e); } };
  f.click();
}

/* Bedienung */
const DO = {
  aufgabe: d => oeffne('aufgabe', { id: d.id }), eintrag: d => oeffne('eintrag', { id: d.id }), mahl: d => oeffne('mahl', { id: d.id, tag: d.tag }), gericht: d => oeffne('gericht', { id: d.id }), gerichte: () => oeffne('gerichte'), person: d => oeffne('person', { id: d.id }), einstellungen: () => oeffne('einstellungen'), zu: schliesse,
  hak(d) { const a = S.aufgaben.get(d.id); if (!a) return;
    if (d.an) { D.aendere('aufgaben', a.id, a.vorher ? L.zuruecknehmen(a) : { fertig: false, zuletzt: null }); return; }
    const alt = structuredClone(a); D.aendere('aufgaben', a.id, L.erledigen(a, heute(), meinePerson()?.name || ich?.name)); toast(a.rhythmus ? `Erledigt, wieder fällig am ${kurz(L.naechsteFaelligkeit(a.rhythmus, heute()))}` : 'Erledigt', () => D.aendere('aufgaben', a.id, { zuletzt: alt.zuletzt || null, zuletztVon: alt.zuletztVon || '', faellig: alt.faellig, fertig: !!alt.fertig, reihenfolge: alt.reihenfolge ?? alt.erstellt, vorher: null })); },
  spaeter(d) { const a = S.aufgaben.get(d.id), alt = a.faellig, bis = L.TEILE[L.teilVon(a.typ)].spaeter(heute()); D.aendere('aufgaben', a.id, { faellig: bis }); toast(`Verschoben auf den ${kurz(bis)}`, () => D.aendere('aufgaben', a.id, { faellig: alt })); },
  pause(d) { const a = S.aufgaben.get(d.id); D.aendere('aufgaben', a.id, { pausiert: !a.pausiert }); toast(a.pausiert ? 'Aufgabe läuft wieder' : 'Aufgabe pausiert'); },
  rang(d) { const l = strategieListe(), i = l.findIndex(a => a.id === d.id), j = i + +d.n; if (i < 0 || !l[j]) return; const r = l.map(a => a.reihenfolge ?? a.erstellt); if (r[i] === r[j]) { l.splice(j, 0, l.splice(i, 1)[0]); l.forEach((a, k) => D.aendere('aufgaben', a.id, { reihenfolge: r[0] + k })); return; } const [x, y] = [l[i].id, l[j].id]; D.aendere('aufgaben', x, { reihenfolge: r[j] }); D.aendere('aufgaben', y, { reihenfolge: r[i] }); },
  typ(d) { filter.typ = d.v; zeige(); }, meine(d) { nurMeine = !!d.v; try { localStorage.setItem('haushalt-nurmeine', nurMeine ? '1' : ''); } catch {} zeige(); },
  ehak(d) { const x = S.einkauf.get(d.id); D.aendere('einkauf', x.id, { erledigt: !x.erledigt }); },
  aufraeumen() { const l = liste('einkauf').filter(x => x.erledigt); l.forEach(x => D.loesche('einkauf', x.id)); toast(`${l.length} ${l.length === 1 ? 'Eintrag' : 'Einträge'} entfernt`, () => l.forEach(x => D.setze('einkauf', x))); },
  woche(d) { woche += +d.n; zeige(); },
  zutaten(d) { let n = 0; for (const id of d.id.split(' ')) { const e = S.essen.get(id), g = S.gerichte.get(e?.gericht); if (!g || e.uebernommen) continue; kaufe(g.zutaten, g.name); n += g.zutaten.length; D.aendere('essen', id, { uebernommen: true }); } toast(`${n} ${n === 1 ? 'Zutat steht' : 'Zutaten stehen'} auf der Einkaufsliste`); },
  nimm(d) { $('x-titel').value = S.gerichte.get(d.id).name; F.mahl.sync(); },
  weg() { const { art, x } = offen; F[art].weg(x); schliesse(); },
  einladen() { const m = wert('x-ein').toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(m)) return fehler('Bitte gib eine vollständige E-Mail-Adresse ein.'); D.setze('haushalt', { id: 'zugang', emails: [...new Set([...(S.haushalt.get('zugang')?.emails || []), m])] }); if (!liste('personen').some(p => p.email === m)) toast('Eingeladen. Die Person kann sich jetzt anmelden.'); setTimeout(() => offen?.art === 'einstellungen' && oeffne('einstellungen'), 50); },
  ausladen(d) { D.setze('haushalt', { id: 'zugang', emails: S.haushalt.get('zugang').emails.filter(m => m !== d.id) }); setTimeout(() => offen?.art === 'einstellungen' && oeffne('einstellungen'), 50); },
  export() { speichereDatei(`haushalt-sicherung-${heute()}.json`, JSON.stringify({ app: 'haushalt', version: 1, einstellungen: S.haushalt.get('einstellungen'), einkaufswissen: S.haushalt.get('einkaufswissen'), ...Object.fromEntries(Object.keys(gueltig).map(s => [s, liste(s)])) }, null, 1)); toast('Exportiert. Die Datei liegt bei deinen Downloads.'); },
  import: importiere, abmelden() { try { localStorage.removeItem('haushalt-plan'); } catch {} if (!D.istDemo() && !navigator.onLine) return fehler('Zum Abmelden bitte online sein, sonst gehen nicht übertragene Änderungen verloren.'); D.abmelden(); },
  async anmelden(d, b) { b.disabled = true; try { await D.anmelden(); } catch (e) { b.disabled = false; const t = { 'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', 'auth/popup-blocked': 'Der Browser hat das Anmeldefenster blockiert. Erlaube Pop-ups für diese Seite.', 'auth/unauthorized-domain': `Die Adresse ${location.hostname} ist in Firebase noch nicht freigegeben (README, Schritt 3).`, 'auth/operation-not-allowed': 'Die Google-Anmeldung ist in Firebase noch nicht eingeschaltet (README, Schritt 3).', 'auth/configuration-not-found': 'Die Google-Anmeldung ist in Firebase noch nicht eingeschaltet (README, Schritt 3).', 'auth/network-request-failed': 'Keine Verbindung zu Google.' }[e.code] ?? `Anmeldung fehlgeschlagen (${e.code || e.message}).`; const p = $('tor').querySelector('.fehler'); p.textContent = t; p.hidden = !t; } },
  demo() { lokal = null; D.starteDemo(); }, neuladen: () => location.reload()
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) DO[b.dataset.do](b.dataset, b); });
$('blatt').addEventListener('submit', e => { e.preventDefault(); if (!offen) return; fehler(''); const { art, x, a } = offen, r = F[art].sichern?.(x, a); if (r === true) schliesse(); else if (r) setTimeout(() => oeffne(r), 30); });
$('blatt').addEventListener('input', e => F[offen?.art]?.sync?.(e.target));
$('blatt').addEventListener('close', () => { if (offen) schliesse(); });
for (const i of ['q-text', 'q-kat', 'q-per']) $(i).addEventListener('input', zeige);
$('neu-einkauf').addEventListener('submit', e => { e.preventDefault(); const t = wert('e-text'); if (t) kaufe(t.split(/\s*[,\n]\s+/).filter(Boolean)); $('e-text').value = ''; $('e-text').focus(); });
addEventListener('hashchange', () => { schliesse(); woche = 0; zeige(); scrollTo(0, 0); });
for (const w of ['online', 'offline']) addEventListener(w, () => { zeige(); planSpeichern(); });
let tagZuletzt = heute(); const tagPruefen = () => { if (heute() !== tagZuletzt) { tagZuletzt = heute(); zeige(); planSpeichern(); } };
setInterval(tagPruefen, 30000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { tagPruefen(); planSpeichern(); } });

/* Start */
const meldeFehler = e => { console.warn(e); toast(e?.code === 'permission-denied' ? 'Das darf nur die Verwalterin oder der Verwalter ändern.' : 'Die Änderung wurde nicht gespeichert. Versuche es noch einmal.'); };
const tor = h => { bereit = false; schliesse(); $('tor').hidden = false; $('app').hidden = $('nav').hidden = $('hinweis').hidden = true; $('tor').innerHTML = `<div class="karte"><h1>Haushalt</h1>${h}</div>`; };
D.verbinde({
  melde() { zeige(); planSpeichern(); },
  fehler: meldeFehler,
  status(s, wer, e) {
    if (s === 'bereit') { ich = wer; if (!bereit) { bereit = true; $('tor').hidden = true; $('app').hidden = $('nav').hidden = false; }
      if (D.vomServer() && !D.istDemo() && !meinePerson() && !person(wer.uid)) D.setze('personen', { id: wer.uid, name: wer.name.split(' ')[0].split('@')[0], email: wer.email }); return; }
    if (s === 'einrichten') return tor('<p>Die App ist noch nicht mit eurer Datenbank verbunden. Trage dafür die Werte aus Firebase in <b>config.js</b> ein. Die README führt Schritt für Schritt durch.</p><button class="haupt" data-do="demo">Demo ansehen</button>');
    if (s === 'anmelden') return tor('<p>Aufgaben, Einkaufsliste und Essensplan für alle im Haushalt.</p><p class="fehler" role="alert" style="color:#c9301c" hidden></p><button class="haupt" data-do="anmelden">Mit Google anmelden</button>');
    if (s === 'laden') return tor('<p>Eure Daten werden geladen.</p>');
    if (s === 'gesperrt') return tor(`<p><b>${esc(wer.email)}</b> hat noch keinen Zugang.</p><p class="soft">Bitte die Person, die den Haushalt verwaltet, dich in den Einstellungen unter „Zugang“ einzuladen. Verwaltest du ihn selbst, prüfe deine Adresse in den Firebase-Regeln.</p><button class="haupt" data-do="neuladen">Noch einmal versuchen</button><button class="zweit" data-do="abmelden">Anderes Konto</button>`);
    tor(`<p>Die Datenbank ist nicht erreichbar (${esc(e?.code || 'unbekannt')}).</p><button class="haupt" data-do="neuladen">Noch einmal versuchen</button>`);
  }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(g => {
  const neu = w => toast('Neue Version verfügbar', () => { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); w.postMessage('aktualisieren'); }, 'Laden');
  const achte = w => w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) neu(w); });
  if (g.waiting && navigator.serviceWorker.controller) neu(g.waiting); achte(g.installing); g.addEventListener('updatefound', () => achte(g.installing));
}).catch(e => console.warn('Offline-Betrieb nicht verfügbar', e));
