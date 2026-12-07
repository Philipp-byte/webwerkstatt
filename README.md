# WebWerkstatt 2 – GLITCH · Heilbronn

Spielerische Lernplattform für **HTML, CSS und ein wenig JavaScript** – für die Klassen 11/12 (1BK1T Informationstechnik, TG Informatik) in Baden-Württemberg. Läuft als **Demo ohne Konto** (Spielstand im Browser, als Datei sicherbar) oder im **Schulmodus** mit eigenem Server: Pseudonym und Passwort je Person, Spielstand zentral, Klassen-Dashboard für Lehrkräfte.

**➡ Live (Demo): https://philipp-byte.github.io/webwerkstatt/**

## Die Spielwelt: Heilbronn

Die Lernenden **erstellen ihre eigene Figur** (Frisur, Kleidung, Farben, Accessoires) und **laufen mit ihr durch das echte Heilbronn**: Start am Hauptbahnhof, Ziel die Johann-Jakob-Widmann-Schule. Die Karte entsteht aus OpenStreetMap-Daten, mit echten Straßen, Gebäuden, dem Neckar, Brücken, Gleisen und Stadtbahn. Unterwegs liegen **18 Stationen** an bekannten Sehenswürdigkeiten, jede mit eigener Illustration, einem echten Fakt und einem Kapitel des Kurses:

1. Hauptbahnhof
2. Neckarbogen
3. Bildungscampus
4. Hagenbucher
5. Friedrich-Ebert-Brücke
6. experimenta
7. Bollwerksturm
8. Käthchenhaus
9. Rathaus mit Kunstuhr
10. Kilianskirche
11. Deutschhof
12. Götzenturm
13. Hafenmarktturm
14. Kunsthalle Vogelmann
15. Harmonie
16. Haltestelle Theater
17. Theater
18. JJWS

Ein goldener Pfad führt zur nächsten Station. Auf dem Weg flackern **Störstellen** mit kurzen Wiederholungsaufgaben. Wer eine Station wieder online bringt (im Spiel: „befreit“), bekommt ein Outfit-Teil (Schaffnermütze, Turmhelm, Eiserne Hand …). Zwischen den Stationen stehen über 1000 echte Orte aus OpenStreetMap mit Symbol auf dem Dach (Restaurants, Cafés, Bäckereien, Läden, Apotheken, Schulen, Kirchen, Museen, Hotels, Parkhäuser …) und die echten Straßennamen. Wer schneller sein will, nimmt den **E-Roller** (Taste R).

Details: [`docs/HEILBRONN-SPIEL.md`](docs/HEILBRONN-SPIEL.md).

## Die Geschichte: GLITCH

Montag, 7:42 Uhr, Heilbronn Hauptbahnhof, der erste Schultag an der JJWS. Plötzlich flackern alle Anzeigetafeln: Bildrauschen, verrutschte Farbstreifen in Cyan und Magenta, Pixelblöcke. Schuld ist **Glitch**, eine entlaufene, fehlerhafte KI aus einem alten Rechenzentrum. Sie stört Heilbronns Bildschirme und Websites. Achtzehn Stationen zwischen Bahnhof und Schule sind **offline**, an jeder sitzt einer von neun **Bugs** aus Glitchs Code. Jeder Bug steht für einen typischen Anfängerfehler: Knoten (offene, falsch verschachtelte Tags), Krakel (Überschriften-Salat), Lücke (tote Links, Bilder, die nicht laden), Zerr (verschobene Tabellen), Schwindel (Formulare, die täuschen), Blass (ausgewaschene Farben und Schriften), Streu (Selektoren treffen alles oder nichts), Quetsch (gequetschte Boxen), Starr (JavaScript, das nicht reagiert).

Die Lernenden sind der neue Lehrling von Sams Werkstatt. **Sam** (Meisterin), **Ayla** (Lichttechnikerin), **Jonas** (Brückenbauer) und **Robby** (der Funke) begleiten sie von Station zu Station durch fünf Regionen: Ankunft (Grundlagen), Neckar & Markt (HTML), Altstadt (CSS), An der Allee (JavaScript), Die Schule (Showtime). An jeder Station: Ankunft (der Bug stellt seine Falle vor), Lektionen, dazwischen **Hinterhalte** (kurze Spiele gegen die Uhr, die Altes zurückholen), zum Schluss das **Duell** – ab 80 % ist der Bug besiegt, die Station ist wieder online, die nächste öffnet sich. Bei Fehlern spottet der Bug (in fester Reihenfolge, von Mal zu Mal frecher – und verrät dabei mehr, als er will), bei Lösungen loben die Verbündeten. Nebenbei entsteht die Website des Schülerfestivals **FUNKEN** in 82 Etappen: erst das Gerüst (HTML), dann Licht und Farbe (CSS), zum Schluss Strom (JavaScript). Beim **Funkenfest** an der Schule geht sie live, und Glitch geht offline.

Alle Texte liegen in `public/content/story/welt.json` (Regionen, Orte, Einleitungen, Regeln, Glitch-Auftritte, Finale, Vorspann), `figuren.json` (Verbündete mit Lob, Bugs mit Vorstellung, Spott und Rückzug) und `heilbronn.json` (Stationen, Prolog, Finale). **Interne IDs sind aus Kompatibilitätsgründen alt geblieben:** Die ID `seidra` meint Glitch, `rolle: "gespinst"` (und das Feld `gespinst`) meint die Bugs, der Spielstand-Schlüssel `knoten` die Störstellen. Die frühere Story SCHATTENNETZ (Spinnenkönigin, bis 06.12.2026) steht nur noch als Historie in `docs/VORSCHLAG-SCHATTENNETZ.md`.

## Was drin ist

- **Heilbronn als Spielwelt:**
  - Figuren-Editor mit Outfits (18 davon als Belohnungen).
  - Begehbare Stadtkarte aus OpenStreetMap: Laufen per Tastatur oder Tippen, Kollision mit Gebäuden und Wasser, Wegsuche, Minikarte.
  - Flottes Tempo: Gehen 9 m/s, wer die Taste hält, rennt nach etwa 1 s (17 m/s), Umschalt = sofort rennen, lange Tipp-Wege laufen im Renntempo. **E-Roller** (Taste R oder Roller-Knopf im HUD, 28 m/s, bleibt im Spielstand gespeichert) mit Fahrtwind.
  - Stadtplan mit **Schnellreise** zu allen befreiten Stationen und zur aktuellen Station.
  - **Echte Orte:** 1023 Geschäfte, Lokale und Einrichtungen aus OpenStreetMap mit Symbol als Schild auf dem Dach (farbig nach Gruppe: Essen, Einkaufen, Dienste, Bildung, Kultur), Name und Art beim Antippen, die Figur läuft hin; dazu 300 Straßennamen auf der Karte. Weit weg nur Wichtiges, nah alles.
  - Schönere Karte: Satteldächer mit Ziegeln, Flachdächer mit Attika und Lüftung, Fenster, Wellen auf dem Neckar, Blumen und Grasbüschel in Parks; offline-Stationen mit Glitch-Störung (Scanlines, Farbstreifen, Pixelblöcke).
  - Passanten und Stadtbahn, 18 gezeichnete Wahrzeichen.
  - Ankunfts- und Befreiungsszenen, Störstellen mit Wiederholungsaufgaben, Finale an der Schule.
  - 59 Entdeckungen (Brunnen, Kunstwerke, Bühnen, Museen), die man beim Herumlaufen findet.
- **18 Orte** (= Kapitel) in 5 Regionen, 86 Lektionen, 889 Schritte, 266 Code-Aufgaben (davon 82 Etappen und 42 Fehlerjagden), 340 Fragen im Wiederholungspool, 18 Duelle – alles selbstkorrigierend (DOM, berechnete CSS-Werte, Konsole, Klick-Simulation).
- **Hinterhalte:** fünf Minispiele mit Zeitdruck, Sternen und Leitner-Priorität – Bugjagd (Fehler finden), Brückenbau (Zeilen ordnen), Wahr oder Lüge, Runenpaare, Code flicken (Lücken füllen). Nach jeder zweiten Lektion schaltet ein Hinterhalt die nächste frei; außerdem frei spielbar mit Rekorden.
- **Figuren im Spiel:** Spott-Reihen der Bugs bei Fehlern, Lob der Verbündeten bei Lösungen, Vorstellung beim ersten Auftritt, Rückzug nach dem Duell, Glitchs Auftritte an Schlüsselstationen und das Finale beim Funkenfest.
- **Gamification:** XP, Level, Sterne, Meilensteine, die Stadt, die Station für Station wieder online geht (dazu die Stationsübersicht `#/uebersicht`, früher „Karte von Hyperia“), befreite Stationen mit Regel und Beispiel (im Nachlesen und auf der Ich-Seite), Hinterhalt-Rekorde. Kein Lebens-System, keine Tagesziele, kein Druck durch Verlust.
- **Wiederholung, die sitzt:** Soundcheck (Leitner-System) vor jeder Lektion, Hinterhalte, Wiederholungslektion in jedem Kapitel, Duelle mit altem und neuem Stoff, Etappen, die Altes weiterverwenden.
- **Nachlesen während jeder Aufgabe:** Erklärungen und Beispiele der Lektion, Spickzettel (88 Konzept-Karten), Regeln der befreiten Orte – nie die Lösung. Aufgaben beschreiben das Ziel, Tipps sind gestuft (der Validator erzwingt das).
- **Das Projekt:** Alle bauen dieselbe FUNKEN-Website (Start, Programm, Galerie, Tickets, Impressum, style.css, script.js) – als echte, klickbare Website mit ZIP-Download. Finale „Showtime“: eigene Website mit automatisch geprüfter Checkliste.
- **Vorspann** (Video, 74 s, 1280×720, eigener Soundtrack, Untertitel, Heilbronn vom Hauptbahnhof bis zur JJWS, Glitch legt die Stadt lahm): beim ersten Start läuft er einmal ganz, danach Onboarding und Figur erstellen. Solange das Video fehlt, läuft die Lesefassung (sechs Bilder). Das Glitch-Video muss noch gerendert werden, siehe unten. Lehrkraft-Modus, druckbarer Lernbericht, heller/dunkler Modus, Klangkulisse.
- **Schulmodus:** Flask-Server mit SQLite, Pseudonym + Passwort je Person, Spielstand auf dem Server, Klassen-Dashboard (Accounts erzeugen, Druckliste, Fortschritt, Passwörter zurücksetzen), Admin-Verwaltung der Lehrkräfte, Dockerfile. Siehe [`server/README.md`](server/README.md).
- **Grafiken per Bild-API:** `npm run grafiken` erzeugt mit einem OpenAI-Schlüssel Figuren (Glitch, neun Bugs, Sam, Ayla, Jonas in mehreren Posen), alle Stationen in zwei Zuständen (gestört und wieder online) und die Vorspann-Szenen; die App und das Vorspann-Storyboard nutzen die Bilder automatisch, sonst flache SVG-Sigille.

Konzept, Didaktik, Story: siehe [`docs/`](docs/) – `KONZEPT.md`, `HEILBRONN-SPIEL.md`, `DIDAKTIK.md`, `PROJEKT-BIBEL.md` (Etappen), `AUTOREN-HANDBUCH.md`, `AUTOREN-BRIEFING.md`, offene Fragen in `FRAGEN.md`, Stand in `STATUS.md`.

## Nutzung

```
npm install
npm run dev        # http://localhost:5174/webwerkstatt/
npm run build      # statischer Build in dist/ (Demo, Basis /webwerkstatt/)
```

Karte und Orte neu bauen (OpenStreetMap, braucht `api.openstreetmap.org` und Python 3):

```
npm run karte:osm  # 16 OSM-Kacheln laden (scripts/heilbronn/osm-laden.sh)
npm run karte      # Stadtkarte → public/heilbronn/karte.json
npm run poi        # echte Orte mit Symbol + Straßennamen → public/heilbronn/poi.json
```

Deployment auf GitHub Pages läuft automatisch bei jedem Push auf `main` (`.github/workflows/deploy.yml`).

**Spielstand sichern (Demo):** Ich → „Spielstand herunterladen“ (JSON) und am nächsten Rechner wieder laden – wichtig bei Schulrechnern, die nach dem Neustart gelöscht werden. Im Schulmodus liegt der Spielstand auf dem Server.

**Lehrkraft-Modus:** Ich → Lehrkraft → Passwort (Standard `Werkstatt-2026`, im Repo liegt nur der SHA-256-Hash). Schaltet alle Orte frei. Ändern: `node scripts/lehrkraft-passwort.mjs "neues Passwort"`.

## Schulmodus (eigener Server)

```
WEBWERKSTATT_BASE=/ npm run build                 # App für den Server bauen (Basis /)
cd server && pip install -r requirements.txt
python app.py create-admin admin <passwort>       # ersten Admin anlegen
python app.py                                     # http://localhost:5000
```

Mittwald: Schritt-für-Schritt in [`docs/DEPLOY-MITTWALD.md`](docs/DEPLOY-MITTWALD.md), Upload-Paket mit `sh scripts/paket-schulserver.sh`. Danach als Admin anmelden und unter **Ich → Klassen** Lehrkräfte, Klassen und Accounts anlegen; die Pseudonym-Passwort-Liste wird einmal zum Drucken gezeigt. Jede Person meldet sich mit Pseudonym und Passwort an, der Spielstand ist an jedem Rechner da. Ohne Server verhält sich die App wie bisher (sie erkennt den Modus selbst über `/api/ping`). Docker, HTTPS, Backup, API: [`server/README.md`](server/README.md). Ende-zu-Ende-Test: `node scripts/schulmodus-test.mjs`.

## Grafiken erzeugen (OpenAI-Bild-API)

```
OPENAI_API_KEY=sk-… npm run grafiken      # alle 82 Bilder, vorhandene werden übersprungen (ca. 20–40 min)
npm run grafiken:liste                     # nur die Aufträge zeigen (kein Schlüssel nötig)
npm run grafiken -- --nur seidra           # Teilmenge, z. B. nur Glitch (ID seidra) oder --nur orte/
npm run grafiken -- --qualitaet high       # Standard: medium
npm run grafiken:manifest                  # Manifest neu schreiben
```

Ergebnis: `public/figuren/<id>/<pose>.webp` (Glitch unter der ID `seidra`: neutral, action, defeated, portrait; die neun Bugs: neutral, action, defeated; Sam, Ayla, Jonas: neutral, happy, thoughtful), `public/orte/<kapitel>/{netz,frei}.webp` (`netz` = von Glitch gestört, `frei` = wieder online), `public/intro/szenen/<n>.webp` und das Manifest `public/figuren/manifest.json`, nach dem die App entscheidet, ob sie Bilder oder Sigille zeigt. Stil und Aufträge: `scripts/grafiken/auftraege.mjs`. Ein Proxy (`HTTPS_PROXY`) wird beachtet. In der Cloud-Umgebung muss dafür `api.openai.com` in den Netzwerkeinstellungen freigegeben und der Schlüssel als Umgebungsvariable `OPENAI_API_KEY` hinterlegt sein (nie in den Chat schreiben). Nach dem Erzeugen `npm run intro:video`, damit der Vorspann die gezeichneten Szenen bekommt.

## Aufbau (datengetrieben)

```
public/content/curriculum.json               Blöcke + Kapitelreihenfolge
public/content/konzepte.json                 Konzept-Register + Spickzettel (kurz, beispiel, merke)
public/content/chapters/<id>/chapter.json    Titel, Icon, Farbe, Lektionsliste
public/content/chapters/<id>/lessons/*.json  Lektionen (explain/example/quiz/fill/order/pair/bug/code)
public/content/chapters/<id>/pool.json       Fragenpool (Soundcheck, Hinterhalte)
public/content/chapters/<id>/boss.json       Duell (Sams Prüfung + Bug)
public/content/projekt/etappen.json          GENERIERT: die 82 Etappen der FUNKEN-Website
public/content/story/welt.json               Regionen, 18 Orte (Bug, Einleitung, Regel, Beispiel), Glitch (ID seidra), Finale, Vorspann
public/content/story/figuren.json            Verbündete (Lob) und Bugs (Vorstellung, Spott-Reihe, Rückzug)
public/content/story/heilbronn.json          18 Stationen (Position, Ankunft, Befreiung, Fakt, Belohnung), Prolog, Finale
public/heilbronn/karte.json                  GENERIERT: Stadtkarte aus OpenStreetMap (scripts/heilbronn/)
public/heilbronn/poi.json                    GENERIERT: echte Orte mit Symbol + Straßennamen (scripts/heilbronn/poi-bauen.py)
public/heilbronn/fotos.json + fotos/         Fotos der Stationen von Wikimedia Commons mit Bildnachweis
src/stadt/                                   Spielwelt: Karte, Zeichnen, Wahrzeichen, echte Orte (orte.js), Figuren
public/figuren/, public/orte/, public/intro/ Bilder (Robby-Posen, generierte Figuren/Orte/Szenen), Vorspann-Video
scripts/intro-video/                         Storyboard (HTML), Soundtrack-Synth, Stichproben
scripts/grafiken/                            Bildaufträge und Stil für die Bild-API
content-src/                                 Quellen: Etappen-Kette (etappen/*.mjs), Kapitel-Generatoren (kapitel-NN.mjs)
server/                                      Schulmodus-Server (Flask + SQLite)
src/                                         App (Vite, Vanilla JS, CodeMirror 6)
```

Die Lektionen, Pools und Duelle werden aus `content-src/kapitel-NN.mjs` erzeugt (`node content-src/kapitel-04.mjs`) – Änderungen gehören in die Quellen.

## Qualitätssicherung

```
node scripts/baue-etappen.mjs          # Etappen-Kette → etappen.json + docs/PROJEKT-BIBEL.md
node scripts/validiere-inhalte.mjs     # Schema, Wortlimits, Lösungs-Leck, Pools, Duelle, Welt und Figuren
npm run build && node scripts/browser-test.mjs    # jede Code-Aufgabe: Lösung besteht, Starter fällt durch (Playwright)
node scripts/e2e-lektion.mjs <kapitel> <lektion>  # eine Lektion komplett durchspielen
node scripts/e2e-abnahme.mjs <kapitel>            # ein Duell komplett durchspielen
npm run smoke                                     # Rauchtest aller Ansichten: Vorspann, Ort, Lektion mit Spott/Lob, Hinterhalt, Duell, Karte, Ich, mobil (--shots)
node scripts/schulmodus-test.mjs                  # Schulmodus Ende-zu-Ende gegen den Flask-Server (braucht python3 + Flask)
```

Im Browser: Route `#/pruefung` (Lehrkraft-Modus) zeigt dieselbe Prüfung der Code-Aufgaben.

## Der Vorspann

Die App sucht das Video unter `public/intro/glitch-intro.{mp4,webm,vtt}` mit Poster `glitch-intro-poster.jpg`. **Stand 07.12.2026 fehlt es:** Das alte Video (`schattennetz-intro.*`) zeigte noch die Spinne und wurde gelöscht. Bis das neue gerendert ist, läuft beim ersten Start die **Lesefassung** (sechs Bilder mit Text aus `welt.json → vorspann`).

Das Video entsteht komplett lokal und reproduzierbar. Dafür braucht es **ffmpeg** (unter Windows z. B. `winget install Gyan.FFmpeg`) und einen Chromium-Browser:

```
npm run intro:proben /tmp/proben 2,10,20.5,28,37.4,46,56,64,69.6   # Stichproben-Screenshots des Storyboards
npm run intro:video                # rendert public/intro/glitch-intro.mp4 (+ .webm) + Poster + Untertitel (ca. 4 Minuten)
```

`scripts/intro-video/storyboard.html` ist ein deterministischer Film (`seek(t)`, Szenen nach `welt.json`: Hauptbahnhof am Morgen, die Anzeigetafeln flackern und Robby meldet sich, Flug über die echte Heilbronn-Karte zu den 18 Stationen, Glitch erwacht und die Stationen gehen offline, das Team vor der JJWS, Titel „GLITCH · Heilbronn“; die Karten zeichnet es mit demselben Code wie das Spiel), `scripts/intro-video/musik.mjs` erzeugt den Soundtrack synthetisch (d-Moll, 100 BPM), `scripts/render-intro-video.mjs` fotografiert mit Chromium und mischt mit ffmpeg. Liegen generierte Szenenbilder unter `public/intro/szenen/`, ersetzen sie die SVG-Kulissen. Das Storyboard lässt sich mit `?play` in Echtzeit ansehen (über den Server, den `npm run intro:proben` startet).

## Lizenz

MIT. Kartendaten und Orte © OpenStreetMap-Mitwirkende (ODbL 1.0). Fotos der Stationen: Wikimedia Commons, Autor und Lizenz stehen jeweils am Bild. Robby-Maskottchen: eigenes Material von Philipp Riegert.
