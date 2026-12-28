# Haushalt

Gemeinsame Web-App für Aufgaben, Einkaufsliste und Essensplan. Alle melden sich mit ihrem Google-Konto an und sehen denselben Stand. Offline gemachte Änderungen werden später übertragen.

Zum Ausprobieren ohne Einrichtung: Dateien hochladen (Schritt 6), Seite öffnen, **Demo ansehen**.

## Einrichtung

Einmalig, etwa 15 bis 20 Minuten, am besten am Computer. Nur eine Person macht das, sie verwaltet danach den Haushalt. Die Bezeichnungen in Firebase können leicht abweichen.

### 1. Firebase-Projekt anlegen
<https://console.firebase.google.com> öffnen, **Projekt erstellen**, Namen vergeben, zum Beispiel `haushalt`. Google Analytics wird nicht gebraucht. Den kostenlosen Tarif „Spark“ behalten.

### 2. Datenbank anlegen
**Firestore Database** (Bereich „Build“ oder „Datenbanken“) → **Datenbank erstellen** → Standard-Edition → Datenbank-ID `(default)` lassen → Standort **europe-west3 (Frankfurt)** → **Produktionsmodus**. Der Standort lässt sich später nicht ändern.

### 3. Google-Anmeldung einschalten
**Authentication** → **Jetzt starten** → **Anmeldemethode** → **Google** aktivieren, Support-E-Mail wählen, speichern. Andere Methoden ausgeschaltet lassen.
Dann **Einstellungen → Autorisierte Domains → Domain hinzufügen**: `DEINNAME.github.io` (ohne `https://` und ohne Ordner).

### 4. Verbindungsdaten eintragen
**Projekteinstellungen** (Zahnrad) → **Allgemein** → **Meine Apps** → Web-Symbol `</>`, Namen vergeben, Firebase Hosting nicht ankreuzen. Die angezeigten Werte (`apiKey`, `authDomain` und so weiter) in `config.js` zwischen die Anführungszeichen kopieren.

### 5. Zugriffsregeln setzen (wichtig)
In `firestore.rules` den Text `HIER-EURE-ADRESSE-EINTRAGEN` durch die eigene Google-Adresse ersetzen. Den ganzen Inhalt unter **Firestore Database → Regeln** einfügen und **Veröffentlichen**.
Die ausgefüllte Fassung nicht auf GitHub hochladen, sonst ist die Adresse öffentlich.

### 6. Auf GitHub Pages stellen
Neues öffentliches Repository, zum Beispiel `haushalt`. Alle Dateien auf die oberste Ebene hochladen, dann **Settings → Pages → Deploy from a branch → `main` / `(root)`**.

GitHub meldet eventuell einen gefundenen „Google API Key“. Bei Firebase-Web-Apps ist dieser Wert zum Veröffentlichen gedacht. Den Zugriff auf die Daten schützen die Regeln aus Schritt 5.

### 7. Anmelden, einladen, installieren
1. `https://DEINNAME.github.io/haushalt/` öffnen und mit der Adresse aus Schritt 5 anmelden.
2. **Heute → Zahnrad → Zugang**: die Google-Adressen der anderen einladen.
3. Android: in Chrome **App installieren** oder **Zum Startbildschirm hinzufügen**. iPhone: in Safari **Teilen → Zum Home-Bildschirm**.

**Schutz prüfen:** Einmal mit einem nicht eingeladenen Google-Konto anmelden. Es muss „hat noch keinen Zugang“ erscheinen.

## So werden Aufgaben verteilt

| Art | Rhythmus | Reihenfolge |
|---|---|---|
| Regelmäßig | bis zu 3 pro Tag | am längsten überfällig zuerst |
| Selten | bis zu 1 pro Woche (ab Montag) | am längsten überfällig zuerst |
| Strategisch | bis zu 1 pro Kalendermonat | älteste zuerst, mit Pfeilen änderbar |

- Unerledigtes bleibt stehen und zählt in der nächsten Runde mit.
- Erledigtes belegt seinen Platz bis zum Ende der Runde, es rückt nichts nach.
- „Später“ verschiebt auf den nächsten Tag, die nächste Woche oder den nächsten Monat. Ist noch etwas fällig, rückt es nach.
- Der Rhythmus zählt ab dem Tag des Erledigens, außer es ist ein fester Wochentag gewählt.
- Die Höchstzahlen gelten für den ganzen Haushalt und sind in den Einstellungen änderbar.

## Kategorien der Einkaufsliste

Einträge werden automatisch einsortiert, die Wörter dafür stehen in `einkauf.js`. Passt etwas nicht: Eintrag antippen und Kategorie wählen, die App merkt sich das für alle. Namen und Reihenfolge der Kategorien stehen in den Einstellungen.

## Aktualisieren

Geänderte Dateien hochladen, aber **die eigene ausgefüllte `config.js` nicht überschreiben**. Eure Daten liegen in Firebase und bleiben erhalten.

## Ändern

Kein Build-Schritt nötig. Nach jeder Änderung `VERSION` in `sw.js` erhöhen (bei `config.js` nicht nötig). `firebase.js` ist die gebündelte Firebase-Bibliothek 13.5.1 (Apache-Lizenz 2.0), Schrift: Rethink Sans (SIL Open Font License 1.1).
