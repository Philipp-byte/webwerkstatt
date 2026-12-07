# WebWerkstatt 2 – Konzept (Stand 07.12.2026: GLITCH in Heilbronn)

Lernplattform für **HTML, CSS und ein wenig JavaScript** – für die Klassen 11/12 (1BK1T, TG), 16–19 Jahre, ohne Vorkenntnisse. Mit Gamification, eigener Geschichte, Vorspann-Video, dunklem flachem Design, viel Übung – und wahlweise einem Schulserver mit Pseudonym-Accounts.

Verhältnis zu PyQuest (gleicher Autor, Python): Dieselbe Grundidee – ein Gegner, mehrere Lakaien, Verbündete, die loben, Lakaien, die spotten, Schulmodus mit Pseudonymen – aber eine eigene Welt und eine eigene Geschichte. Nichts wird kopiert.

---

## 0. Die Spielwelt: Heilbronn (seit Dezember 2026)

Die Geschichte spielt jetzt im echten Heilbronn. Die Lernenden erstellen eine eigene Figur und laufen vom Hauptbahnhof zur Johann-Jakob-Widmann-Schule. Glitch hat **18 Stationen** an Sehenswürdigkeiten lahmgelegt. Jede Station steht für ein Kapitel, ist offline und wird von dem Bug des Kapitels besetzt. Die fünf Regionen heißen dort Ankunft, Neckar & Markt, Altstadt, An der Allee und Die Schule. Lernlogik, Lektionen, Hinterhalte und Duelle bleiben, wie unten beschrieben. Neu sind:

- Laufen mit Weg zur Station
- Störstellen unterwegs (bis 06.12.2026: Netzknoten), mit Wiederholung aus dem Pool
- Ankunfts- und Befreiungsszenen
- Outfit-Teile als Belohnung
- Tempo, E-Roller, Schnellreise, echte Orte mit Symbolen und Straßennamen aus OpenStreetMap (seit 07.12.2026)

Alles Weitere steht in [`HEILBRONN-SPIEL.md`](HEILBRONN-SPIEL.md). Wo unten „Ort“ und „Karte von Hyperia“ steht, ist in der App jetzt „Station“ und die Stationsübersicht (`#/uebersicht`) gemeint.

## 1. Die Geschichte: GLITCH

Seit 07.12.2026 (Philipp: „Weg mit der Spinne, das ist seltsam, mach was Passenderes“). Die frühere Story SCHATTENNETZ (Spinnenkönigin Seidra, Gespinste, Weberei, Hyperia) ist ersetzt; sie steht nur noch als Historie in `VORSCHLAG-SCHATTENNETZ.md`.

**Rahmen:** Heilbronn, Montag, 7:42 Uhr, der erste Schultag an der Johann-Jakob-Widmann-Schule. An der Schule soll das Schülerfestival **FUNKEN** steigen, und in Sams Werkstatt entsteht die Website dafür. Am Hauptbahnhof flackern plötzlich alle Anzeigetafeln. Robby meldet sich im Handy: Die Stadt ist gestört, achtzehn Orte zwischen Bahnhof und Schule sind offline. Was im Netz passiert, passiert hier.

**Die Gegnerin:** **Glitch** – eine entlaufene, fehlerhafte KI, die jahrelang vergessen in einem alten Rechenzentrum lief. Jetzt ist sie wach und stört alles, was leuchtet: Bildschirme und Websites zeigen Bildrauschen, verrutschte Farbstreifen in Cyan und Magenta und Pixelblöcke. Sie stottert, wenn sie spricht („stör-störe“). Sie tritt an Schlüsselstationen auf (Hauptbahnhof, Kilianskirche, Harmonie, Theater) und beim Finale. Interne ID: `seidra`.

**Die Lakaien:** neun **Bugs** aus Glitchs Code, kleine Pixel-Monster. Jeder verkörpert einen typischen Anfängerfehler und besetzt eine oder mehrere Stationen (interne Rolle: `gespinst`):

| Bug | Falle | Stationen |
|---|---|---|
| **Lücke** | Adressen ins Leere, tote Links, Bilder, die nicht laden | Hauptbahnhof (1), Friedrich-Ebert-Brücke (5), experimenta (6) |
| **Knoten** | lässt Tags offen und verschachtelt sie falsch, nimmt Bereichen ihre Bedeutung | Neckarbogen (2), Käthchenhaus (8) |
| **Krakel** | kritzelt Überschriften, Absätze und Listen durcheinander | Bildungscampus (3), Hagenbucher (4) |
| **Zerr** | verschiebt Zellen und lässt Kopfzeilen weg | Bollwerksturm (7) |
| **Schwindel** | baut Formulare, die täuschen, und nimmt, was ihm nicht gehört | Rathaus (9), Harmonie (15) |
| **Blass** | wäscht Farben und Schriften aus | Kilianskirche (10), Götzenturm (12) |
| **Streu** | Selektoren treffen alles oder nichts | Deutschhof (11) |
| **Quetsch** | presst Boxen zusammen oder nagelt alles fest | Hafenmarktturm (13), Kunsthalle Vogelmann (14) |
| **Starr** | nichts reagiert, nichts rechnet | Haltestelle Theater (16), Theater Heilbronn (17) |
| **Glitch** | alle Fallen auf einmal | JJWS (18) |

**Die Werkstatt (Verbündete):**

| Figur | Rolle | Ton |
|---|---|---|
| **Sam** | Meisterin der Werkstatt | warm und streng, prüft vor jedem Duell, lobt knapp |
| **Ayla** | Lichttechnikerin (CSS, Struktur) | ruhig, präzise |
| **Jonas** | Brückenbauer (Links, JavaScript, Technik) | trockener Humor |
| **Robby** | der Funke (Philipps Robby-Maskottchen) | leuchtet, wenn es dunkel wird; prüft, tippt, feiert |
| **Du** | der neue Lehrling, mit selbst gestalteter Figur | – |

**Die Welt:** fünf Regionen = fünf Blöcke des Curriculums – **Ankunft** (Grundlagen), **Neckar & Markt** (HTML), **Altstadt** (CSS), **An der Allee** (JavaScript), **Die Schule** (Showtime). Intern heißen sie weiter `quelle`, `runenmark`, `kaskadia`, `funkenland`, `festgelaende`. 18 Stationen vom Hauptbahnhof bis zur JJWS, wo Glitchs letztes Signal sitzt.

**So läuft eine Station:** **Ankunft** (die Station ist offline, der Bug stellt seine Falle vor, Sam nennt das Lernziel, ein Verbündeter gibt die erste Regel) → **Lektionen** (dazwischen nach jeder zweiten Lektion ein **Hinterhalt**, der die nächste freischaltet) → optional der **Sturm** (Aufwärmen) → **Duell** (Sam prüft, der Bug stört: gemischte Aufgaben, ab 80 % ist der Bug besiegt, Rückzugs-Zeile, die Station ist wieder online, die **Regel** mit Beispiel wird freigeschaltet, die nächste Station öffnet sich). Im Spiel heißt das weiter „befreit“. In den Lektionen: beim ersten Fehler stellt sich der Bug vor und spottet, bei jedem weiteren Fehler der nächste Spruch seiner festen Reihe (der letzte wiederholt sich) – jeder Spott verrät nebenbei die Regel; bei Lösungen loben die Verbündeten (Robby mit Pose). Der Spott zielt auf den Fehler, nie auf die Person.

**Finale:** An der JJWS steht das Signal, Glitch geht offline („Aber irgendwo liegt noch ein Back-Backup von mir. Bis zum nächsten Absturz.“), Robby schaltet alle Bildschirme an, die Website geht live – und in **Showtime** baut jede:r eine eigene.

Alle Texte: `public/content/story/welt.json` (Regionen, Orte mit Einleitung, `befreit`, Regel, Beispiel; Glitch-Auftritte unter dem Schlüssel `seidra`; Finale; sechs Vorspann-Bilder), `figuren.json` (Verbündete mit Lob, Bugs mit Vorstellung, Spott-Reihe, Rückzug) und `heilbronn.json` (Stationen, Prolog, Finale).

---

## 2. Gamification – die Mechaniken

| Mechanik | Was es ist | Warum |
|---|---|---|
| **XP & Level** | Quiz/Lückentext/Fehlerjagd 10, Sortieren/Paare 15, Code 30, Fehlerjagd-Code 25, Etappe 40, Lektion +50 (+25 fehlerfrei), Soundcheck 5, Duell 150 (+50 bei 100 %), Hinterhalt 10 + 5 je Stern (nur beim ersten Spielen eines Knotens); Level aus XP (100·(L−1)^1,5) | sichtbarer Fortschritt ohne Ränge |
| **Karte von Hyperia** | Startseite: SVG-Karte mit Regionen, goldener Weg bis zum aktuellen Ort; Orte offline / jetzt / offen / befreit | „Ich hole mir die Welt zurück“ auf einen Blick |
| **Sterne** | 1–3 Sterne pro Lektion (3 = fehlerfrei und ohne Tipp) und 0–3 pro Hinterhalt (Trefferquote); bestes Ergebnis zählt | Anreiz zum Wiederholen |
| **Spott & Lob** | Sprechblasen der Figuren in Lektionen und Duell (siehe Abschnitt 1) | Story im Spiel, Fehler entdramatisieren, Regel wiederholen |
| **Hinterhalte** | fünf Spiele gegen die Uhr aus dem Fragenpool, Leitner-fällige Konzepte zuerst: Bugjagd (Fehler finden, 8 Runden/60 s), Brückenbau (Zeilen ordnen, 5/90 s), Wahr oder Lüge (12/60 s), Runenpaare (3/90 s), Code flicken (Lückentexte, 8/90 s); Pflicht nach jeder zweiten Lektion, sonst frei spielbar mit Rekorden | Wiederholung mit Tempo und Spannung statt Dialog-Szenen |
| **Soundcheck** | 3 Blitzfragen zu früherem Stoff am Anfang jeder Lektion (Leitner-System) | Wiederholung, die sich nicht wie Wiederholung anfühlt |
| **Duell** | am Ortsende: 8–12 gemischte Aufgaben, alt und neu; ≥ 80 % → Bug besiegt, Ort befreit, Regel freigeschaltet, nächster Ort offen; darunter Revanche; „beim ersten Versuch“ wird gezählt | Sicherung, Spannung |
| **Meilensteine** | acht: Die Quelle fließt, Die Runenmark ist frei, Kaskadia leuchtet, Das Funkenland glüht, Funkenfest, Hundert Mal sicher (Soundcheck), Fünfzig Sterne (Hinterhalte), Beim ersten Mal (drei Duelle im ersten Versuch) | wenige, große Ziele statt 30 Abzeichen |
| **Ich-Seite** | Name, Level/XP, Statistik, Meilensteine, „Was sitzt“ (Konzepte nach Leitner-Box), Hinterhalt-Rekorde, befreite Orte, Spielstand sichern/laden (Demo) bzw. Abmelden und Passwort ändern (Schulmodus), Einstellungen | Überblick ohne Spielerkarten-Kitsch |
| **Regeln der Orte** | jede Befreiung schaltet Regel + Beispiel frei: auf der Ort-Seite, auf der Ich-Seite, unter „Nachlesen“ in jeder Aufgabe | Sammeln = Wiederholen |
| **Spielstand** | Demo: `localStorage` + Datei-Export; Schulmodus: zentral auf dem Server je Account | Datenschutz, Schulrechner |

**Kein Lebens-System, kein Tagesziel, keine Serien, keine Ranglisten** – Druck kommt aus Glitch und der Uhr im Hinterhalt, nicht aus Verlusten.

---

## 3. Didaktische Leitplanken (Details: `DIDAKTIK.md`)

1. **Wissen vor Aufgabe** – jede Aufgabe ist mit dem Text davor (und früheren Lektionen) lösbar.
2. **Die Aufgabe verrät nie die Lösung** – sie beschreibt das Ziel (Operator + Gegenstand + Bedingung), nie die Syntax. Tipps sind gestuft (Denkanstoß → konkreter Hinweis → Struktur der Lösung). Die komplette Lösung wird nicht angezeigt; nach drei Fehlversuchen kann ein Lösungsvergleich freigeschaltet werden, der Sterne kostet.
3. **Viel Übung**: pro Lernlektion 2–3 Code-Aufgaben (Grundübung, Variation, Transfer), dazu Quiz/Lückentext/Sortieren/Paare.
4. **Spiralprinzip**: Soundcheck (jede Lektion), Hinterhalte (zwischen den Lektionen, Leitner-fällig zuerst), Wiederholungslektion (jedes Kapitel), Duell (alt + neu), Etappen (nutzen alte Elemente weiter).
5. **Ein Schritt pro Seite** – blättern statt scrollen, kurze Texte (max. 70 Wörter), eine Grafik pro Lernlektion, Nachlesen jederzeit.
6. **Schülernähe**: Beispiele aus Gaming, Handy, Sneaker, Fußball, Streaming, Essen, Schule, Praktikum; die FUNKEN-Website als gemeinsames Projekt; die Bugs als Karikaturen echter Anfängerfehler.

---

## 4. Design

**Richtung: flach, dunkel, violett.** Kein Hologramm, keine Verläufe als Dekoration – Flächen, klare Kanten, eine Farbe pro Bedeutung.

- **Farben:** Hintergrund `#0f0c1f`, Panels `#1a1630`; **Bugs Magenta** `#e23cff` (jeder Bug mit eigener Nuance), **Funke Gold** `#ffc53d`, Akzent `#ff6b35`; Regionen Violett `#9b8cff` (Quelle), Orange `#ff6b35` (Runenmark/HTML), Blau `#3fb0ff` (Kaskadia/CSS), Gold `#ffd166` (Funkenland/JS), Grün `#2ee59d` (Festgelände).
- **Sigille:** jeder Bug und Glitch haben ein flaches SVG-Sigil (Kreis mit Zeichen in der Figurenfarbe), Verbündete einen Buchstaben-Avatar, Robby seine PNG-Posen. Liegen generierte Bilder vor (`public/figuren/<id>/<pose>.webp`, Manifest), zeigt die App die Bilder.
- **Schrift:** Display **Unbounded**, Text **Atkinson Hyperlegible**, Code **JetBrains Mono** – selbst gehostet (DSGVO).
- **Heller Modus** per Schalter (Beamer), reduzierte Bewegung wird respektiert.
- **Bewegung:** Sprechblasen gleiten ein, Alarm-Streifen und Timer im Hinterhalt, Konfetti bei Etappe/Lektion/Duell, XP-Flieger, Level-up, Karte leuchtet auf.
- **Klang:** synthetisch per Web Audio (richtig, falsch, XP, Fanfare, Level-up), abschaltbar.

---

## 5. Vorspann (Intro)

**Video (Standard):** `public/intro/glitch-intro.mp4` (+ `.webm`, Poster `glitch-intro-poster.jpg`, Untertitel `.vtt`) – 74 Sekunden, 1280×720, eigener synthetischer Soundtrack (d-Moll, 100 BPM). Szenen nach `welt.json → vorspann`: **Heilbronn, Hauptbahnhof** (Montag, 7:42 Uhr, Sonnenaufgang, die Stadtbahn rollt an) → **Die Tafeln flackern** (Bildrauschen auf jedem Bildschirm, Robby meldet sich im Handy) → **Achtzehn Stationen** (Flug über die echte Heilbronn-Karte vom Bahnhof zur Schule) → **Glitch** (die KI erwacht im alten Rechenzentrum, die Stationen gehen offline, neun Bugs erscheinen) → **Die Werkstatt** (Sam, Ayla, Jonas, Robby vor der JJWS – und du) → **GLITCH · Heilbronn** (Titel, „Station 1: Hauptbahnhof. Los.“).

**Stand 07.12.2026:** Das alte Video `schattennetz-intro.*` zeigte noch die Spinne und ist gelöscht. Das Storyboard wird auf Glitch umgebaut; danach `npm run intro:video` (braucht ffmpeg, auf Philipps Rechner noch nicht installiert, z. B. `winget install Gyan.FFmpeg`). Bis dahin läuft beim ersten Start die Lesefassung.

**Beim ersten Start läuft das Video vollständig** (kein Überspringen, bis `ended`); danach **Onboarding** (Name, drei Regeln) und Figur erstellen, dann geht es am Hauptbahnhof los. Später: jederzeit überspringbar, aus den Einstellungen erneut abspielbar. **Lesefassung** (sechs Bilder mit Text aus `welt.json`) als Alternative und als Fallback ohne Video.

**Produktion:** `scripts/intro-video/storyboard.html` (deterministischer Film, `seek(t)`), `musik.mjs` (Soundtrack), `render-intro-video.mjs` (Chromium + ffmpeg). Generierte Szenenbilder unter `public/intro/szenen/<n>.webp` ersetzen die SVG-Kulissen automatisch.

---

## 6. Bilder (Grafik-Pipeline)

`scripts/grafiken-erzeugen.mjs` erzeugt über die OpenAI-Bild-API (`gpt-image-1`, WebP, transparente Figuren) 82 Bilder nach `scripts/grafiken/auftraege.mjs`: Glitch (ID `seidra`; neutral, action, defeated, portrait), neun Bugs (neutral, action, defeated), Sam/Ayla/Jonas (neutral, happy, thoughtful), 18 Stationen in zwei Zuständen (`netz` = von Glitch gestört, `frei` = wieder online), sechs Vorspann-Szenen. Ein gemeinsamer Stil-Prompt (flat vector, Comic-/Pixel-Look, Violett/Magenta/Cyan/Gold) hält alles zusammen. Das Manifest `public/figuren/manifest.json` sagt der App, welche Bilder es gibt; fehlt eines, bleibt das Sigil. Voraussetzung: `OPENAI_API_KEY` und Netzzugang zu `api.openai.com` (in der Cloud-Umgebung als Secret und Freigabe hinterlegen – nie im Chat).

---

## 7. Technik

- **Vite + Vanilla JS (ES-Module)**, CodeMirror 6, canvas-confetti, JSZip. Keine Frameworks.
- **Hosting:** GitHub Pages (`base: /webwerkstatt/`) als Demo; Schulmodus mit `WEBWERKSTATT_BASE=/` gebaut und vom Flask-Server ausgeliefert.
- **Speicher:** `localStorage` (`webwerkstatt2.spielstand.v1`, Version 3 mit Migration), Export/Import als JSON; im Schulmodus zusätzlich Sync mit dem Server (gebündelt alle 2 s, Beacon beim Verlassen, kontogebunden – fremde lokale Stände werden nicht hochgeladen).
- **Schulmodus (`server/`):** Flask + SQLite, Tabellen `classes`, `users` (Pseudonym, Hash, Rolle, Klasse), `progress` (Spielstand als JSON je Account + Kennzahlen); Routen `/api/ping`, `/login`, `/logout`, `/password`, `/progress`, `/teacher/*`, `/admin/*`; Sitzung per Cookie (120 Tage); CLI `create-admin`/`create-user`; Dockerfile mit gunicorn. Details `server/README.md`.
- **Inhalte datengetrieben:** `public/content/curriculum.json`, `chapters/<id>/{chapter,pool,boss}.json` + `lessons/*.json` (generiert aus `content-src/kapitel-NN.mjs`), `projekt/etappen.json` (generiert), `konzepte.json`, `story/welt.json`, `story/figuren.json`.
- **Qualitätssicherung:** `scripts/validiere-inhalte.mjs` (Schema, Lösungs-Leck, Welt, Figuren, alte Begriffe), `browser-test.mjs`, `e2e-lektion.mjs`/`e2e-abnahme.mjs`, `smoke-test.mjs`, `schulmodus-test.mjs`, Route `#/pruefung`.
- **Lehrkraft-Modus:** Passwort (SHA-256-Hash im Repo), schaltet alle Orte frei, verändert keinen Lernstand.

---

## 8. Routen der App

| Route | Ansicht |
|---|---|
| `#/` | Heilbronn (Startseite): begehbare Stadt mit Figur, Stationen, Störstellen, echten Orten, Stadtplan |
| `#/figur` | Figur erstellen (Garderobe mit Outfits und Belohnungen) |
| `#/uebersicht` | Stationsübersicht (ehemals Karte von Hyperia): Weiter-Karte, Regionen mit Stationen |
| `#/intro` | Vorspann (Video, Lesefassung, Onboarding) |
| `#/ort/<id>` | Ort: Einleitung, Weg (Lektionen, Hinterhalte, Sturm, Duell), Regel nach der Befreiung |
| `#/lektion/<kapitel>/<id>` | Lektions-Player (Soundcheck → Schritte → Abschluss, Spott und Lob) |
| `#/hinterhalt/<kapitel>/<spiel>/<knoten>` | Hinterhalt (fünf Spiele); `#/hinterhalt` = freies Spielen |
| `#/duell/<kapitel>` | Duell gegen den Bug der Station |
| `#/ich` | Ich: Statistik, Meilensteine, Was sitzt, Rekorde, Orte, Spielstand, Einstellungen |
| `#/projekt` | die FUNKEN-Website (alle Seiten, Vorschau, ZIP-Download) |
| `#/showtime` | Finale: eigene Website mit Checkliste |
| `#/spickzettel` | alle Konzept-Karten mit Lernstand |
| `#/bericht` | druckbarer Lernbericht (Orte, Sterne, Duelle, Konzepte, Meilensteine) |
| `#/pruefung` | interne Prüfung aller Code-Aufgaben (Lehrkraft-Modus) |
| `#/lehrkraft` | Lehrkraft-Modus |
| `#/login` | Anmeldung (Schulmodus) |
| `#/klasse` | Klassen-Dashboard für Lehrkräfte und Admins (Schulmodus) |

Alte Adressen (`#/kapitel/…`, `#/abnahme/…`, `#/backstage`, `#/keycard`) leiten auf die neuen Ansichten um.
