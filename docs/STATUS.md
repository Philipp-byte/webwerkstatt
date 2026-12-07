# Stand der Arbeiten (wird fortgeschrieben)

Zuletzt aktualisiert: 07.12.2026

## Fertig

- **07.12.2026 (abends) – Wasser, Boote, Leute mit Charakter, mehr Animationen** (Philipp: „nicht auf dem Wasser laufen … mit dem Schiff drüber … mit Leuten unterhalten … mehr Animationen“): Wasser sperrt (untergehen, anderswo auftauchen), Boot per B, drei Ausflugsschiffe; neun Charaktere mit Gesprächen und Reaktionen aufs Anrempeln; Straßenmusiker, Brunnen, Goldfunken, Staub, Hüpfen, Umschauen. Gefundene und behobene Fehler: Spielschleife konnte nach einem Fehler im ersten Bild stehen bleiben (jetzt abgefangen, Zeitschritt begrenzt); Aktionsknopf unten war nicht anklickbar; Aktionsknopf auf dem Handy zu schmal; lange Stationsnamen sprengten die Kachel unter „Ich“; Schulmodus-Test scheiterte am Timing beim Passwortwechsel; Schiffe starteten am Ufer und ragten aufs Land (jetzt Startplatz im offenen Wasser, Rumpfprüfung für Bug, Heck und Seiten). Neue Dateien `src/stadt/wasser.js`, `src/stadt/leute.js`.
- **07.12.2026 (später) – Lebendige Stadt, Tageszeit, Sammeln** (Philipp: „weitere Verbesserungen im Spiel, Schönheiten, zusätzliche Sachen“): Autos auf den echten Straßen (halten und hupen), Entenfamilien auf dem Neckar, Tauben, die auffliegen, Wolkenschatten, Laternen; Tageszeit nach echter Uhr (Abendgold, Nacht mit Lichtkegeln); 222 Datenpakete zum Einsammeln (2 XP); Orte-Album mit Stempeln für alle 1023 echten Orte im Stadtplan; vier neue Meilensteine; neue Klänge (Hupe, Quaken, Flattern, Paket, Stempel). Details in [`HEILBRONN-SPIEL.md`](HEILBRONN-SPIEL.md). Neue Dateien `src/stadt/leben.js`, `src/stadt/licht.js`.

- **07.12.2026 – GLITCH statt Spinne, schönere Karte, mehr Tempo, echte Orte** (Philipps Auftrag: „Weg mit der Spinne, das ist seltsam, mach was Passenderes; Karte schöner; Figuren schneller; Gebäude mit Symbolen, angepasst an die wirkliche Map“):
  - **Story GLITCH:** Spinnenkönigin Seidra, Schattennetz, neun Gespinste und Netzknoten sind raus. Neu ist **Glitch**, eine entlaufene, fehlerhafte KI aus einem alten Rechenzentrum, die Heilbronns Bildschirme und Websites stört (Bildrauschen, verrutschte Farbstreifen in Cyan und Magenta, Pixelblöcke). Ihre Lakaien sind neun **Bugs** (Pixel-Monster, Namen wie bisher: Knoten, Krakel, Lücke, Zerr, Schwindel, Blass, Streu, Quetsch, Starr). Stationen sind „offline“ und werden „wieder online gebracht“ („befreit“ bleibt als Wort). Unterwegs liegen **Störstellen** (früher Netzknoten) mit Wiederholungsaufgaben. Ayla heißt jetzt „Lichttechnikerin“. Titel „GLITCH · Heilbronn“. Hinterhalt-Spiele: „Bugjagd“ (früher Knotenjagd) und „Code flicken“ (früher Fäden flicken). Texte in `public/content/story/{figuren,welt,heilbronn}.json`. **Interne IDs bleiben:** `seidra` = Glitch, `rolle: "gespinst"` = Bug, Spielstand `stadt.knoten` = Störstellen.
  - **Vorspann:** Das alte Video `public/intro/schattennetz-intro.*` zeigte die Spinne und ist gelöscht. Die App sucht jetzt `public/intro/glitch-intro.{mp4,webm,vtt}` + `glitch-intro-poster.jpg`; solange es fehlt, läuft beim ersten Start die Lesefassung (sechs Bilder aus `welt.json`, schon auf Glitch umgeschrieben). Das Storyboard `scripts/intro-video/storyboard.html` wird auf Glitch umgebaut.
  - **Tempo:** Gehen 9 m/s (vorher 5,2), wer die Taste hält, rennt nach etwa 1 s mit 17 m/s (vorher 9,5), Umschalt = sofort rennen, lange Tipp-Wege laufen im Renntempo. Neu: **E-Roller** (Taste R oder Roller-Knopf rechts im HUD, 28 m/s, im Spielstand als `stadt.roller` gemerkt), Fahrtwind-Striche bei hohem Tempo. **Schnellreise** im Stadtplan zu allen befreiten Stationen und zur aktuellen Station (vorher nur befreite).
  - **Echte Orte aus OpenStreetMap:** neues Skript `scripts/heilbronn/poi-bauen.py` (`npm run poi`, liest dieselben OSM-Kacheln wie `karte-bauen.py`) schreibt `public/heilbronn/poi.json` (≈ 48 KB): 1023 Orte mit Symbol als Schild auf dem Dach (Restaurants 🍽️, Imbiss 🍔, Cafés ☕, Bäckereien 🥨, Supermärkte 🛒, Mode 👕, Friseure 💇, Apotheken 💊, Banken 🏦, Schulen 🏫, Kirchen ⛪, Museen, Theater 🎭, Hotels 🏨, Parkhäuser 🅿️ …; Farbe je Gruppe: Essen orange, Einkaufen blau, Dienste grün, Bildung gelb, Kultur lila) und 300 Straßenbeschriftungen (235 Straßen). Anzeige in `src/stadt/orte.js`: weit weg nur Wichtiges, nah alles, Namen ab starkem Zoom (z. B. „DB Reisezentrum“); Schild antippen → Name und Art, die Figur läuft hin. Die Overpass-API war überlastet, deshalb lädt `scripts/heilbronn/osm-laden.sh` über die offizielle OSM-API in 16 Kacheln. Quelle ODbL.
  - **Karte schöner** (`src/stadt/render.js`): Satteldächer mit First und Ziegelreihen bei Wohnhäusern und Kirchen, Flachdächer mit Attika und Lüftungskästen, Fenster an den sichtbaren Südwänden, abwechselnde Dachfarben, Wellen auf dem Neckar, Grasbüschel und Blumen in Parks, Bäume mit Kontur und Schattenseite. Über offline-Stationen liegt die Glitch-Störung (Scanlines, Farbstreifen, Pixelblöcke), der Bug schwebt über der aktuellen Station.
  - **Bildaufträge** (`scripts/grafiken/auftraege.mjs`): Glitch, Pixel-Bugs, gestörte Stationen und Vorspann-Szenen ohne Spinne; IDs und Dateinamen unverändert.
  - **Tests:** Validator 0 Fehler, Build ok, `scripts/smoke-test.mjs` bestanden (unter Windows mit `CHROMIUM_PATH` auf Edge, `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`, weil die Playwright-Browser nicht installiert sind).

- **Spielwelt Heilbronn (Dezember 2026, Philipps Wunsch „Figuren mit Outfit, durch Heilbronn laufen, vom Hauptbahnhof zur Schule, Stopps an Sehenswürdigkeiten mit Aufgaben“):**
  - Figuren-Editor `#/figur`.
  - Begehbare Stadt `#/` aus OpenStreetMap (2,5 × 2,6 km, 6000 Gebäude, 4000 Wege, Neckar, Brücken, Gleise).
  - 18 Stationen mit gezeichneten Wahrzeichen, Ankunfts- und Befreiungsszenen, echten Fakten und Outfit-Belohnungen.
  - Netzknoten (seit 07.12.2026: Störstellen) mit Wiederholungsaufgaben, Passanten, Stadtbahn, Minikarte, Stadtplan mit Schnellreise.
  - Steuerung am Handy mit Tippen und Zwei-Finger-Zoom.
  - Neuer Vorspann (Heilbronn statt Weberei).
  - Smoke-Test deckt Figur → Stadt → Station → Befreiung ab.
  - Alles in [`HEILBRONN-SPIEL.md`](HEILBRONN-SPIEL.md).

- **Inhalte (unverändert gültig):** 18 Kapitel, 86 Lektionen, 889 Schritte, 266 Code-Aufgaben (82 Etappen, 42 Fehlerjagden), 340 Pool-Fragen, 18 Duelle (ehemals Abnahmen) mit 198 Aufgaben; Validator 0 Fehler; Browser-Test aller Code-Aufgaben bestanden. Quellen in `content-src/`, generiert nach `public/content/`.
- **Story SCHATTENNETZ – ersetzt durch GLITCH am 07.12.2026 (11.10.2026, nach Philipps Rückmeldung „Fantasiewelt, ein Gegner, mehrere Lakaien wie bei PyQuest, aber andere Story“):** Hyperia mit fünf Regionen und 18 Orten, Seidra als Gegnerin, neun Gespinste als Lakaien, Verbündete Sam/Ayla/Jonas/Robby. Texte in `public/content/story/welt.json` und `figuren.json` (Validator prüft beides). Konzept und Mockups: `VORSCHLAG-SCHATTENNETZ.md`.
- **App (Stand Oktober 2026, Story-Begriffe ersetzt durch GLITCH):** Karte von Hyperia (SVG, leuchtet Ort für Ort auf), Ort-Seite mit Einleitung (drei Sprechblasen), Weg (Lektionen, Hinterhalte, Duell), befreite Orte mit Regel und Beispiel; Lektions-Player mit Spott-Reihen der Gespinste (feste Reihenfolge, Vorstellung beim ersten Mal) und Lob der Verbündeten; fünf Hinterhalt-Spiele (Knotenjagd, Brückenbau, Wahr oder Lüge, Runenpaare, Fäden flicken – seit 07.12.2026 heißen sie Bugjagd und Code flicken) mit Timer, Sternen, Leitner-Priorität und Freischalt-Logik; Duell mit Spott, Lob, Rückzug und Finale; Ich-Seite (Statistik, Meilensteine, Was sitzt, Rekorde, Orte, Spielstand, Einstellungen); Nachlesen mit Regeln der befreiten Orte; Lernbericht; dunkles, flaches Design in Violett mit hellem Modus. Entfernt: Turnier, Crews, Zwischenspiele, Spielerkarte, Ränge, Combo, Tagesziel, Tages-Serie, Trainingslager.
- **Vorspann SCHATTENNETZ – ersetzt durch GLITCH, Video am 07.12.2026 gelöscht:** neues Storyboard (sieben Szenen, 74 s) und Soundtrack, gerendert nach `public/intro/schattennetz-intro.{mp4,webm,vtt}` + Poster. Beim ersten Start läuft das Video ohne Überspringen bis zum Ende, danach Lesefassung (sechs Bilder aus `welt.json`) und Onboarding.
- **Schulmodus:** `server/` (Flask + SQLite): Pseudonym + Passwort je Person, Rollen student/teacher/admin, Spielstand als JSON-Dokument je Account, Klassen mit Account-Generator und Druckliste, Klassenübersicht (Orte, Lektionen, Sterne, XP, zuletzt aktiv), Passwort zurücksetzen und ändern, Admin-Verwaltung der Lehrkräfte, CLI-Bootstrap, Dockerfile mit gunicorn, README. Frontend: Moduserkennung, Login, Sync (2 s gebündelt, Beacon beim Verlassen, kontogebunden), Klassenansicht, Passwort ändern unter „Ich“. Ende-zu-Ende-Test `scripts/schulmodus-test.mjs` grün (18 Prüfungen).
- **Grafik-Pipeline:** `scripts/grafiken-erzeugen.mjs` + `scripts/grafiken/auftraege.mjs` (82 Aufträge: Figuren, Orte in zwei Zuständen, Vorspann-Szenen; OpenAI Images API, WebP, transparente Figuren, Proxy-Unterstützung, Manifest). App und Storyboard nutzen vorhandene Bilder automatisch.
- **QA-Werkzeuge:** `validiere-inhalte.mjs` (jetzt mit Welt/Figuren und Warnung bei alten Turnier-Begriffen), `smoke-test.mjs` (neuer Ablauf), `schulmodus-test.mjs`, `browser-test.mjs`, `e2e-lektion.mjs`, `e2e-abnahme.mjs`, `qa-kapitel.mjs`, `intro-video/stichproben.mjs`.

## In Arbeit / wartet auf Philipp

- **Vorspann GLITCH rendern:** Sobald das Storyboard umgebaut ist, `npm run intro:video` → `public/intro/glitch-intro.{mp4,webm,vtt}` + `glitch-intro-poster.jpg`. Braucht **ffmpeg**, das auf Philipps Rechner noch fehlt (z. B. `winget install Gyan.FFmpeg`, danach neues Terminal). Bis dahin läuft die Lesefassung.
- **Fotos der Stationen:** `npm run fotos` lädt sie mit Bildnachweis von Wikimedia Commons. In der Cloud-Sitzung hat Wikimedia stark gebremst (HTTP 429), deshalb fehlen dort noch Fotos. Auf einem normalen Rechner einmal laufen lassen und committen.
- **Fakten gegenlesen:** Fakten und Texte der Stationen in `public/content/story/heilbronn.json`, siehe `FRAGEN.md`.
- **Mittwald:** Hochladen auf den Server ging aus der Cloud nicht. Anleitung für eine lokale Sitzung: `UEBERGABE-MITTWALD.md`.

- **Bilder erzeugen:** Die Pipeline ist fertig, konnte in der Cloud-Sitzung aber nicht laufen – es fehlen der Schlüssel (`OPENAI_API_KEY`) und die Freigabe von `api.openai.com` in den Netzwerkeinstellungen der Umgebung. Sobald beides da ist: `npm run grafiken`, danach `npm run intro:video` (Szenenbilder) und committen. Bis dahin zeigt die App Sigille. Die Aufträge beschreiben seit 07.12.2026 Glitch und die Bugs.
- **Server aufsetzen:** `server/README.md` beschreibt Einrichtung, Docker, HTTPS (Reverse-Proxy) und Backup. Offen: Wo soll der Server laufen (Schulnetz, eigener Rechner, Hoster)? Siehe `FRAGEN.md`.
- Feinschliff nach dem ersten Unterrichtseinsatz.

## So prüfst du den Stand

```
npm install
npm run dev                                   # http://localhost:5174/webwerkstatt/
node scripts/validiere-inhalte.mjs            # Inhalte, Welt, Figuren
npm run smoke                                 # Rauchtest aller Ansichten
node scripts/schulmodus-test.mjs              # Schulmodus (python3 + Flask nötig)
npm run intro:video                           # Vorspann-Video neu rendern (braucht ffmpeg)
npm run poi                                   # echte Orte + Straßennamen neu bauen (braucht die OSM-Kacheln)
```
Lehrkraft-Modus (Ich → Lehrkraft, Passwort `Werkstatt-2026`) schaltet alle Stationen frei.
