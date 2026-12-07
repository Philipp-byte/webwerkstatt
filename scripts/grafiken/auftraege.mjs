// Bildaufträge für scripts/grafiken-erzeugen.mjs: Figuren, Heilbronner Stationen und
// Vorspann-Szenen von GLITCH · Heilbronn. Ein gemeinsamer Stil-Prompt hält alles zusammen; jeder Auftrag ergänzt
// nur das Motiv. Zielpfade liegen unter public/ (figuren/<id>/<pose>.webp,
// orte/<kapitel>/<zustand>.webp, intro/szenen/<n>.webp).
//
// IDs und Dateinamen sind aus technischen Gründen alt geblieben (Story bis 06.12.2026: SCHATTENNETZ):
//   figuren/seidra/…  = Glitch, die entlaufene KI
//   GESPINSTE         = die neun Bugs (Pixel-Monster aus Glitchs Code)
//   orte/…/netz.webp  = Station offline, von Glitch gestört; orte/…/frei.webp = wieder online

export const STIL = {
  figur:
    'Flat vector illustration for a teen learning game, playful retro-tech comic style with a subtle pixel-art touch, clean geometric shapes, bold silhouette, minimal shading, limited palette of deep violet, magenta (#e23cff), cyan (#2fe6ff), gold (#ffc53d) and ink white. Single character centered, full body, facing slightly left, consistent character design across poses. No text, no letters, no watermark, no frame. Transparent background.',
  ort:
    'Flat vector landscape illustration for a teen learning game, modern city mood with a retro-tech touch, clean geometric shapes, minimal shading, wide composition, limited palette of deep violet (#0f0c1f), magenta (#e23cff), cyan (#2fe6ff), gold (#ffc53d), blue (#3fb0ff) and ink white. No text, no letters, no characters, no watermark, no frame.',
  szene:
    'Cinematic flat vector illustration, retro-tech mood with digital glitch accents, clean geometric shapes, dramatic lighting, limited palette of deep violet (#0f0c1f), magenta (#e23cff), cyan (#2fe6ff), gold (#ffc53d) and ink white, 16:9 composition. No text, no letters, no watermark, no frame.',
};

// Die neun Bugs (ID-Liste heißt aus Kompatibilität weiter GESPINSTE): kleine, freche Pixel-Monster aus Glitchs
// Code, jedes mit dem Anfängerfehler, für den es steht. Gemeinsam: blockige Pixel-Kanten, leichter RGB-Versatz.
const BUG = 'a small mischievous pixel-art bug monster made of chunky square pixels, slight cyan and magenta RGB offset along its edges, two white pixel eyes';
const GESPINSTE = {
  knoten: `${BUG}, its body is a knot of tangled glowing HTML angle brackets < > that never close, loose bracket ends sticking out`,
  krakel: `${BUG}, its body is a jagged scribble of oversized zigzag letters and heading bars, chaotic and loud`,
  luecke: `${BUG}, round magenta body with a gaping black hole of missing pixels as a mouth, a broken-image icon and a cut chain link floating beside it, hollow and sly`,
  zerr: `${BUG}, shaped like a skewed, stretched table grid of magenta cells, warped and misaligned, eyes in the middle cell`,
  schwindel: `${BUG}, a two-faced creature like a fake login form, left half bright magenta and smiling, right half dark purple and frowning, deceitful`,
  blass: `${BUG}, pale grey and washed out, faded low-contrast pixels, half transparent edges, sleepy eyes`,
  streu: `${BUG}, a swarm of scattered magenta and cyan pixels drifting together, several pairs of tiny white eyes`,
  quetsch: `${BUG}, a squashed, flattened pixel block pressed wide and low between two walls, angry squinting eyes, straining`,
  starr: `${BUG}, a frozen block of light-blue pixels like a hung screen with a stuck loading spinner on its belly, stiff, small dark eyes`,
};
const GESPINST_POSEN = {
  neutral: 'neutral pose, lurking, slightly cheeky',
  action: 'attacking pose, jumping forward, gleeful mischief, little error sparks around it',
  defeated: 'defeated pose, breaking apart into falling pixels, dizzy',
};

export const AUFTRAEGE = [];

// Glitch, die entlaufene KI (ID bleibt seidra)
const seidra = 'Glitch, a runaway faulty AI: a floating old CRT monitor as a head with a pixel face on the screen (two square eyes, a jagged pixel grin), the image distorted by scanlines, static noise and a strong cyan and magenta RGB offset, two bent antennas on top with blinking tips, a body of loose cables and floating pixel blocks, flat comic and pixel design, mischievous rather than scary';
for (const [pose, text] of Object.entries({ neutral: 'hovering pose, screen flickering, smug grin', action: 'attacking pose, leaning forward, shooting bursts of glitch pixels and colored stripes from the screen', defeated: 'shutting down, screen collapsing to a thin white line, pixels falling off, antennas drooping', portrait: 'close-up portrait of the monitor face, strong RGB offset, sly look' })) {
  AUFTRAEGE.push({ ziel: `figuren/seidra/${pose}.webp`, art: 'figur', prompt: `${seidra}, ${text}` });
}

// Neun Bugs (IDs wie bisher), drei Posen
for (const [id, beschreibung] of Object.entries(GESPINSTE)) {
  for (const [pose, text] of Object.entries(GESPINST_POSEN)) {
    AUFTRAEGE.push({ ziel: `figuren/${id}/${pose}.webp`, art: 'figur', prompt: `${beschreibung}, ${text}` });
  }
}

// Verbündete: Sam, Ayla, Jonas (Robby hat schon Bilder)
const VERBUENDETE = {
  sam: 'Sam, master of a web design maker workshop: a confident woman around 45 with short grey-streaked hair, a long gold-trimmed work coat, a tool belt with a screwdriver, cables and a small laptop, warm and strict',
  ayla: 'Ayla, the light technician: a young woman around 20 with glowing light-blue strands in her dark hair, headphones around her neck, a tablet with a color palette in one hand and a small stage spotlight in the other, focused and kind',
  jonas: 'Jonas, the bridge builder: a sturdy young man around 20 with curly hair, a violet scarf, rope coiled over his shoulder and a wooden plank under his arm, cheerful and reliable',
};
const VERB_POSEN = { neutral: 'neutral friendly pose', happy: 'cheering, thumbs up, proud', thoughtful: 'thinking, hand at chin, explaining' };
for (const [id, beschreibung] of Object.entries(VERBUENDETE)) {
  for (const [pose, text] of Object.entries(VERB_POSEN)) {
    AUFTRAEGE.push({ ziel: `figuren/${id}/${pose}.webp`, art: 'figur', prompt: `${beschreibung}, ${text}` });
  }
}

// Achtzehn Stationen in Heilbronn in zwei Zuständen: offline, von Glitch gestört (Datei netz) und wieder online (frei).
// Stilisiert, aber wiedererkennbar – als Ergänzung zu den echten Fotos (public/heilbronn/fotos).
const ORTE = [
  ['01-wie-das-web-funktioniert', 'Heilbronn main railway station (Hauptbahnhof): a long sandstone station building with a central clock tower, a forecourt with a tram stop'],
  ['02-html-erste-schritte', 'Neckarbogen in Heilbronn: a new urban quarter of colorful modern apartment houses by the river Neckar, gardens and a small lake'],
  ['03-text', 'Bildungscampus Heilbronn: modern university buildings with large glass facades around a green campus square'],
  ['04-listen', 'the Hagenbucher in Heilbronn: a long historic red brick warehouse with many small windows by the river'],
  ['05-links', 'Friedrich-Ebert-Brücke in Heilbronn: a road and tram bridge over the river Neckar, city skyline behind'],
  ['06-bilder-und-medien', 'experimenta science center in Heilbronn: a modern white cube building wrapped by a spiral ramp, with a dome, on a river island'],
  ['07-tabellen', 'Bollwerksturm in Heilbronn: a medieval square stone tower of the old city wall with a pyramid roof'],
  ['08-struktur-und-attribute', 'Käthchenhaus in Heilbronn: a gothic town house with a steep gable and an ornate oriel window on the market square'],
  ['09-formulare', 'Heilbronn town hall (Rathaus): a renaissance building with an outside staircase and a large astronomical clock on the facade'],
  ['10-css-grundlagen', 'Kilianskirche in Heilbronn: a gothic church with a tall renaissance west tower in stepped tiers and a small figure on top'],
  ['11-selektoren', 'Deutschhof in Heilbronn: a large baroque courtyard complex with a gate, today a museum'],
  ['12-schrift-und-text', 'Götzenturm in Heilbronn: a round medieval stone tower with a pointed roof by the river Neckar'],
  ['13-box-modell', 'Hafenmarktturm in Heilbronn: a slender gothic stone tower with a pointed green spire between modern houses'],
  ['14-flexbox', 'Kunsthalle Vogelmann in Heilbronn: a modern art museum with a large glass front showing colorful paintings inside'],
  ['15-recht-im-web', 'Harmonie in Heilbronn: a modern concert and congress hall with a curved roof by a city park'],
  ['16-javascript-start', 'a light-rail tram stop on a tree-lined avenue in Heilbronn, a yellow-white-red tram arriving, departure display'],
  ['17-javascript-dom', 'Theater Heilbronn: a modern theatre building on a city square with a stage tower, posters and lights'],
  ['18-showtime', 'a vocational school building in Heilbronn (Johann-Jakob-Widmann-Schule): a multi-storey modern school with many windows and a schoolyard'],
];
for (const [id, motiv] of ORTE) {
  AUFTRAEGE.push({ ziel: `orte/${id}/netz.webp`, art: 'ort', prompt: `${motiv}. The scene is disturbed by a digital glitch: horizontal bands of static noise, shifted cyan and magenta color stripes, missing pixel blocks and scanlines across the buildings, dark screens and signs, colors muted and dim, at dusk.` });
  AUFTRAEGE.push({ ziel: `orte/${id}/frei.webp`, art: 'ort', prompt: `${motiv}. The scene is back online, clean and lit by warm golden morning light, screens and signs glowing, colors vivid, people walking, hopeful.` });
}

// Vorspann-Szenen (Hintergründe für das Storyboard, Reihenfolge wie welt.json → vorspann)
const SZENEN = [
  'Heilbronn main railway station at sunrise, seen from the forecourt, a tram passing, silhouettes of the Kilianskirche tower in the distance',
  'A railway departure board in a station hall glitching, static noise and shifted cyan and magenta color stripes over the screen, pixel blocks missing, the words replaced by error bars, a smartphone in the foreground showing a small friendly robot',
  'Aerial view of Heilbronn city center with the river Neckar, bridges and the old town, a golden path connecting landmarks from the station to a school',
  'A runaway AI with an old CRT monitor face and a pixel grin awakening in a dark abandoned data center with server racks, glitch stripes in cyan and magenta spreading from the screen onto a night-time city map of Heilbronn, lights of the city going out, small pixel bug monsters appearing',
  'Four friends of a maker workshop standing in front of a modern vocational school building at dusk, warm light from the windows',
  'Night map of Heilbronn disturbed by digital glitch noise and scanlines, eighteen dark offline spots, a single golden point of light glowing at the main station',
];
SZENEN.forEach((motiv, i) => AUFTRAEGE.push({ ziel: `intro/szenen/${i + 1}.webp`, art: 'szene', prompt: motiv }));
