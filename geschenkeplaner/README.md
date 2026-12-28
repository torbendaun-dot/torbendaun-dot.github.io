# Geschenkeplaner

Eine Web-App fürs Handy: Personen und Anlässe anlegen, Geschenkideen und Preise notieren, Einzel- und Gruppengeschenke planen, frühere Geschenke nachschlagen und sich rechtzeitig erinnern lassen.

- Läuft nach dem ersten Laden komplett offline.
- Alle Daten bleiben auf dem Gerät. Es gibt keinen Server, kein Konto und kein Tracking.
- Vorschläge kommen aus einer eingebauten Ideensammlung.

## Auf GitHub Pages veröffentlichen

1. Neues öffentliches Repository anlegen, zum Beispiel `geschenkeplaner`.
2. Alle Dateien dieses Ordners hochladen (**Add file → Upload files**). `index.html` muss auf der obersten Ebene liegen.
3. **Settings → Pages** öffnen, bei **Source** „Deploy from a branch“ wählen, Branch `main`, Ordner `/ (root)`, speichern.
4. Nach kurzer Zeit steht dort die Adresse, etwa `https://DEINNAME.github.io/geschenkeplaner/`.

## Auf Android installieren

Adresse in Chrome öffnen und im Menü (drei Punkte) **Zum Startbildschirm hinzufügen** oder **App installieren** wählen. Danach startet der Planer auch ohne Internet.

## Erinnerungen

Zeitpunkte lassen sich pro Anlass frei einstellen. Fällige Erinnerungen stehen auf der Startseite. Zusätzlich unter **Geschenke → Einstellungen**:

- **Kalenderdatei:** erstellt Termine für die nächsten zwei Jahre. Zuverlässigster Weg. Öffnet das Handy die Datei nicht, am Computer unter calendar.google.com importieren (Einstellungen → Importieren & Exportieren).
- **Mitteilungen:** nur mit installierter App in Chrome auf Android. Den Zeitpunkt der Prüfung bestimmt Android.

## Daten sichern

Die Einträge liegen nur im Browser des jeweiligen Geräts und werden nicht zwischen Geräten abgeglichen. Unter **Geschenke → Einstellungen** gibt es eine Sicherung als Datei oder Text. Sicherungsdateien enthalten persönliche Angaben und gehören nicht in ein öffentliches Repository.

## Ändern

Kein Build-Schritt nötig. Ideen und Stichwörter stehen in `ideen.js`. **Nach jeder Änderung `VERSION` in `sw.js` erhöhen**, sonst zeigen installierte Apps weiter die alte Fassung.

Lokal testen: `python3 -m http.server` im Ordner starten und `http://localhost:8000` öffnen.

Schriften: Figtree und Gabarito, SIL Open Font License 1.1, siehe `SCHRIFTLIZENZ.txt`.
