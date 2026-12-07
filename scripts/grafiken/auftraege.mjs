// Bildaufträge für scripts/grafiken-erzeugen.mjs: Figuren, Heilbronner Stationen und
// Vorspann-Szenen von SCHATTENNETZ · Heilbronn. Ein gemeinsamer Stil-Prompt hält alles zusammen; jeder Auftrag ergänzt
// nur das Motiv. Zielpfade liegen unter public/ (figuren/<id>/<pose>.webp,
// orte/<kapitel>/<zustand>.webp, intro/szenen/<n>.webp).

export const STIL = {
  figur:
    'Flat vector illustration for a teen learning game, dark-fantasy mood, clean geometric shapes, bold silhouette, minimal shading, limited palette of deep violet, magenta (#e23cff), gold (#ffc53d) and ink white. Single character centered, full body, facing slightly left, consistent character design across poses. No text, no letters, no watermark, no frame. Transparent background.',
  ort:
    'Flat vector landscape illustration for a teen learning game, dark-fantasy mood, clean geometric shapes, minimal shading, wide composition, limited palette of deep violet (#0f0c1f), magenta (#e23cff), gold (#ffc53d), blue (#3fb0ff) and ink white. No text, no letters, no characters, no watermark, no frame.',
  szene:
    'Cinematic flat vector illustration, dark-fantasy mood, clean geometric shapes, dramatic lighting, limited palette of deep violet (#0f0c1f), magenta (#e23cff), gold (#ffc53d) and ink white, 16:9 composition. No text, no letters, no watermark, no frame.',
};

const GESPINSTE = {
  knoten: 'a mischievous creature made of a single tangled, glowing magenta thread knotted into a round body, two white dot eyes, loose thread ends sticking out',
  krakel: 'a wild creature whose body is a scribble of jagged zigzag magenta lines, like angry handwriting, two white dot eyes, chaotic',
  luecke: 'a round, soft magenta creature with a gaping black hole as a mouth with jagged teeth, two white eyes above the hole, hollow and sly',
  zerr: 'a creature shaped like a stretched, skewed lattice grid of magenta bars, warped and uneven, two white dot eyes in the middle',
  schwindel: 'a two-faced mask creature, left half bright magenta and smiling, right half dark purple and frowning, hollow eyes, deceitful',
  blass: 'a pale grey ghost-like figure, faded and washed out, closed sleepy eyes, slightly transparent edges, drowsy',
  streu: 'a swarm creature made of scattered magenta dots and blobs of different sizes drifting together, several pairs of tiny white eyes',
  quetsch: 'a squashed, flattened block creature pressed wide and low, angry squinting white eyes, straining',
  starr: 'a frozen crystal golem made of light-blue ice blocks with cracks, stiff and heavy, small dark eyes, frost',
};
const GESPINST_POSEN = {
  neutral: 'neutral pose, lurking, slightly menacing',
  action: 'attacking pose, lunging forward, gleeful mischief',
  defeated: 'defeated pose, shrinking back, unraveling, dizzy',
};

export const AUFTRAEGE = [];

// Seidra, die Spinnenkönigin
const seidra = 'Seidra, an elegant and menacing spider queen: a tall female figure with a dark violet gown that becomes eight slender spider legs, a small golden crown, four glowing red eyes, long silk threads of magenta light trailing from her hands';
for (const [pose, text] of Object.entries({ neutral: 'regal pose, weaving threads, calm and cold', action: 'attacking pose, legs raised, pulling a web of threads tight', defeated: 'retreating into darkness, threads snapping, crown slipping', portrait: 'close-up portrait, shoulders up, cold stare' })) {
  AUFTRAEGE.push({ ziel: `figuren/seidra/${pose}.webp`, art: 'figur', prompt: `${seidra}, ${text}` });
}

// Neun Gespinste, drei Posen
for (const [id, beschreibung] of Object.entries(GESPINSTE)) {
  for (const [pose, text] of Object.entries(GESPINST_POSEN)) {
    AUFTRAEGE.push({ ziel: `figuren/${id}/${pose}.webp`, art: 'figur', prompt: `${beschreibung}, ${text}` });
  }
}

// Verbündete: Sam, Ayla, Jonas (Robby hat schon Bilder)
const VERBUENDETE = {
  sam: 'Sam, master of the weaving workshop: a confident woman around 45 with short grey-streaked hair, a long gold-trimmed work coat, a tool belt with spools and a weaving shuttle, warm and strict',
  ayla: 'Ayla, the light weaver: a young woman around 20 with glowing light-blue strands in her dark hair, a lantern of blue light in one hand, threads of light around her fingers, focused and kind',
  jonas: 'Jonas, the bridge builder: a sturdy young man around 20 with curly hair, a violet scarf, rope coiled over his shoulder and a wooden plank under his arm, cheerful and reliable',
};
const VERB_POSEN = { neutral: 'neutral friendly pose', happy: 'cheering, thumbs up, proud', thoughtful: 'thinking, hand at chin, explaining' };
for (const [id, beschreibung] of Object.entries(VERBUENDETE)) {
  for (const [pose, text] of Object.entries(VERB_POSEN)) {
    AUFTRAEGE.push({ ziel: `figuren/${id}/${pose}.webp`, art: 'figur', prompt: `${beschreibung}, ${text}` });
  }
}

// Achtzehn Stationen in Heilbronn in zwei Zuständen: unter dem Netz (netz) und befreit (frei).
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
  AUFTRAEGE.push({ ziel: `orte/${id}/netz.webp`, art: 'ort', prompt: `${motiv}. The whole scene is covered by a glowing magenta spider web of digital threads, screens flicker, colors muted and dim, at dusk.` });
  AUFTRAEGE.push({ ziel: `orte/${id}/frei.webp`, art: 'ort', prompt: `${motiv}. The scene is freed and lit by warm golden morning light, colors vivid, people walking, hopeful.` });
}

// Vorspann-Szenen (Hintergründe für das Storyboard, Reihenfolge wie welt.json → vorspann)
const SZENEN = [
  'Heilbronn main railway station at sunrise, seen from the forecourt, a tram passing, silhouettes of the Kilianskirche tower in the distance',
  'A railway departure board in a station hall glitching, magenta spider-web threads crawling over the screen, the words replaced by error bars',
  'Aerial view of Heilbronn city center with the river Neckar, bridges and the old town, a golden path connecting landmarks from the station to a school',
  'A spider queen made of magenta light rising above a night-time city map of Heilbronn, a web of shadow threads spreading over the streets, lights going out',
  'Four friends of a maker workshop standing in front of a modern vocational school building at dusk, warm light from the windows',
  'Night map of Heilbronn covered by a dark web, a single golden point of light glowing at the main station',
];
SZENEN.forEach((motiv, i) => AUFTRAEGE.push({ ziel: `intro/szenen/${i + 1}.webp`, art: 'szene', prompt: motiv }));
