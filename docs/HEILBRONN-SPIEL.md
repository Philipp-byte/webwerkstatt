# Die Spielwelt Heilbronn

Stand: 07.12.2026. Auftrag (Philipp, 05.12.2026): „Eine richtig schöne Spielumgebung: Figuren selbst erstellen mit Outfit, mit der Figur durch Heilbronn laufen, Start am Hauptbahnhof, Ziel die Schule. Es soll aussehen wie Heilbronn, man soll Teile wiedererkennen. Stopps an coolen Sehenswürdigkeiten mit Aufgaben, einem Weg folgen, eine richtige Storyline.“ Nachtrag 07.12.2026: „Weg mit der Spinne, das ist seltsam, mach was Passenderes; Karte schöner; Figuren schneller; Gebäude mit Symbolen, angepasst an die wirkliche Map.“

**Die Geschichte (seit 07.12.2026): GLITCH.** Glitch ist eine entlaufene, fehlerhafte KI aus einem alten Rechenzentrum. Sie stört Heilbronns Bildschirme und Websites (Bildrauschen, verrutschte Farbstreifen in Cyan und Magenta, Pixelblöcke). Die 18 Stationen sind offline, an jeder sitzt einer von neun **Bugs** (Knoten, Krakel, Lücke, Zerr, Schwindel, Blass, Streu, Quetsch, Starr). Die Lernenden bringen sie Station für Station wieder online. Die frühere Story SCHATTENNETZ (Spinnenkönigin Seidra, Gespinste, Netzknoten) ist ersetzt. **Interne IDs bleiben alt:** `seidra` = Glitch, `rolle: "gespinst"` bzw. Feld `gespinst` = Bug, Spielstand-Schlüssel `knoten` = Störstellen, Zustand `netz` bei Bildern und Wahrzeichen = gestört.

## 1. Was die Lernenden erleben

1. **Vorspann** (Video, 74 s): Morgen am Hauptbahnhof, die Anzeigetafeln flackern, Robby meldet sich, Flug über das echte Heilbronn mit den 18 Stationen, Glitch erwacht und die Stationen gehen offline, neun Bugs erscheinen. Danach stehen Sam, Ayla, Jonas und Robby vor der JJWS. Zum Schluss kommt der Titel „GLITCH · Heilbronn“. Das Video (`public/intro/glitch-intro.*`) muss noch gerendert werden (siehe Abschnitt 5); bis dahin läuft beim ersten Start die Lesefassung mit sechs Bildern.
2. **Figur erstellen** (`#/figur`): Hautton, Augen, 10 Frisuren mit Haarfarbe, Oberteil, Hose, Schuhe, Kopf, Brille, Hals, Rücken und Hand, jeweils mit Farben. Die Vorschau dreht sich und läuft. Ein Würfel stellt eine Zufallsfigur zusammen, dazu kommt ein Name. 18 Teile sind gesperrt, das sind Belohnungen der Stationen, mit der Nummer der Station, an der es sie gibt.
3. **Heilbronn** (`#/`, Startseite): Beim ersten Start steigt die Figur am Bahnsteig aus einem Regionalzug (frei erfundene Farben, kein echtes Unternehmen), der Zug pfeift und fährt ab. Zwei Erzählzeilen erscheinen unten, sie blockieren nicht: Man kann sofort laufen. Der goldene Pfad führt zum Bahnhofsvorplatz (rund 120 m); wer nicht weiß, wohin, drückt E bei „🚶 Zum Bahnhofsvorplatz laufen“. Erst dort erzählen Robby und Sam den Prolog, danach kommt der Brief vom Rathaus. Die Daten stehen in `heilbronn.json` unter `ankunft` (Startpunkt, Gleis des Zugs, Zeilen). Wer bei einem Dialog die Pfeiltasten drückt, sieht den Weiter-Knopf hüpfen und einen Hinweis „Leertaste, Enter oder E“.
   - **Größen**: Eine Figur ist rund 6,8 m hoch (comichaft, damit man sie gut sieht), ein Auto 8,2 m lang, die Stadtbahn 4 m breit. Vorher waren Figuren über 10 m hoch und größer als Autos. Die Kamera zoomt zum Ausgleich näher heran (5,4, am Handy 4,6).
   - **Störung an Stationen, die offline sind**: violetter Schein am Boden, Warnschild „⚠ OFFLINE“ mit Bildrauschen über dem Dach, Stromblitze am Dach, und nur alle paar Sekunden ein kurzer Glitch-Stoß mit verrutschten Farbstreifen. Vorher flackerten die Streifen ständig und sahen wie ein Grafikfehler aus. Haltestellenschilder direkt vor einem Wahrzeichen zeigen ihren Namen nur aus der Nähe.
   - **Laufen**: WASD/Pfeile, Tippen/Klicken zum Hinlaufen. Gehen 9 m/s; wer die Taste hält, rennt nach etwa 1 s (17 m/s), Umschalt = sofort rennen, lange Tipp-Wege laufen im Renntempo. Am Handy gibt es Tipp-zum-Laufen und zwei Finger zum Zoomen.
   - **E-Roller**: Taste R oder der Roller-Knopf rechts im HUD, 28 m/s, mit Fahrtwind-Strichen. Die Einstellung bleibt im Spielstand (`stadt.roller`).
   - Die Karte zeigt **echte Straßen, Gebäude, den Neckar, Brücken, Bahngleise, Stadtbahn, Parks und Bäume** aus OpenStreetMap.
   - Passanten laufen, die Stadtbahn fährt. Gebäude haben Wände, Schatten und Fenster; Wohnhäuser und Kirchen tragen Satteldächer mit First und Ziegelreihen, große Bauten Flachdächer mit Attika und Lüftungskästen, die Dachfarben wechseln. Auf dem Neckar laufen Wellen, in Parks wachsen Grasbüschel und Blumen. Die 18 Sehenswürdigkeiten sind als eigene Illustrationen gezeichnet.
   - **Echte Orte**: 1023 Geschäfte, Lokale und Einrichtungen aus OpenStreetMap tragen ihr Symbol als Schild auf dem Dach, z. B. Restaurant 🍽️, Imbiss 🍔, Café ☕, Bäckerei 🥨, Supermarkt 🛒, Mode 👕, Friseur 💇, Apotheke 💊, Bank 🏦, Schule 🏫, Kirche ⛪, Theater 🎭, Hotel 🏨, Parkhaus 🅿️. Die Farbe zeigt die Gruppe: Essen orange, Einkaufen blau, Dienste grün, Bildung gelb, Kultur lila. Weit weg sieht man nur Wichtiges, nah alles, Namen erst bei starkem Zoom (z. B. „DB Reisezentrum“). Antippen zeigt Name und Art, die Figur läuft hin.
   - **Straßennamen**: 300 Beschriftungen für 235 Straßen.
   - **Stadtleben**: Autos fahren auf den echten Fahrstraßen (rechts, mit Brems- und Scheinwerfern), halten vor der Figur und hupen, wenn sie im Weg steht. Entenfamilien (Mutter mit 2–4 Küken) paddeln auf dem Neckar und weichen aus, Tauben picken auf Fußwegen und fliegen auf, wenn man (oder ein Auto) zu nahe kommt. Wolkenschatten ziehen langsam über die Stadt. Laternenmasten stehen an den Straßen.
   - **Tageszeit nach echter Uhr**: abends (ab 17:30) wird das Licht golden, ab 19 Uhr dunkel; nachts leuchten Laternen, Scheinwerfer, Datenpakete und die Stationen (befreit gold, offline flackernd magenta), um die Figur liegt ein Lichtkreis. Ab 6 Uhr wird es wieder hell. Testen: `localStorage` „webwerkstatt2.uhrzeit“ auf eine Stunde setzen (z. B. `22`).
   - **Datenpakete**: Glitch hat 222 leuchtende Würfel über die Stadt verstreut (etwa einer je 170 × 170 m, immer auf einem Weg). Drüberlaufen sammelt sie ein: 2 XP, Funken und ein Zähler; in der Minikarte sind sie als cyanfarbene Punkte zu sehen. Meilensteine für 25 und 100 Pakete.
   - **Wasser und Boote**: Auf dem Neckar kann man nicht laufen. Wer ins Wasser läuft (ohne Brücke), geht mit Platschen und Blasen unter und taucht nach gut einer Sekunde an einem Ufer 25–80 m weiter wieder auf; Robby hat einen Spruch parat, die Figur schüttelt sich und tropft 30 Sekunden lang (Leute reagieren darauf). Am Ufer gibt es den Knopf „⛵ Boot nehmen“ (Taste B): Im Boot fährt man nur auf dem Wasser, mit Schaum und Wellenringen; am Ufer „⚓ Aussteigen“, oder einfach weiter Richtung Land steuern. Drei Ausflugsschiffe (Neckarperle, Käthchen, Kiliansstern) fahren mit Kielwasser, Rauch und Horn über den Fluss und leuchten nachts. Meilenstein „Wasserratte“ nach dreimal Baden.
   - **Leute mit Charakter**: Jede Person hat Namen und Charakter – freundlich, Spaßvogel, Grummel, Schwabe, gestresst, Nerd, Tourist, Oma/Opa, Kid. Wer nah dran ist, bekommt den Knopf „💬 Mit … reden“ (E, Antippen oder Klick): kleine Gespräche aus 2–3 Sätzen, Satz für Satz, am Ende ein Tschüss im passenden Ton. Wer mit Sprint anrempelt, wird angemeckert (💢) oder bekommt ein „Hoppla!“; die Person weicht aus. Am Rathaus und an der Kilianskirche spielen zwei Straßenmusiker (Gitarre, Geige) mit schwebenden Noten und einem Hut voll Kleingeld. Alle Texte erfunden (`src/stadt/leute.js`).
   - **Mehr Bewegung**: Staubwölkchen beim Rennen, Figuren hüpfen beim Sprechen und zeigen ein Gefühl über dem Kopf, nach ein paar Sekunden Stehen schaut sich die Figur um; Brunnen sprudeln, befreite Stationen sprühen Goldfunken.
   - **Wetter und Jahreszeit**: Das Wetter wechselt etwa alle 20 Minuten und richtet sich nach dem Monat – im Winter schneit es oft (Flocken, kühler Schleier, Fußspuren im Schnee, Atemwölkchen), im Frühling und Herbst regnet es manchmal (Regenstriche, Spritzer, graue Stimmung, die Leute spannen bunte Schirme auf), im Sommer selten. Die Leute reden übers Wetter. Im Advent (25.11.–23.12.) steht auf dem Marktplatz vor dem Rathaus ein Weihnachtsmarkt mit Buden, Lichterketten und einem großen Baum, der nachts leuchtet. Testen: `localStorage` „webwerkstatt2.wetter“ = klar/regen/schnee, „webwerkstatt2.monat“ = 1–12.
   - **Schneeballschlacht**: Bei Schnee erscheint der Knopf ❄️ (Taste Q). Der Ball fliegt zur nächsten Person oder zum nächsten Hund in Wurfweite (sonst geradeaus). Jeder Charakter reagiert anders – das Kid und der Spaßvogel werfen fast immer zurück, der Grantler und die Gestressten schimpfen, Hunde freuen sich. Ein Gegenwurf trifft dich (Schütteln, „❄️ Treffer!“). Meilenstein „Schneeballschlacht“ nach zehn Treffern.
   - **Stadtbahn**: Fünf Bahnen fahren auf den echten Stadtbahngleisen (weißer Wagenkasten mit Seitenwand, gelbem Dachband, Fenstern, Gelenken und Stromabnehmer; nachts leuchten Fenster und Scheinwerfer). Sie halten an den zehn echten Haltestellen aus OpenStreetMap (Hauptbahnhof/Willy-Brandt-Platz, Neckarturm, Rathaus, Harmonie/Kunsthalle, Harmonie/Hafenmarktpassage, Harmonie, Friedensplatz, Theater, Technisches Schulzentrum, Industrieplatz) mit grün-gelbem H-Schild und Namen, bremsen davor und fahren sanft an. An Weichen fahren sie geradeaus weiter statt zu wenden. Wer neben einer haltenden Bahn steht, kann mit E **einsteigen** und mitfahren (die Kamera fährt mit, ein goldener Pfeil zeigt deinen Platz); an der nächsten Haltestelle gongt es, und E heißt **aussteigen** – sitzen bleiben fährt weiter. Steht jemand auf dem Gleis, wartet die Bahn und klingelt. Erste Fahrt +5 XP, Meilenstein „Stammgast der Stadtbahn“ nach fünf Fahrten. Robby verrät die nächste Haltestelle. Die Weihnachtsmarktbuden halten Abstand zu den Schienen.
   - **Geld von der Stadt Heilbronn**: Auftraggeber ist die Stadt, vertreten durch den ausgedachten **Bürgermeister Bruno Brückner** (kein echter Amtsträger). Er bezahlt jede Aufgabe, das Guthaben steht oben in der Kopfleiste (goldene Münze, grüner Betrag, 🎫 wenn eine Fahrkarte da ist). Lektion beim ersten Mal 3 €, **fehlerfrei +2 €**, je Fehler −0,50 €, je Tipp −0,25 €, Lösung angesehen −2,50 €, mindestens 0,50 €; eine Lektion fehlerfrei wiederholen bringt 1 € (einmal am Tag). Störstelle 1 € (mit Fehlversuch 0,50 €), Hinterhalt 1 € + 0,50 € je Stern, Station befreit 10 € und **+5 € fehlerfrei**. Nach jeder Aufgabe erscheint sein **Lohnzettel** (Bild, Sprechblase, Posten, Auszahlung); bei Fehlern schaut er besorgt und sagt, was es gekostet hat. Münzen fliegen in die Kopfleiste und klimpern. Beim ersten Besuch der Stadt kommt ein Brief vom Rathaus mit der Preisliste und 3 € Startgeld. Unter „Ich“ steht das Konto mit den letzten Buchungen.
   - **Fahrkarten und Kontrolle**: An jeder der zehn Haltestellen steht ein gelber **Fahrkartenautomat** (E). Einzelfahrt 2 €, Tageskarte 5 € (gilt bis Mitternacht); beim Kauf druckt der Automat die Karte sichtbar aus. Beim Einsteigen wird die Einzelfahrt entwertet. Unterwegs kommt manchmal ein **Kontrolleur** (mit Fahrkarte 45 %, ohne 65 %): mit gültiger Karte nur ein Nicken, ohne Karte „Ohne Fahrschein?!“, an der nächsten Haltestelle fliegt man raus (Salto, Staubwolke, Sternchen um den Kopf) und darf 20 Sekunden nicht in diese Bahn. Wer das Geld hat, zahlt 3 € Strafe; Schulden gibt es nicht. Die Schnellreise im Stadtplan kostet ebenfalls eine Fahrkarte (wer keine hat, kauft automatisch eine, wenn das Geld reicht). Im Lehrkraft-Modus fährt man umsonst. Busse gibt es im Spiel noch nicht, nur die Stadtbahn.
   - **Radfahrer**: Sechs Radler sitzen auf dem Sattel (Beine mit Knie zu den Pedalen, Arme am Lenker; vorher standen sie auf dem Rad), fahren am rechten Straßenrand, treten in die Pedale (von der Seite mit drehenden Speichen, von vorn schmal mit Lenker), bremsen vor Hindernissen und klingeln, wenn du im Weg stehst. Autos bremsen für sie.
   - **Jahreszeit-Teilchen**: Im Herbst (Sept.–Nov.) taumelt Laub durchs Bild, im April und Mai fliegen Blütenblätter, in klaren Nächten zieht etwa alle neun Sekunden eine Sternschnuppe vorbei.
   - **Hunde**: Etwa jede fünfte Person führt einen Hund an der Leine (Bello, Luna, Keks, Rocky, Frieda, Wuffel). Wer vorbeirennt, wird angebellt; nah dran gibt es „🐶 … streicheln“ (E) – mit Herzchen, Schwanzwedeln und einem Satz vom Frauchen oder Herrchen. Meilenstein „Hundefreund“ nach fünfmal Streicheln.
   - **Nebenaufträge**: Ab und zu bleibt jemand in der Nähe stehen und hat ein gelbes ❗ über dem Kopf – „❗ … braucht Hilfe“ (E). Je nach Charakter fehlt etwas anderes: Katze Mimi, Witzebuch, Schlüsselbund, Geldbeutel, Handy, USB-Stick, Kamera, Brille, Fußball. Die Person sagt Richtung und Entfernung („nicht weit von hier im Nordwesten“), ein goldener Pfeil und ein Punkt auf der Minikarte zeigen den Weg. Gefunden wird es über dem Kopf getragen (Mimi läuft hinterher), zurückgebracht gibt es 15 XP und einen Dank im Ton der Person. Meilensteine „Gute Seele“ (3) und „Held von Heilbronn“ (10).
   - **Orte-Album**: Wer an einem echten Ort vorbeiläuft (≤ 16 m), bekommt einen Stempel – das Schild trägt dann einen goldenen Haken. Im Stadtplan zeigt das Album, wie viele Orte je Gruppe besucht sind, und alle Symbole (bunt = schon gefunden). Alle 25 Orte gibt es 10 XP, Meilensteine für 50 und 250 Orte.
   - Offline-Stationen zeigen die Glitch-Störung (Scanlines, Farbstreifen, Pixelblöcke), über der aktuellen Station schwebt ihr Bug.
4. **Störstellen**: Auf dem Weg flackern bis zu drei Störstellen von Glitch (früher „Netzknoten“). Wer darüberläuft, löst eine kurze Wiederholungsaufgabe (Quiz, Lücke oder Fehlersuche aus dem Pool, fällige Leitner-Fragen zuerst). Das gibt XP, der Bug spottet und die Verbündeten loben.
5. **Station erreichen** (Taste E oder Antippen):
   - Zuerst kommt die Ankunftsszene: Die Station ist offline, der Bug des Kapitels hält sie besetzt.
   - Dann öffnet sich das Stationsfenster. Es zeigt ein Foto mit Bildnachweis, sobald eins da ist, sonst das generierte Ortsbild. Dazu kommen ein echter Fakt über den Ort, der Weg (Lektionen, Hinterhalte, Duell) und die Belohnung.
   - Von dort geht es in die Lektionen.
6. **Station befreien** (wieder online bringen): Wer das Duell gewinnt (≥ 80 %), sieht beim Zurückkommen in die Stadt die Befreiungsszene. Die Station leuchtet, das Outfit-Teil wird freigeschaltet (z. B. Schaffnermütze am Hauptbahnhof) und das Ziel springt auf die nächste Station.
7. **Entdeckungen**: In der Stadt warten 59 weitere echte Orte aus OpenStreetMap, z. B. Brunnen, Kunstwerke, Bühnen, Museen, die Robert-Mayer-Sternwarte und die Weiße Flotte.
   - Unentdeckte Orte zeigen ein blaues Fragezeichen.
   - Wer auf etwa 11 m herankommt, entdeckt den Ort. Das gibt 5 XP und einen kurzen Text, danach stehen Symbol und Name auf der Karte.
   - Meilensteine gibt es für 10 und 30 Entdeckungen und für 5 km Fußweg.
   - Gedenkorte und Stolpersteine sind bewusst keine Sammelobjekte.
   - Die Liste mit eigenen Texten steht in `src/stadt/entdeckungen.js`.
   - Passanten sprechen dich an, wenn du sie antippst oder an ihnen vorbeigehst. Sie haben Alltagssätze, Tipps zu Heilbronn und kleine Web-Witze; ab drei befreiten Stationen merken sie, dass die Lichter wieder angehen. Die Stadtbahn klingelt, wenn sie an dir vorbeifährt.
   - Robby gibt Tipps, wenn du 20 Sekunden stehst oder etwa alle 90 Sekunden: Entfernung zur Station, offene Störstellen, die Richtung zur nächsten Entdeckung, Datenpakete, das Orte-Album, Belohnungen in der Garderobe.
8. **Stadtplan** (🗺, Taste M): Übersicht mit allen Stationen und dem Weg, Zähler für Entdeckungen, Datenpakete und Orte, darunter das Orte-Album. Schnellreise geht zu allen befreiten Stationen und zur aktuellen Station.
9. **Finale** an der JJWS (Station 18): die Funkenkrone, Glitch geht offline.

## 2. Die 18 Stationen

| Nr | Station | Kapitel-Region | Belohnung |
|---|---|---|---|
| 1 | Hauptbahnhof | Ankunft | Schaffnermütze |
| 2 | Neckarbogen | Ankunft | Blumenkranz |
| 3 | Bildungscampus | Ankunft | Campus-Hoodie |
| 4 | Hagenbucher | Neckar & Markt | Latzhose |
| 5 | Friedrich-Ebert-Brücke | Neckar & Markt | Brückenschal |
| 6 | experimenta | Neckar & Markt | Laborbrille |
| 7 | Bollwerksturm | Neckar & Markt | Turmhelm |
| 8 | Käthchenhaus | Altstadt | Erkerweste |
| 9 | Rathaus mit Kunstuhr | Altstadt | Zylinder |
| 10 | Kilianskirche | Altstadt | Männle-Fahne |
| 11 | Deutschhof | Altstadt | Ordensumhang |
| 12 | Götzenturm | Altstadt | Eiserne Hand |
| 13 | Hafenmarktturm | An der Allee | Kutte |
| 14 | Kunsthalle Vogelmann | An der Allee | Barett |
| 15 | Harmonie | An der Allee | Fliege |
| 16 | Haltestelle Theater (Stadtbahn) | An der Allee | Kopfhörer |
| 17 | Theater Heilbronn | An der Allee | Glitzerjacke |
| 18 | Johann-Jakob-Widmann-Schule | Die Schule | Funkenkrone |

Texte (Ankunft, Befreiung, Fakt, Position) stehen in `public/content/story/heilbronn.json`. Der Validator prüft unter anderem:

- Reihenfolge der Stationen
- Positionen innerhalb der Karte
- Sprecher
- Belohnungen im Katalog
- Regionen

## 3. Warum OpenStreetMap statt Google Maps

Google Maps und Street View dürfen laut Nutzungsbedingungen nicht als Grafik in eine eigene App übernommen werden. Kartenkacheln oder Screenshots ins Spiel zu kopieren, wäre ein Lizenzverstoß. Deshalb baut das Spiel die Stadt selbst aus **OpenStreetMap-Daten** (ODbL 1.0). Das sind dieselben Straßen und Gebäudeumrisse, aber frei nutzbar mit Namensnennung („© OpenStreetMap-Mitwirkende“, steht unten rechts in der Stadt).

Fotos der Sehenswürdigkeiten kommen von **Wikimedia Commons**, nur mit freier Lizenz (CC BY, CC BY-SA, CC0 oder gemeinfrei), jeweils mit Autor und Lizenz im Stationsfenster.

## 4. Technik

| Teil | Datei | Inhalt |
|---|---|---|
| Kartendaten | `scripts/heilbronn/osm-laden.sh` | lädt 16 OSM-Kacheln (lon 9,1985–9,2335, lat 49,1355–49,1585) über die offizielle OSM-API |
| | `scripts/heilbronn/karte-bauen.py` | projiziert auf Meter (0,5-m-Raster), vereinfacht (Douglas-Peucker, Kreuzungen bleiben), klassifiziert Gebäude/Straßen/Flächen/Wasser/Gleise/Bäume. Ergebnis: `public/heilbronn/karte.json` (≈ 670 KB, 240 KB gzip, 2,5 × 2,6 km) |
| Welt | `src/stadt/welt.js` | Laden, Raster für Kollision (Gebäude, Wasser außer auf Brücken), Wegenetz aus den Straßen, A*-Wegsuche |
| Zeichnen | `src/stadt/render.js` | Boden in 512-px-Kacheln mit LRU-Cache und fünf Zoomstufen: Straßen mit Rand, Gebäude mit Wänden, Fenstern und Schatten, Sattel- und Flachdächer, Wasser mit Wellen, Gleise, Bäume mit Kontur, Parks mit Gras und Blumen; Glitch-Störung über offline-Stationen |
| Echte Orte | `scripts/heilbronn/poi-bauen.py` | liest dieselben OSM-Kacheln wie `karte-bauen.py`, wählt Geschäfte, Lokale und Einrichtungen (Art → Symbol, Gruppe, Bezeichnung) und Straßennamen aus. `npm run poi` |
| | `public/heilbronn/poi.json` | GENERIERT (≈ 48 KB): 1023 Orte mit Symbol und Gruppe, 300 Straßenbeschriftungen (235 Straßen), Quelle ODbL |
| | `src/stadt/orte.js` | Anzeige der Schilder auf den Dächern und der Straßennamen je nach Zoom, Antippen → Name, Art, Hinlaufen |
| Stadtleben | `src/stadt/leben.js` | Autos und Radfahrer (Straßengraph aus den Fahrstraßen), Entenfamilien, Taubenschwärme, Wolkenschatten – nur in der Nähe der Figur |
| Wasser | `src/stadt/wasser.js` | `wasserBei`, `landBei`, `anderesUfer` (Auftauchpunkt), Ausflugsschiffe und das Ruderboot der Figur |
| Leute | `src/stadt/leute.js` | Namen, neun Charaktere mit Gruß, Gesprächen, Antwort aufs Anrempeln und Spruch für Nasse; Straßenmusik; Fundsachen für Nebenaufträge; Sprüche zu Wetter und Advent |
| Stadtbahn | `src/stadt/bahn.js` | Echte Haltestellen (OSM), Haltestellenschild, Zeichnen der Bahn (2,5D, Tag und Nacht) |
| Geld | `src/gamification/geld.js` | Bürgermeister (Name, Bilder), Lohn je Lektion (`lohnLektion`), Lohnzettel als HTML, fliegende Münzen in die Kopfleiste |
| | `src/store.js` | `geld` im Spielstand (Cent, Konto, Fahrkarten, Kontrollen) und `verdiene`, `bezahle`, `kaufeFahrkarte`, `entwerte`, `erwischt`, `PREISE` |
| | `src/styles/geld.css` | Geld-Pille, Lohnzettel, Automat, Kontrolle, Brief, Konto; dazu die schmale Kopfleiste (Beschriftungen fallen stufenweise weg) |
| | `public/figuren/stadt/*.webp` | Bürgermeister (Freude, Sorge), Kontrolleur, Fahrkartenautomat – mit ChatGPT (gpt-image) erzeugt, freigestellt; die Rohbilder liegen nur lokal in `design/stadt-roh/` |
| Wetter | `src/stadt/wetter.js` | Wetter nach Monat und 20-Minuten-Takt, Schnee/Regen als Bildschicht, Weihnachtsmarkt (Buden, Baum) |
| Tiere | `src/stadt/tiere.js` | Hunde und Katze im Comic-Stil (Seitenansicht, Laufanimation, Schwanzwedeln) |
| Tageszeit | `src/stadt/licht.js` | Uhrzeit → Abendgold und Dunkelheit, Laternen entlang der Straßen, Lichtkegel als vorgezeichnete Bilder |
| Wahrzeichen | `src/stadt/wahrzeichen.js` | 18 gezeichnete Sehenswürdigkeiten, grau und gestört, solange offline, farbig nach der Befreiung |
| Figuren | `src/stadt/avatar.js` | Katalog der Outfit-Teile, Paletten, Zeichnen in vier Richtungen mit Laufanimation, Passanten, NPCs |
| Entdeckungen | `src/stadt/entdeckungen.js` | Auswahl der benannten OSM-Orte, Symbole, Texte |
| Ansicht Stadt | `src/views/stadt-view.js` | Spielschleife, Steuerung (Tempo, E-Roller), HUD, Minikarte, Dialoge, Stationsfenster, Störstellen, Stadtplan mit Schnellreise |
| Ansicht Figur | `src/views/figur-view.js` | Garderobe |
| Spielstand | `src/store.js` | `avatar`, `stadt` (Position, gesehene Szenen, befreite Stationen, Belohnungen, Schritte, `knoten` = Störstellen, `roller`, `pakete` = gesammelte Datenpakete, `orte` = Stempel im Orte-Album) |

Die Karte neu bauen (z. B. wenn sich OSM ändert):

```
npm run karte:osm     # = sh scripts/heilbronn/osm-laden.sh /tmp/heilbronn-osm (braucht api.openstreetmap.org)
npm run karte         # = python3 scripts/heilbronn/karte-bauen.py /tmp/heilbronn-osm/tiles
npm run poi           # = python3 scripts/heilbronn/poi-bauen.py /tmp/heilbronn-osm/tiles
```

Die Overpass-API war beim Laden überlastet, deshalb holt `osm-laden.sh` die Daten über die offizielle OSM-API in 16 Kacheln.

Die frühere Karte von Hyperia bleibt als Stationsübersicht erhalten (`#/uebersicht`).

## 5. Offene Punkte

- **Busse:** Philipp wünscht sich Fahrkarten für Bus und Bahn. Im Spiel fährt bisher nur die Stadtbahn; Busse (echte Linien aus OpenStreetMap, gleiche Fahrkarte) wären der nächste Schritt.

- **Vorspann neu rendern:** Das alte Video `schattennetz-intro.*` zeigte die Spinne und ist gelöscht. Die App sucht `public/intro/glitch-intro.{mp4,webm,vtt}` und `glitch-intro-poster.jpg`, bis dahin läuft die Lesefassung. Sobald das Storyboard `scripts/intro-video/storyboard.html` auf Glitch umgebaut ist: `npm run intro:video`. Dafür fehlt auf Philipps Rechner noch **ffmpeg** (z. B. `winget install Gyan.FFmpeg`, danach neues Terminal).
- **Bilder neu erzeugen:** Die Bildaufträge in `scripts/grafiken/auftraege.mjs` beschreiben jetzt Glitch und die Bugs (es gibt noch keine erzeugten Figuren- oder Ortsbilder). Mit `OPENAI_API_KEY` einmal `npm run grafiken`, danach `npm run intro:video`.
- **Fotos:** `npm run fotos` lädt je Station ein frei lizenziertes Foto von Wikimedia Commons nach `public/heilbronn/fotos/<id>.jpg` und schreibt `public/heilbronn/fotos.json` (Autor, Lizenz, Link zur Quelle). Die Liste steht in `scripts/heilbronn/fotos-laden.mjs`. Die festen Dateien sind nach Titel, Lizenz und Autor ausgewählt. Als Vorschau angesehen habe ich bisher nur Hauptbahnhof, Neckarbogen und Bildungscampus, die übrigen bitte nach dem Laden kurz ansehen. Für Kilianskirche, Deutschhof, Hafenmarktturm, Theater und JJWS nimmt das Skript den ersten freien Suchtreffer, den bitte einmal ansehen. In der Cloud-Sitzung hat Wikimedia fast alle Abfragen gebremst (HTTP 429). Auf einem normalen Rechner läuft das Skript in wenigen Minuten. Solange ein Foto fehlt, zeigt das Stationsfenster das generierte Ortsbild oder das Sigil.
- **Fakten gegenlesen:** Die Fakten zu den Stationen (Baujahre, Geschichten wie das Käthchen, Götz von Berlichingen, die Kunstuhr) bitte einmal prüfen. Das gilt besonders für die Angaben zur JJWS.
- **Schulposition:** Die JJWS steht an der Position aus OpenStreetMap. Falls Eingang oder Gebäude anders liegen, wird `pos` in `heilbronn.json` angepasst.
