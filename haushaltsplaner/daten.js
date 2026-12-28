// Verbindung zur gemeinsamen Datenbank. Die Oberfläche kennt nur dieses Modul.
import { firebaseConfig } from './config.js';
import * as fb from './firebase.js';
import { heuteIso, plusTage } from './logik.js';

export const SAMMLUNGEN = ['haushalt', 'aufgaben', 'einkauf', 'gerichte', 'essen', 'personen'];
export const S = Object.fromEntries(SAMMLUNGEN.map(s => [s, new Map()]));
export const eingerichtet = !!(firebaseConfig.apiKey && firebaseConfig.projectId);
export const projekt = firebaseConfig.projectId;
export const neueId = () => [...crypto.getRandomValues(new Uint8Array(15))].map(b => 'abcdefghijklmnopqrstuvwxyz012345'[b & 31]).join('');

let db, auth, demo = false, stand = {}, abmelder = [];
let melde = () => {}, status = () => {}, fehler = () => {};
export const istDemo = () => demo;
export const allesGeladen = () => demo || SAMMLUNGEN.every(s => stand[s] !== undefined);
export const vomServer = () => demo || SAMMLUNGEN.every(s => stand[s] === true);

export function verbinde(rueckrufe) {
  ({ melde, status, fehler } = rueckrufe);
  if (!eingerichtet) return status('einrichten');
  const app = fb.initializeApp(firebaseConfig);
  db = fb.initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: fb.persistentLocalCache({ tabManager: fb.persistentMultipleTabManager() }) });
  auth = fb.getAuth(app); auth.languageCode = 'de';
  fb.onAuthStateChanged(auth, u => {
    abmelder.forEach(f => f()); abmelder = []; stand = {}; SAMMLUNGEN.forEach(s => S[s].clear());
    if (!u) return status('anmelden');
    const ich = { uid: u.uid, name: u.displayName || u.email || '', email: (u.email || '').toLowerCase() };
    status('laden', ich);
    for (const s of SAMMLUNGEN) {
      let q = fb.collection(db, s);
      if (s === 'essen') q = fb.query(q, fb.where('tag', '>=', plusTage(heuteIso(), -35)));
      abmelder.push(fb.onSnapshot(q, { includeMetadataChanges: true }, snap => {
        for (const c of snap.docChanges({ includeMetadataChanges: true })) c.type === 'removed' ? S[s].delete(c.doc.id) : S[s].set(c.doc.id, { ...c.doc.data(), id: c.doc.id });
        // Leerer Zwischenspeicher ohne Netz heißt nicht, dass es keine Daten gibt.
        if (snap.metadata.fromCache && snap.empty && stand[s] === undefined && navigator.onLine) return;
        stand[s] = !snap.metadata.fromCache;
        if (allesGeladen()) status('bereit', ich);
        melde();
      }, e => { abmelder.forEach(f => f()); abmelder = []; status(e.code === 'permission-denied' ? 'gesperrt' : 'fehler', ich, e); }));
    }
  });
}
export async function anmelden() {
  const p = new fb.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
  await fb.signInWithPopup(auth, p);
}
export async function abmelden() {
  if (demo) return location.reload();
  abmelder.forEach(f => f()); abmelder = [];
  await fb.signOut(auth);
  try { await fb.terminate(db); await fb.clearIndexedDbPersistence(db); } catch (e) { console.warn(e); }
  location.reload();
}

// Schreiben wartet absichtlich nicht auf den Server: Offline landet es im
// Zwischenspeicher und wird später übertragen.
const ohneId = ({ id, ...d }) => d;
export function setze(s, d) {
  if (demo) { S[s].set(d.id, structuredClone(d)); return melde(); }
  fb.setDoc(fb.doc(db, s, d.id), ohneId(d)).catch(fehler);
}
export function aendere(s, id, teil) {
  if (demo) { S[s].set(id, { ...S[s].get(id), ...structuredClone(teil) }); return melde(); }
  fb.updateDoc(fb.doc(db, s, id), teil).catch(fehler);
}
export function loesche(s, id) {
  if (demo) { S[s].delete(id); return melde(); }
  fb.deleteDoc(fb.doc(db, s, id)).catch(fehler);
}
export async function setzeViele(liste) { // [[sammlung, dokument], ...]
  if (demo) { for (const [s, d] of liste) S[s].set(d.id, structuredClone(d)); return melde(); }
  for (let i = 0; i < liste.length; i += 400) {
    const b = fb.writeBatch(db); for (const [s, d] of liste.slice(i, i + 400)) b.set(fb.doc(db, s, d.id), ohneId(d)); await b.commit();
  }
}
// Der gemeinsame Plan: Öffnen zwei Geräte gleichzeitig die App, gewinnt eines und das andere übernimmt.
export async function planAbgleichen(rechne) {
  if (demo) { const n = rechne(S.haushalt.get('plan')); if (n) S.haushalt.set('plan', { id: 'plan', ...n }); return; }
  const ref = fb.doc(db, 'haushalt', 'plan');
  await fb.runTransaction(db, async t => { const alt = await t.get(ref), n = rechne(alt.data()); if (n) t.set(ref, n); });
}

export function starteDemo() {
  demo = true; const h = heuteIso(), t = Date.now(); let i = 0;
  const a = (titel, typ, kategorie, rhythmus, seit, person = '', mehr = {}) => { const id = 'demo' + ++i; S.aufgaben.set(id, { id, titel, typ, kategorie, rhythmus, faellig: plusTage(h, -seit), person, erstellt: t + i, reihenfolge: t + i, pausiert: false, fertig: false, notiz: '', ...mehr }); };
  S.personen.set('p1', { id: 'p1', name: 'Alex', email: 'demo@example.com' }); S.personen.set('p2', { id: 'p2', name: 'Kim' });
  a('Saugen', 'regelmaessig', 'Boden', { n: 4, einheit: 'tag' }, 2, 'p1'); a('Bad putzen', 'regelmaessig', 'Bad', { n: 1, einheit: 'woche' }, 1, 'p2'); a('Wäsche waschen', 'regelmaessig', 'Wäsche', { n: 3, einheit: 'tag' }, 0); a('Müll rausbringen', 'regelmaessig', 'Küche', { n: 1, einheit: 'woche', tag: 3 }, -2, 'p1'); a('Blumen gießen', 'regelmaessig', 'Pflanzen', { n: 5, einheit: 'tag' }, 0, 'p2');
  a('Fußleisten abstauben', 'selten', 'Boden', { n: 3, einheit: 'monat' }, 6); a('Fenster putzen', 'selten', 'Fenster', { n: 4, einheit: 'monat' }, 3, 'p1'); a('Backofen reinigen', 'selten', 'Küche', { n: 2, einheit: 'monat' }, 0, '', { pausiert: true });
  a('Abstellkammer optimieren', 'strategisch', 'Ordnung', null, 9); a('Versicherungen vergleichen', 'strategisch', 'Papierkram', null, 5, 'p2'); a('Keller ausmisten', 'strategisch', 'Ordnung', null, 1);
  const g = (id, name, zutaten) => S.gerichte.set(id, { id, name, zutaten, notiz: '' });
  g('g1', 'Spaghetti mit Tomatensoße', ['500 g Spaghetti', '2 Dosen Tomaten', '1 Zwiebel', 'Parmesan']); g('g2', 'Linsensuppe', ['250 g rote Linsen', '3 Möhren', '1 Zwiebel']); g('g3', 'Ofengemüse mit Feta', ['1 kg Kartoffeln', '2 Paprika', '1 Feta']);
  ['g1', 'g3', 'g2'].forEach((x, n) => S.essen.set('e' + n, { id: 'e' + n, tag: plusTage(h, n), gericht: x, text: S.gerichte.get(x).name, erstellt: t + n, uebernommen: false }));
  ['Milch', 'Haferflocken', 'Spülmittel', '1 kg Äpfel', 'Zahnpasta', 'Möhren', 'Toilettenpapier'].forEach((x, n) => S.einkauf.set('k' + n, { id: 'k' + n, text: x, mal: 1, erledigt: n === 1, erstellt: t + n }));
  status('bereit', { uid: 'p1', name: 'Alex', email: 'demo@example.com' }); melde();
}
