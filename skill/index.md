---
name: "arbeitsblatt-differenziert"
description: "Erstellt selbstdifferenzierende Arbeitsblätter nach Leisen im festen Layout (ABeeZee, Kästen) als A4-PDF für Canva: Experiment-AB mit Forscherkreis, Lese-AB zum verstehenden Lesen, Textblatt mit Sachtext."
---

# Arbeitsblatt selbstdifferenzierend (nach Leisen)

Dieser Skill baut Arbeitsblätter (AB) im Hausstil der Lehrkraft. Referenz-AB: „Der Aufbau von Magneten – Elementarmagnetmodell anwenden“ (NW-06, Magnetismus). Alle Regeln unten stammen aus dessen Überarbeitung.

AB-Typen:
- **Typ A – Experiment-AB** (Forscherkreis): Abschnitte 0–5.
- **Typ B1 – Lese-AB zum verstehenden Lesen** (sechs Leseprinzipien nach Leisen, Wortspeicher): Abschnitt 6.1. Referenz: „Neue Ideen, Unternehmen und Berufe“ (AWW, Kl. 8, Schulbuch S. 28–29).
- **Typ B2 – Textblatt** (vorgegebener Sachtext, automatisch auf 2 Seiten eingepasst, mit Zeilennummern, Notizspalte und Wortspeicher, keine Aufgaben; alternativ leere Vorlage): Abschnitt 6.2.

Wenn nicht klar ist, welcher Typ gemeint ist, kurz nachfragen. B1 und B2 gehören oft zusammen: Das Textblatt (B2) enthält den Text, das Lese-AB (B1) die Aufgaben dazu.

Antworte der Lehrkraft auf Deutsch.

---

## 0. Feste Dateien zuerst im Projekt suchen

Der Skill läuft normalerweise in einem Claude-Projekt, in dessen Wissensbasis die festen Dateien liegen. **Bevor du die Lehrkraft nach Dateien fragst**, suche sie dort und in den Anhängen des Chats:

```bash
find /mnt/project /mnt/user-data /mnt/data . -maxdepth 3 -type f \( -iname "*abeezee*" -o -iname "*logo*" -o -iname "*forscherkreis*" \) 2>/dev/null
```

Sind die Projektdateien nicht unter diesen Pfaden, breiter suchen (`find / -iname "*abeezee*" 2>/dev/null | head`). Projektdokumente können außerdem direkt im Kontext stehen.

| Datei | Erwarteter Name | Wenn sie fehlt |
|---|---|---|
| Schrift Regular | `ABeeZee-Regular.ttf` | Lehrkraft bitten, sie anzuhängen (siehe unten) |
| Schrift Italic | `ABeeZee-Italic.ttf` | ebenso |
| Logo (Schullogo, gilt für **alle** Fächer und Typen, immer oben rechts) | `logo.jpg` / `logo.png` | aus einem alten AB extrahieren (`pdfimages -all`) oder nachfragen |
| Forscherkreis-Ikonen (fertig zugeschnitten) | `forscherkreis_fragen.png`, `forscherkreis_vermuten.png`, `forscherkreis_untersuchen.png`, `forscherkreis_auswerten.png`, `forscherkreis_hypothese.png` | aus der Forscherkreis-Grafik oder dem Forscherkreis-AB selbst ausschneiden (Abschnitt 5) |

Ablauf:
1. Gefundene Dateien in den Arbeitsordner kopieren, z. B. Schriften nach `fonts/`. Originale nie verändern.
2. Bei der Schrift kurz prüfen (fontTools), dass Familienname „ABeeZee“ lautet und ä ö ü ß „ “ … – enthalten sind.
3. Die fertigen Ikonen haben ihren weißen Rand schon eingebacken und werden direkt verwendet.
4. **Nur was wirklich fehlt** bei der Lehrkraft anfordern, und zwar gleich zu Beginn, parallel zur Inhaltsplanung.
   - Für die Schrift: fonts.google.com/specimen/ABeeZee → „Get font“ → „Download all“, die beiden .ttf anhängen. Die Arbeitsumgebung erreicht Google Fonts und GitHub meist nicht.
   - Dabei der Lehrkraft vorschlagen, die Datei in die Projektwissensbasis zu legen, damit sie künftig nicht mehr fehlt.
5. Niemals ohne ABeeZee ausliefern. Keine Ersatzschrift verwenden und keine andere Schrift in „ABeeZee“ umbenennen.

## 1. Didaktische Vorgaben (für alle Typen)

1. **Selbstdifferenzierend nach Leisen.** Jede Aufgabe führt zu einem gemeinsamen Lernprodukt (z. B. Vermutung, Prüfregel, Messprotokoll, Ergebnissatz, Hypothese).
2. **Pflichtteil:** von allen zu bearbeiten. Er darf direkt auf dem AB gelöst werden (Ankreuzen, gepunktete Antwortlinien, Zeichenfelder).
3. **Wahlteile:** bauen auf dem Pflichtteil auf, auf höherer Komplexitätsebene. Jede Aufgabe hat **mindestens 2, möglichst 3** Wahlteile: ★, ★★, ★★★.
   - Jede Schülerin und jeder Schüler wählt selbst aus. Keine Mindestzahl vorschreiben.
   - Das Thema der Aufgabe bleibt erhalten. Kein Wahlteil weicht auf ein Nebenthema aus.
   - ★★★ darf (und soll) richtig knifflig sein, z. B. Transfer, Fehleranalyse, Widerspruch auflösen, Vorhersage mit Begründung, Modellgrenzen. Stärkere Schüler beschweren sich sonst über zu leichte Aufgaben.
   - Wahlteile werden **im Heft** bearbeitet, deshalb ohne Antwortlinien auf dem AB.
4. **Satzstarter** gibt es v. a. bei ★ und im Pflichtteil. Sie sind optisch klar von der Aufgabenstellung getrennt (siehe Layout).
5. **Umfang:** Für eine 90-Minuten-Einheit **höchstens 2 Seiten A4.** Lieber Text kürzen als die Schrift verkleinern.
6. **Fachlich prüfen:** Jede Aufgabe und jede erwartete Lösung auf Richtigkeit prüfen, bevor gebaut wird.
7. **Nichts dazuerfinden:** Kein Material und keinen Arbeitsschritt hinzufügen, den die Lehrkraft nicht genannt hat. Beispiel: Beim Magnet-AB ist der Draht gekerbt und wird von Hand durchgebrochen, eine Kneifzange ist nicht nötig. Die Schüler kennen Routinen oft schon. Bei Unklarheit nachfragen.

## 2. Layout-Vorgaben

- **Schrift: ABeeZee**, mit einstöckigem a. ABeeZee gibt es nur als Regular und Italic, **kein Fettdruck**: Hervorhebung über Farbe, Größe und Etiketten.
- **Schriftgröße:** Klasse 5–8: **12 pt**, ab Klasse 9: **11 pt**. Das gilt auch für Tabellen und Materialkästen. Nur Kopfzeile, Etiketten und Legende sind kleiner (9–10 pt).
- **Zeilenabstand 1,5, linksbündig.**
- **Aufgaben in Kästen** mit großzügigem Innenabstand zwischen Rahmen und Text, damit es ruhig wirkt.
- **Pflicht oder Wahl auf einen Blick:**
  - PFLICHT: dunkelblaues, *gefülltes* Etikett mit weißer Schrift.
  - WAHL: weißes, *umrandetes* Etikett mit 1–3 Sternen (als SVG, nicht als Zeichen).
  - Die Wahlteile stehen zusammen in einem hell getönten Feld mit dem Schildchen „im Heft“.
- **Aufgabe oder Satzstarter:** Aufgabenstellung gerade und schwarz. Satzstarter *kursiv* und dunkelblau, auf **gepunkteten** Linien.
  - Gepunktete Linien heißen immer: Hier wird geschrieben. Sie dürfen nicht mit den durchgezogenen Kastenrahmen verwechselbar sein.
  - **Keine** Legende wie „blau und schräg = Satzanfang“.
- **Druck in Schwarz-Weiß**, die digitale Version darf farbig sein.
  - Jede Unterscheidung muss auch in Graustufen funktionieren (gefüllt gegen umrandet, kursiv gegen gerade).
  - Kräftige, dunkle Farben verwenden: Wahl #8A3D00, Satzstarter #174F86.
  - Farbcodes wie Nordpol rot / Südpol grün zusätzlich mit Buchstaben beschriften.
- **Forscherkreis (Typ A):**
  - Zu jeder Aufgabe rechts oben in der Ecke die Ikone der passenden Station, auf dem Rahmen sitzend.
  - Die Ikonen liegen im **Vordergrund** (im HTML als letztes Element des Kastens, z-index hoch).
  - Ringsum ein **kleiner weißer Rand** (in die PNG eingebacken), damit keine Linie direkt angrenzt.
  - Ikonen **vollständig** und eher klein: etwa 10 mm, bei der Forscherfrage etwa 7,5 mm.
- **Kopf:** Name / Klasse / Datum, Logo rechts oben, Titel, Forscherfrage im blauen Kasten mit der Lupe (Station „Fragen“). Darunter eine kurze Legende mit den Etiketten PFLICHT und WAHL.
- **Fußzeile** (z. B. „NW - 06 | Magnetismus | Seite n“): erwünscht, aber nicht nötig. Wenn es eng wird, weglassen, und zwar auf allen Seiten einheitlich.

### Forscherkreis: Stationen und Ikonen

| Station | Ikone | Datei | Typische Aufgabe |
|---|---|---|---|
| 1 Fragen | Lupe | forscherkreis_fragen.png | Forscherfrage (Kopf) |
| 2 Vermuten | Denkwolke mit ? | forscherkreis_vermuten.png | Vermutung aufstellen |
| 3 Untersuchen | Erlenmeyerkolben | forscherkreis_untersuchen.png | Kennenlernen, Durchführen, Beobachten |
| 4 Auswerten | Balkendiagramm mit Lupe | forscherkreis_auswerten.png | Ergebnis formulieren |
| 5 Neue Hypothesen entwickeln | Glühbirne | forscherkreis_hypothese.png | Neue Hypothese, Weiterdenken |

## 3. Ablauf

1. **Feste Dateien suchen** (Abschnitt 0). Fehlendes sofort anfordern.
2. **Material sichten.** Altes AB bzw. Thema und Klassenstufe lesen (`pdftotext -layout`, Seiten mit `pdftoppm` ansehen).
3. **Inhalt planen.** Pro Aufgabe festlegen: Lernprodukt, Station im Forscherkreis, Pflichtteil, ★ / ★★ / ★★★, Satzstarter. Fachlich prüfen.
4. **HTML bauen** nach der Vorlage (Abschnitt 4), mit Chrome headless als PDF ausgeben.
5. **Prüfen:**
   - `pdfinfo` zeigt höchstens 2 Seiten. Nichts ragt über den unteren Rand: jede Seite ansehen.
   - `pdffonts` zeigt nur ABeeZee-Regular und ABeeZee-Italic.
   - Graustufen-Vorschau (`pdftoppm -gray`): Pflicht und Wahl sowie Satzstarter sind unterscheidbar.
   - Ikonen in der Vergrößerung ansehen (`pdftoppm -r 250 -x … -y … -W … -H …`): vollständig, mit weißem Rand, im Vordergrund.
   - Bei Überlänge: zuerst Formulierungen kürzen, Pflicht-Sätze auf eine Zeile bringen, kurze Satzstarter in dieselbe Zeile wie die Aufgabe setzen, Ankreuz-Optionen nebeneinander, Fußzeile streichen. Niemals die Schrift unter 12 bzw. 11 pt setzen und den Zeilenabstand nicht verringern.
6. **Ausliefern.** Erst `create-upload-url` (Canva) versuchen. Klappt der Upload nicht (der Proxy sperrt canva.com meist), das PDF schicken und erklären: Canva-Startseite → **Hochladen → Dateien hochladen** → PDF wählen. Canva öffnet es als bearbeitbares Design. Kurz zusammenfassen, was sich geändert hat und was die Lehrkraft fachlich prüfen sollte.

## 4. HTML-Vorlage (Typ A)

CSS genau so übernehmen. Für ab Klasse 9 `body{font-size:11pt}` und die 12pt-Angaben bei Tabelle und Material auf 11pt setzen. Pfade zu Schrift, Logo und Ikonen an die tatsächlichen Dateien anpassen.

```html
<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>
@font-face{font-family:'ABeeZee';src:url('fonts/ABeeZee-Regular.ttf');font-style:normal;font-weight:400}
@font-face{font-family:'ABeeZee';src:url('fonts/ABeeZee-Italic.ttf');font-style:italic;font-weight:400}
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:'ABeeZee';font-size:12pt;line-height:1.5;color:#1a1a1a;text-align:left}
.page{width:210mm;height:297mm;padding:8mm 11mm 8mm 11mm;position:relative;overflow:hidden;page-break-after:always}
.head{display:flex;align-items:flex-end;gap:4mm;border-bottom:1px solid #333;padding-bottom:1mm;font-size:10pt}
.head span{flex:1}
.logo{position:absolute;right:11mm;top:5mm;height:13mm}
h1{font-weight:400;font-size:17pt;margin:1.5mm 0;color:#1F3A5F;line-height:1.3}
.frage{display:flex;align-items:center;gap:4mm;border:1.5px solid #1F6FB5;border-radius:3mm;padding:1.5mm 5mm;margin-bottom:2mm;background:#EEF5FC}
.frage img{height:7.5mm}
.legend{font-size:10pt;line-height:1.4;margin:0 0 4.5mm 0;display:flex;gap:1.2mm 6mm;align-items:center;flex-wrap:wrap}
.task{position:relative;border:1.5px solid #444;border-radius:3mm;padding:2.6mm 5mm 2.8mm 5mm;margin-bottom:4.6mm}
.task .icon{position:absolute;right:-1mm;top:-4.5mm;height:10mm;z-index:10}
h2{font-weight:400;font-size:14pt;margin:0 0 .5mm 0;color:#1F3A5F;line-height:1.3}
p{margin:0 0 1mm 0}
.pill{display:inline-block;font-size:10pt;line-height:1;padding:1.3mm 2.4mm;border-radius:5mm;margin-right:2mm;vertical-align:1px;letter-spacing:.03em}
.pf{background:#1F3A5F;color:#fff;border:1.2px solid #1F3A5F}
.wa{background:#fff;color:#8A3D00;border:1.4px solid #8A3D00}
.wa svg{height:2.6mm;width:auto;vertical-align:-0.2mm;margin-left:.6mm}
.pflicht{margin:.5mm 0 1mm 0}
.wahl{position:relative;background:#FFF5E6;border-radius:2mm;padding:1.8mm 3.5mm 1.4mm 3.5mm;margin-top:2.8mm}
.wahl .row{margin:0 0 .5mm 0}
.heft{position:absolute;right:3mm;top:-2.4mm;font-size:9pt;color:#8A3D00;line-height:1;background:#fff;border:1px solid #8A3D00;border-radius:1.5mm;padding:.6mm 1.8mm}
.ss{font-style:italic;color:#174F86}
.line{border-bottom:1.4px dotted #555;height:7mm;display:flex;align-items:flex-end;padding-bottom:.3mm}
.line .ss{white-space:nowrap}
.box{display:inline-block;width:4mm;height:4mm;border:1.3px solid #222;border-radius:.6mm;vertical-align:-0.5mm;margin-right:1.5mm;background:#fff}
.choice{display:flex;gap:0 5mm;flex-wrap:wrap}
table{border-collapse:collapse;width:100%;margin:.5mm 0 1mm 0;font-size:12pt}
td,th{border:1px solid #999;padding:.2mm 3mm;font-weight:400;text-align:left}
th{background:#F0F0F0} td.c{text-align:center}
.material{border:1.4px dashed #777;border-radius:2mm;padding:1.2mm 3.5mm;margin:.5mm 0 1.2mm 0;font-size:12pt}
.material ol{margin:0;padding-left:5.5mm} .material .t{color:#1F3A5F}
.zeichnen{display:flex;gap:8mm;margin-top:.5mm}
.zeichnen div{flex:1;height:16mm;border:1.3px solid #888;border-radius:2mm;font-size:10pt;color:#555;padding:.5mm 2mm}
.foot{position:absolute;bottom:4mm;left:11mm;right:11mm;border-top:1px solid #333;font-size:9pt;display:flex;justify-content:space-between;padding-top:.5mm}
</style></head><body>
<div class="page">
  <div class="head"><span>Name:</span><span>Klasse:</span><span>Datum:</span><span style="flex:.6"></span></div>
  <img class="logo" src="logo.jpg" alt="Logo">
  <h1>TITEL</h1>
  <div class="frage"><img src="forscherkreis_fragen.png" alt=""><div>Forscherfrage: …?</div></div>
  <div class="legend">
    <div><span class="pill pf">PFLICHT</span>alle, auf dem Blatt</div>
    <div><span class="pill wa">WAHL STAR1</span> wählst du aus, im Heft. Mehr Sterne = kniffliger</div>
  </div>

  <div class="task">
    <h2>Aufgabe 1: Vermutung aufstellen</h2>
    <p>Kurzer Einstieg / Situation.</p>
    <div class="pflicht"><span class="pill pf">PFLICHT</span>Arbeitsauftrag (möglichst 1 Zeile).</div>
    <div class="choice"><span><span class="box"></span>Option A</span><span><span class="box"></span>Option B</span></div>
    <div class="line"><span class="ss">Satzstarter …</span></div>
    <div class="wahl">
      <span class="heft">im Heft</span>
      <div class="row"><span class="pill wa">WAHL STAR1</span>Aufgabe. <span class="ss">Satzstarter …</span></div>
      <div class="row"><span class="pill wa">WAHL STAR2</span>Aufgabe.</div>
      <div class="row"><span class="pill wa">WAHL STAR3</span>Knifflige Aufgabe.</div>
    </div>
    <img class="icon" src="forscherkreis_vermuten.png" alt="Forscherkreis: Vermuten"><!-- immer als LETZTES Element -->
  </div>
</div>
</body></html>
```

Vor dem Rendern `STAR1/2/3` durch 1–3 Kopien dieses SVG ersetzen:
`<svg viewBox="0 0 24 24"><path fill="#8A3D00" d="M12 1l3.4 7 7.6 1-5.5 5.3 1.3 7.6L12 18.3 5.2 21.9l1.3-7.6L1 9l7.6-1z"/></svg>`

Weitere Bausteine:
- Material- und Ablaufkasten: `.material` mit „Ihr braucht: …“ und `<ol>`.
- Zeichenfelder: `.zeichnen`.
- Beobachtungstabelle: `table` mit `.box` in `td.c`.
- Bildauswahl (z. B. Magnete): Inline-SVG mit Buchstaben auf den Farbflächen.

Rendern:
```bash
google-chrome --headless --no-sandbox --disable-gpu --no-pdf-header-footer --print-to-pdf=ab.pdf ab_build.html
```

## 5. Forscherkreis-Ikonen selbst ausschneiden (nur falls die fertigen fehlen)

Quelle: die Kreisgrafik aus dem AB „Der Forscherkreis“ (`pdfimages -all`, das 753×753-px-Bild). Schritte:

1. Großzügig zuschneiden, damit nichts abgeschnitten wird.
2. Die Pastell-Hintergrundfarbe der Station transparent machen (Farbabstand < 40), ebenso fast weiße Pixel.
3. Alle zusammenhängenden Pixelgruppen entfernen, die den Bildrand berühren (Kreisrand, Nummern-Badge, Stationsname).
4. Auf die Bounding-Box zuschneiden und 3× hochskalieren (LANCZOS).
5. Einen weißen, abgerundeten Hintergrund mit etwa 12–16 % Rand einbacken.
6. Jede Ikone einzeln in der Vergrößerung prüfen: Lupe mit den Strahlen, Kolben mit Umriss, Wolke mit den kleinen Kreisen.
7. Der Lehrkraft die fertigen Ikonen schicken und vorschlagen, sie unter den Namen `forscherkreis_<station>.png` in die Projektwissensbasis zu legen.

Bewährte Zuschnitte (x0, y0, x1, y1) und Hintergrundfarben im 753-px-Bild:
- fragen: (329, 18, 464, 122), Hintergrund (212, 235, 253)
- vermuten: (585, 178, 706, 292), Hintergrund (254, 235, 191); zusätzlich Orange entfernen (r > 200, 120 < g < 200, b < 120)
- untersuchen: (490, 440, 600, 575), Hintergrund (205, 240, 205)
- auswerten: (170, 466, 294, 566), Hintergrund (243, 234, 255)
- hypothese: (108, 160, 184, 252), Hintergrund (254, 218, 224); zusätzlich Rot entfernen (r > 180, g < 140, b < 160)

---

## 6. Typ B – Sachtext

Für beide B-Typen gelten Abschnitt 0 (Dateien), 1 (Didaktik) und 2 (Layout), aber ohne Forscherkreis. Kopfzeile mit Name, Klasse, Datum und Schullogo ist immer dabei.

**Urheberrecht:** Schulbuch- und andere Verlagstexte nicht abschreiben und nicht auf das Blatt setzen, auch nicht auf Wunsch. Fakten daraus dürfen in eigenen Worten genutzt werden, z. B. für Zuordnungsaufgaben oder Worterklärungen. Eigene Texte der Lehrkraft, von Claude geschriebene und frei lizenzierte Texte dürfen gesetzt werden (siehe 6.2). Bei einem Verlagstext anbieten: (a) Textblatt im Modus Leer, in das die Lehrkraft den Text in Canva selbst einfügt, oder (b) einen eigenen Sachtext zum selben Thema mit denselben Fakten.

### Wortspeicher (B1 und B2)

- Kasten mit schwarzem, durchgezogenem Rahmen und schwarzem Titelschild „Wortspeicher“ oben links auf dem Rahmen.
- Steht auf Seite 1 oben, unter Titel bzw. Leitfrage, damit er beim Lesen sichtbar ist.
- Gruppen mit kleiner grauer Überschrift (10 pt): **Nomen** immer mit Artikel und Pluralendung (z. B. „die Innovation, -en“), bei Personen weibliche und männliche Form. Dazu **Verben**, ggf. **Adjektive**, bei B1 zusätzlich **Satzbausteine**.
- Kurze Worterklärungen in Klammern, 10 pt grau, in eigenen Worten.
- Wörter aus dem Wortspeicher und der Randspalte des Buchs übernehmen und um Fachwörter ergänzen, die für die Aufgaben nötig sind.
- Spalten mit `white-space:nowrap`, damit keine Einträge umbrechen. Satzbausteine, Adjektive und Verben als eigene Zeile unter den Nomen-Spalten.

```css
.wort{border:1.6px solid #1a1a1a;border-radius:3mm;padding:2mm 4mm 1.4mm 4mm;margin:4mm 0 4.6mm 0;position:relative}
.wort .t{display:inline-block;background:#1a1a1a;color:#fff;font-size:10pt;line-height:1;padding:1.1mm 2.4mm;border-radius:1.5mm;position:absolute;top:-2.6mm;left:4mm}
.wort .cols{display:flex;gap:5mm} .wort .cols>div{flex:1;white-space:nowrap}
.wort .k{font-size:10pt;color:#555;display:block;line-height:1.3}
.wort .e{font-size:10pt;color:#444}
```

### 6.1 Typ B1 – Lese-AB zum verstehenden Lesen

Aufgaben zur Selbsterarbeitung eines Sachtexts. Der Text steht nicht auf dem AB, sondern im Buch bzw. auf dem Textblatt (B2). Das AB verweist darauf (z. B. „Buch S. 28–29“, Abbildungen, Randspalte).

**Die sechs Leseprinzipien nach Leisen** müssen alle erkennbar vorkommen:

| Leseprinzip | Umsetzung |
|---|---|
| Verstehensinseln nutzen, kognitive Dissonanzen aufgreifen | Aufgabe „Vor dem Lesen“: Überschriften, Bilder, Randspalte überfliegen; Vermutung und bekannte Wörter notieren. In den Wahlteilen irritierende Stellen aufgreifen (Zitate, Widersprüche, Vergleich alter und neuer Aussagen). |
| Mehrfaches Lesen nach verschiedenen Lesestilen | Jede Aufgabe nennt ihren Lesestil: überfliegen, suchend lesen, genau lesen. Die Aufgaben folgen dieser Reihenfolge. |
| Kalkulierte Herausforderung | Wahlteile ★ bis ★★★, ★★★ mit Transfer, Stellungnahme mit Gegenargument, Fehlersuche o. Ä. |
| Eigenständige Auseinandersetzung | Die ersten Aufgaben ausdrücklich in Einzelarbeit („allein“). |
| Leseprodukt erstellen | Eine Aufgabe erzeugt ein Leseprodukt: Tabelle, Strukturbild, Steckbrief, Zuordnung. Tabellen mit genug Schreibplatz (Zeilenhöhe ca. 16 mm). |
| Anschluss- und Begleitkommunikation | Letzte Aufgabe zu zweit oder in der Gruppe (Lesekonferenz): Leseprodukte vergleichen, Unterschiede mit Textbeleg klären, Satzstarter wie „Im Text steht dazu: …“. |

**Bewährter Aufbau (4 Aufgaben, 2 Seiten):**
1. *Vor dem Lesen* (allein, überfliegen, ca. 3 Min.): Pflicht mit Satzstarter-Linien „Ich vermute, im Text geht es um …“ und „Diese Wörter kenne ich schon: …“.
2. *Einen Überblick gewinnen* (allein, suchend lesen): Pflicht = Abschnittsüberschriften und Aussagen A–E zuordnen, Buchstaben in Lücken. Aussagen kurz und einzeilig, in eigenen Worten. Wahl ★: unklare Wörter klären.
3. *Genau lesen und ein Leseprodukt erstellen* (allein, genau lesen): Pflicht = Tabelle (z. B. Idee | Was ist neu? | Wem hilft das?).
4. *Über den Text sprechen* (zu zweit, Lesekonferenz): Pflicht = Leseprodukte vergleichen, Unterschied mit Textbeleg festhalten.

Zeitangaben sind Vorschläge; in der Rückmeldung darauf hinweisen. Lösungen der Zuordnungsaufgabe in der Rückmeldung an die Lehrkraft nennen.

**Layout-Abweichungen gegenüber Typ A:**
- Statt der Forscherfrage ein blauer Kasten mit Leitfrage und Quelle (z. B. „(Buch S. 28–29)“) und einem Buch-Symbol.
- Unter jeder Aufgabenüberschrift eine Zeile mit kleinen umrandeten Schildchen (10 pt): Sozialform und Lesestil.
- Statt Forscherkreis-Ikonen eigene, schlichte SVG-Symbole der Lesephase (dunkelblau #1F3A5F, weißer abgerundeter Hintergrund, 10 mm, als letztes Element des Kastens).
- Keine Pfeile (→) und keine Sonderzeichen, die ABeeZee nicht hat; `pdffonts` muss ausschließlich ABeeZee zeigen.

```css
.frage svg{height:8mm;width:8mm;flex:none}
.task .icon{position:absolute;right:-1mm;top:-4.5mm;height:10mm;width:10mm;z-index:10}
.stil{font-size:10pt;color:#333;margin:0 0 1mm 0;line-height:1.4}
.stil span{border:1px solid #555;border-radius:1.2mm;padding:.2mm 1.6mm;margin-right:1.5mm}
td{height:16mm;vertical-align:top}
.match{display:flex;gap:4mm}
.match ol{margin:0;padding-left:5.5mm;flex:1.25;white-space:nowrap}
.match ul{margin:0;padding-left:0;list-style:none;flex:1;white-space:nowrap}
.slot{display:inline-block;width:7mm;border-bottom:1.4px dotted #555;margin-left:1.5mm}
```

```html
<div class="stil"><span>allein</span><span>Lesestil: überfliegen, ca. 3 Minuten</span></div>
```

Symbole (jeweils `<svg class="icon" viewBox="0 0 40 40">` + `<rect x="1" y="1" width="38" height="38" rx="8" fill="#fff"/>` + Inhalt + `</svg>`):
- Vor dem Lesen (Auge): `<path d="M5 20c4-7 9-10 15-10s11 3 15 10c-4 7-9 10-15 10S9 27 5 20z" fill="#fff" stroke="#1F3A5F" stroke-width="2.6"/><circle cx="20" cy="20" r="5.5" fill="#1F3A5F"/><circle cx="18.2" cy="18.2" r="1.6" fill="#fff"/>`
- Überblick (Buch mit Lupe): `<path d="M4 10c5-2 10-2 16 1v21c-6-3-11-3-16-1z M36 10c-5-2-10-2-16 1v21c6-3 11-3 16-1z" fill="#fff" stroke="#1F3A5F" stroke-width="2.4" stroke-linejoin="round"/><circle cx="27" cy="20" r="5" fill="#fff" stroke="#1F3A5F" stroke-width="2.4"/><path d="M30.5 23.5l4.5 4.5" stroke="#1F3A5F" stroke-width="3" stroke-linecap="round"/>`
- Leseprodukt (Blatt mit Stift): `<rect x="6" y="5" width="20" height="28" rx="2" fill="#fff" stroke="#1F3A5F" stroke-width="2.4"/><path d="M10 12h12M10 17h12M10 22h7" stroke="#1F3A5F" stroke-width="2"/><path d="M33 12l3 3-12 12-4.5 1.5 1.5-4.5z" fill="#fff" stroke="#1F3A5F" stroke-width="2.2" stroke-linejoin="round"/>`
- Austausch (Sprechblasen): `<path d="M4 8h18a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H12l-5 4v-4H4V11a3 3 0 0 1 0-3z" fill="#fff" stroke="#1F3A5F" stroke-width="2.3" stroke-linejoin="round"/><path d="M28 16h6a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-2v4l-5-4h-8a3 3 0 0 1-3-3v-3" fill="#fff" stroke="#1F3A5F" stroke-width="2.3" stroke-linejoin="round"/>`
- Leitfrage-Kasten (aufgeschlagene Seiten, `<svg viewBox="0 0 40 40">` ohne Hintergrund): `<rect x="5" y="7" width="14" height="26" rx="1.5" fill="#fff" stroke="#1F3A5F" stroke-width="2.4"/><rect x="21" y="7" width="14" height="26" rx="1.5" fill="#fff" stroke="#1F3A5F" stroke-width="2.4"/><path d="M8 13h8M8 18h8M8 23h6M24 13h8M24 18h8M24 23h6" stroke="#1F3A5F" stroke-width="1.8"/>`

### 6.2 Typ B2 – Textblatt (Sachtext mit Zeilennummern, Notizspalte und Wortspeicher)

Blatt mit einem Sachtext zum Lesen und Notieren. **Keine Aufgaben.** Zwei Modi:

- **Modus Text (Standard):** Die Lehrkraft gibt den Sachtext als Text vor (im Chat oder als .txt/.docx). Er wird eingesetzt; Schriftgröße und Zeilenabstand werden automatisch so verkleinert, dass er auf **genau 2 Seiten** passt. Das weicht bewusst von den Layout-Vorgaben in Abschnitt 2 ab und ist mit der Lehrkraft so abgesprochen.
- **Modus Leer:** Vorlage mit Platzhalter, in die die Lehrkraft den Text in Canva selbst einfügt. Für Texte, die nicht gesetzt werden dürfen (siehe unten).

**Welche Texte gesetzt werden:** eigene Texte der Lehrkraft, von Claude geschriebene Texte und frei lizenzierte Texte. Ist ein Text erkennbar aus einem Schulbuch oder einer anderen Verlagspublikation abgeschrieben, nicht setzen, sondern kurz erklären und Modus Leer oder einen eigenen Text zum selben Thema anbieten. Im Zweifel kurz nach der Herkunft fragen.

**Textformat** (Lehrkraft-Text so übernehmen, nichts umformulieren, nur offensichtliche Tippfehler nach Rückfrage):
- Leerzeile = neuer Absatz (beginnt in neuer Zeile, ohne Zusatzabstand, damit das Zeilenraster stimmt).
- Zeile mit `## ` am Anfang = Zwischenüberschrift (gleiche Größe, dunkelblau).
- Liefert die Lehrkraft eine .docx, den Text mit `pandoc -t plain` oder python-docx auslesen und Überschriften mit `## ` markieren.

**Aufbau:**
- **Seite 1:** Kopfzeile (Name, Klasse, Datum, Schullogo), Titel (17 pt), Quelle in 10 pt, Wortspeicher (immer in Normalgröße, wird nicht verkleinert), dann der Textbereich.
- **Seite 2:** nur Textbereich.
- **Textbereich, drei Spalten:** links Zeilennummern (9 pt grau, in Fünferschritten, über beide Seiten fortlaufend, nur so weit Text steht), Mitte Textspalte (118 mm), rechts Notizspalte „Notizen“ mit einer gepunkteten Linie pro Textzeile.
- Der Text wird wortgenau an der Zeile auf Seite 2 umbrochen, an der Seite 1 voll ist.

**Anpassung (automatisch im Skript):** Start mit 12 pt (Kl. 5–8) bzw. 11 pt (ab Kl. 9) und Zeilenabstand 1,5. Passt der Text nicht, zuerst Zeilenabstand 1,4 und 1,3, dann Schrift in 0,5-pt-Schritten kleiner (jeweils mit 1,4 und 1,3), Untergrenze 10 pt mit 1,25. Ein kurzer Text bleibt in Normalgröße; Seite 2 bleibt dann teilweise leer. Nie größer als 12 bzw. 11 pt.

**Passt der Text auch mit 10 pt / 1,25 nicht:** nicht weiter verkleinern. Der Lehrkraft sagen, wie viele Zeilen fehlen (Skript gibt `total` und `cap` aus), und fragen: kürzen (welche Absätze?) oder eine dritte Seite.

**Ablauf:**
1. Text als `text.txt` speichern, Wortspeicher als HTML-Schnipsel `wort.html` (Gestaltung siehe „Wortspeicher“ oben; Wörter aus dem Text wählen, Nomen mit Artikel und Plural, kurze Erklärungen in eigenen Worten).
2. Skript unten als `textblatt.py` speichern und ausführen:
   `python3 textblatt.py --text text.txt --title "…" --source "…" --wort wort.html --logo logo.jpg --fonts fonts --klasse 8 --out textblatt.pdf`
   Ohne `--text` entsteht die leere Vorlage (Modus Leer).
3. Prüfen: `pdfinfo` = 2 Seiten, `pdffonts` nur ABeeZee, beide Seiten ansehen, Ausschnitt vergrößern (`pdftoppm -r 110 -x 0 -y 380 -W 900 -H 300`) und kontrollieren, dass Zeile 5, 10, 15 auf Höhe der Nummern stehen und Zwischenüberschriften eigene Zeilen haben.
4. Rückmeldung: gewählte Schriftgröße und Zeilenabstand nennen, Zeilenzahl, ggf. Hinweis, dass die Notizzeilen bei kleiner Schrift enger werden. Canva-Hinweis wie in Abschnitt 3.

Skript (Chrome headless misst die Zeilen per JavaScript, teilt den Text auf und druckt die passende Variante):

```python
#!/usr/bin/env python3
"""Textblatt (Typ B2): setzt einen Sachtext in die Vorlage und passt Schrift und
Zeilenabstand so an, dass er auf genau 2 Seiten A4 passt.

Aufruf:
  python3 textblatt.py --text text.txt --title "Titel" --source "Quelle" \
      --wort wortspeicher.html --logo logo.jpg --fonts fonts --klasse 8 --out textblatt.pdf

Ohne --text entsteht die leere Vorlage mit Platzhalter (12 bzw. 11 pt, Zeilenabstand 1,5).

Textformat (text.txt, UTF-8):
  - Leerzeile = neuer Absatz (beginnt in neuer Zeile, kein Zusatzabstand -> Raster bleibt)
  - Zeile mit "## " am Anfang = Zwischenueberschrift (gleiche Groesse, dunkelblau)
"""
import argparse, html, json, os, re, subprocess, sys

CHROME = "google-chrome"

def blocks_from_text(t):
    out, buf = [], []
    def flush():
        if buf:
            out.append(("p", " ".join(buf))); buf.clear()
    for line in t.splitlines():
        line = line.strip()
        if not line:
            flush()
        elif line.startswith("## "):
            flush(); out.append(("h", line[3:].strip()))
        else:
            buf.append(line)
    flush()
    return out

def build_html(blocks, a, fs, lh):
    words_js = json.dumps([[k, v.split()] for k, v in blocks], ensure_ascii=False)
    wort = open(a.wort, encoding="utf-8").read() if a.wort else ""
    logo = f'<img class="logo" src="{html.escape(a.logo)}" alt="Schullogo">' if a.logo else ""
    return f"""<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>pending</title><style>
@font-face{{font-family:'ABeeZee';src:url('{a.fonts}/ABeeZee-Regular.ttf');font-style:normal}}
@font-face{{font-family:'ABeeZee';src:url('{a.fonts}/ABeeZee-Italic.ttf');font-style:italic}}
@page{{size:A4;margin:0}}*{{box-sizing:border-box}}
body{{margin:0;font-family:'ABeeZee';font-size:12pt;line-height:1.5;color:#1a1a1a}}
.page{{width:210mm;height:297mm;padding:8mm 11mm;position:relative;overflow:hidden;page-break-after:always;display:flex;flex-direction:column}}
.head{{display:flex;align-items:flex-end;gap:4mm;border-bottom:1px solid #333;padding-bottom:1mm;font-size:10pt}}
.head span{{flex:1}}
.logo{{position:absolute;right:11mm;top:5mm;height:13mm}}
h1{{font-weight:400;font-size:17pt;margin:1.5mm 0 0 0;color:#1F3A5F;line-height:1.3}}
.src{{font-size:10pt;color:#444;margin:0 0 4.5mm 0}}
.wort{{border:1.6px solid #1a1a1a;border-radius:3mm;padding:2mm 4mm 1.4mm 4mm;margin:2mm 0 4mm 0;position:relative;font-size:12pt;line-height:1.5}}
.wort .t{{display:inline-block;background:#1a1a1a;color:#fff;font-size:10pt;line-height:1;padding:1.1mm 2.4mm;border-radius:1.5mm;position:absolute;top:-2.6mm;left:4mm}}
.wort .cols{{display:flex;gap:5mm}} .wort .cols>div{{flex:1;white-space:nowrap}}
.wort .k{{font-size:10pt;color:#555;display:block;line-height:1.3;margin-top:.5mm}}
.wort .e{{font-size:10pt;color:#444}}
.area{{flex:1;position:relative;margin-top:5.5mm}}
.grid{{position:absolute;left:0;right:0;top:0;display:flex}}
.nums{{position:relative;width:8mm;flex:none}}
.num{{position:absolute;right:1.5mm;font-size:9pt;color:#555}}
.text{{width:118mm;flex:none;padding-left:1mm;border-left:1px solid #bbb;font-size:{fs}pt;line-height:{lh};overflow:hidden;hyphens:manual}}
.text p{{margin:0}} .text .h{{margin:0;color:#1F3A5F}}
.notes{{position:relative;flex:1;margin-left:5mm;border-left:1px solid #bbb}}
.nh{{position:absolute;top:-5.2mm;left:2mm;font-size:9pt;color:#555;line-height:1}}
.nl{{position:absolute;left:2mm;right:0;border-bottom:1.3px dotted #888}}
#measure{{position:absolute;left:-1000mm;top:0}}
</style></head><body>
<div class="page" id="p1">
 <div class="head"><span>Name:</span><span>Klasse:</span><span>Datum:</span><span style="flex:.6"></span></div>
 {logo}
 <h1>{html.escape(a.title)}</h1>
 <div class="src">{html.escape(a.source)}</div>
 {wort}
 <div class="area" id="a1"></div>
</div>
<div class="page" id="p2"><div class="area" id="a2" style="margin-top:7mm"></div></div>
<div id="measure"><div class="text" id="mt"></div></div>
<script>
const BLOCKS={words_js};
const FS={fs}, LH={lh};
function esc(s){{return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}}
function render(el, items){{
  el.innerHTML=items.map(b=>`<p class="${{b.k=='h'?'h':''}}">${{b.w.map(esc).join(' ')}}</p>`).join('');
}}
function run(){{
  const lhPx=parseFloat(getComputedStyle(document.getElementById('mt')).lineHeight);
  const a1=document.getElementById('a1'), a2=document.getElementById('a2');
  const n1=Math.floor(a1.clientHeight/lhPx), n2=Math.floor(a2.clientHeight/lhPx);
  const mt=document.getElementById('mt');
  mt.innerHTML=BLOCKS.map((b,bi)=>`<p class="${{b[0]=='h'?'h':''}}">`+b[1].map((w,wi)=>`<span data-b="${{bi}}" data-w="${{wi}}">${{esc(w)}}</span>`).join(' ')+'</p>').join('');
  const top0=mt.getBoundingClientRect().top;
  let lineOf=[]; let maxLine=0;
  mt.querySelectorAll('span').forEach(s=>{{const l=Math.round((s.getBoundingClientRect().top-top0)/lhPx); lineOf.push([+s.dataset.b,+s.dataset.w,l]); maxLine=Math.max(maxLine,l);}});
  const EMPTY=BLOCKS.length==0;
  const total=EMPTY?n1+n2:maxLine+1;
  const parts=[[],[]];
  for(const [b,w,l] of lineOf){{
    const pi=l<n1?0:1; const arr=parts[pi];
    let last=arr[arr.length-1];
    if(!last||last.b!==b){{last={{b:b,k:BLOCKS[b][0],w:[]}};arr.push(last);}}
    last.w.push(BLOCKS[b][1][w]);
  }}
  const used2=Math.max(0,total-n1);
  [[a1,parts[0],1,n1,Math.min(total,n1)],[a2,parts[1],n1+1,n2,used2]].forEach(([area,items,start,n,used])=>{{
    let nums='',lines='';
    for(let i=0;i<n;i++){{
      if(i<used && (start+i)%5==0) nums+=`<div class="num" style="top:${{i*lhPx}}px;line-height:${{lhPx}}px">${{start+i}}</div>`;
      lines+=`<div class="nl" style="top:${{(i+1)*lhPx-2}}px"></div>`;
    }}
    area.innerHTML=`<div class="grid" style="height:${{n*lhPx}}px"><div class="nums">${{nums}}</div><div class="text" style="height:${{n*lhPx}}px"></div><div class="notes"><div class="nh">Notizen</div>${{lines}}</div></div>`;
    render(area.querySelector('.text'),items);
    if(EMPTY&&start==1) area.querySelector('.text').innerHTML='<p style="font-style:italic;color:#777">Hier den Text einfügen. ABeeZee, '+FS+' pt, Zeilenabstand '+String(LH).replace('.',',')+', linksbündig.</p>';
  }});
  document.getElementById('measure').remove();
  document.title=JSON.stringify({{total:total,cap:n1+n2,n1:n1,n2:n2,fit:total<=n1+n2}});
}}
document.fonts.ready.then(run);
</script></body></html>"""

def chrome(args):
    return subprocess.run([CHROME, "--headless", "--no-sandbox", "--disable-gpu",
                           "--virtual-time-budget=8000"] + args,
                          capture_output=True, text=True, timeout=120)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--text", default=""); ap.add_argument("--title", required=True)
    ap.add_argument("--source", default=""); ap.add_argument("--wort", default="")
    ap.add_argument("--logo", default=""); ap.add_argument("--fonts", default="fonts")
    ap.add_argument("--klasse", type=int, default=8); ap.add_argument("--out", default="textblatt.pdf")
    a = ap.parse_args()
    blocks = blocks_from_text(open(a.text, encoding="utf-8").read()) if a.text else []
    base = 12 if a.klasse <= 8 else 11
    # Reihenfolge: erst Zeilenabstand verringern, dann Schrift; Untergrenze 10 pt / 1,25
    configs = [(base, 1.5), (base, 1.4), (base, 1.3)] if blocks else [(base, 1.5)]
    fs = base - 0.5
    while fs >= 10:
        configs += [(fs, 1.4), (fs, 1.3)]
        fs -= 0.5
    configs += [(10, 1.25)]
    wd = os.path.dirname(os.path.abspath(a.out)) or "."
    info = None
    for fs, lh in configs:
        page = os.path.join(wd, "_textblatt.html")
        open(page, "w", encoding="utf-8").write(build_html(blocks, a, fs, lh))
        dom = chrome(["--dump-dom", page]).stdout
        m = re.search(r"<title>(.*?)</title>", dom, re.S)
        info = json.loads(html.unescape(m.group(1))) if m and m.group(1).startswith("{") else None
        print(f"{fs} pt / {lh}: {info}", file=sys.stderr)
        if info and info["fit"]:
            chrome(["--no-pdf-header-footer", f"--print-to-pdf={a.out}", page])
            print(json.dumps({"schrift_pt": fs, "zeilenabstand": lh, **info}))
            return
    print(json.dumps({"fehler": "Text passt auch mit 10 pt / 1,25 nicht auf 2 Seiten", **(info or {})}))
    sys.exit(1)

if __name__ == "__main__":
    main()
```

Hinweis: Logo-, Schrift- und Wortspeicher-Pfade relativ zum Ausgabeordner angeben (dort liegt die erzeugte HTML-Datei).
