// Figuren für die Stadt: ein Zeichner für Spieler, Verbündete und Passanten (Canvas, Vektor,
// vier Blickrichtungen, Laufanimation) und der Katalog aller Teile. Belohnungen der Stationen
// (heilbronn.json → belohnung) schalten besondere Teile frei.
//
// Koordinaten: Füße bei (0, 0), Kopf oben bei etwa y = −64. drawAvatar skaliert mit `s`.

export const HAUT = ['#f8dcc8', '#efc3a4', '#e0a98a', '#c98e6b', '#a86f4c', '#7d4e34', '#5a3825'];
export const HAARFARBEN = ['#1f1a17', '#4a3122', '#7a4a2a', '#b5793a', '#e3b55c', '#f1e3b1', '#c0392b', '#8e44ad', '#2e86de', '#16a085', '#ff6fb5', '#e8e8e8'];
export const STOFFE = ['#ff6b35', '#ffc53d', '#2ee59d', '#3fb0ff', '#9b8cff', '#e23cff', '#ff4d6d', '#1f2a44', '#f4f1ea', '#2b2b2b', '#7a8b99', '#8d6e4f', '#2f6b4f', '#5b3a8a'];
export const AUGENFARBEN = ['#3b2a1e', '#2e86de', '#16a085', '#6b8e23', '#7f8c8d', '#8e44ad'];

// Teile je Bereich. `frei: true` = von Anfang an verfügbar, sonst per Belohnung.
export const KATALOG = {
  augen: [
    { id: 'rund', name: 'Rund', frei: true },
    { id: 'froh', name: 'Fröhlich', frei: true },
    { id: 'wach', name: 'Groß', frei: true },
    { id: 'schmal', name: 'Cool', frei: true },
  ],
  frisur: [
    { id: 'kurz', name: 'Kurz', frei: true },
    { id: 'seite', name: 'Seitenscheitel', frei: true },
    { id: 'lang', name: 'Lang', frei: true },
    { id: 'zopf', name: 'Zopf', frei: true },
    { id: 'dutt', name: 'Dutt', frei: true },
    { id: 'locken', name: 'Locken', frei: true },
    { id: 'afro', name: 'Afro', frei: true },
    { id: 'bob', name: 'Bob', frei: true },
    { id: 'irokese', name: 'Irokese', frei: true },
    { id: 'glatze', name: 'Ohne', frei: true },
  ],
  oberteil: [
    { id: 'tshirt', name: 'T-Shirt', frei: true },
    { id: 'hoodie', name: 'Hoodie', frei: true },
    { id: 'jacke', name: 'Jacke', frei: true },
    { id: 'hemd', name: 'Hemd', frei: true },
    { id: 'pulli', name: 'Ringelpulli', frei: true },
    { id: 'campushoodie', name: 'Campus-Hoodie', belohnung: 'campushoodie' },
    { id: 'erkerweste', name: 'Erker-Weste', belohnung: 'erkerweste' },
    { id: 'kutte', name: 'Klosterkutte', belohnung: 'kutte' },
    { id: 'glitzerjacke', name: 'Bühnen-Glitzerjacke', belohnung: 'glitzerjacke' },
  ],
  hose: [
    { id: 'jeans', name: 'Jeans', frei: true },
    { id: 'jogger', name: 'Jogginghose', frei: true },
    { id: 'cargo', name: 'Cargohose', frei: true },
    { id: 'shorts', name: 'Shorts', frei: true },
    { id: 'rock', name: 'Rock', frei: true },
    { id: 'latzhose', name: 'Lagerhaus-Latzhose', belohnung: 'latzhose' },
  ],
  schuhe: [
    { id: 'sneaker', name: 'Sneaker', frei: true },
    { id: 'chucks', name: 'Chucks', frei: true },
    { id: 'boots', name: 'Boots', frei: true },
  ],
  kopf: [
    { id: 'keine', name: 'Nichts', frei: true },
    { id: 'cap', name: 'Cap', frei: true },
    { id: 'beanie', name: 'Mütze', frei: true },
    { id: 'schaffnermuetze', name: 'Schaffnermütze', belohnung: 'schaffnermuetze' },
    { id: 'blumenkranz', name: 'Blumenkranz', belohnung: 'blumenkranz' },
    { id: 'turmhelm', name: 'Turmhelm', belohnung: 'turmhelm' },
    { id: 'zylinder', name: 'Ratsherren-Zylinder', belohnung: 'zylinder' },
    { id: 'barett', name: 'Künstler-Barett', belohnung: 'barett' },
    { id: 'kopfhoerer', name: 'Stadtbahn-Kopfhörer', belohnung: 'kopfhoerer' },
    { id: 'funkenkrone', name: 'Funkenkrone', belohnung: 'funkenkrone' },
  ],
  brille: [
    { id: 'keine', name: 'Keine', frei: true },
    { id: 'rund', name: 'Rund', frei: true },
    { id: 'sonne', name: 'Sonnenbrille', frei: true },
    { id: 'laborbrille', name: 'Laborbrille', belohnung: 'laborbrille' },
  ],
  hals: [
    { id: 'keine', name: 'Nichts', frei: true },
    { id: 'kette', name: 'Kette', frei: true },
    { id: 'brueckenschal', name: 'Brückenschal', belohnung: 'brueckenschal' },
    { id: 'fliege', name: 'Dirigenten-Fliege', belohnung: 'fliege' },
  ],
  ruecken: [
    { id: 'keine', name: 'Nichts', frei: true },
    { id: 'rucksack', name: 'Rucksack', frei: true },
    { id: 'maennlefahne', name: 'Männle-Fahne', belohnung: 'maennlefahne' },
    { id: 'ordensumhang', name: 'Ordensumhang', belohnung: 'ordensumhang' },
  ],
  hand: [
    { id: 'keine', name: 'Nichts', frei: true },
    { id: 'eisenhand', name: 'Eiserne Hand', belohnung: 'eisenhand' },
  ],
};

export const BEREICHE = [
  { id: 'koerper', name: 'Körper', felder: ['haut', 'augen', 'augenfarbe'] },
  { id: 'haare', name: 'Haare', felder: ['frisur', 'haarfarbe'] },
  { id: 'oberteil', name: 'Oberteil', felder: ['oberteil', 'oberteilFarbe', 'akzentFarbe'] },
  { id: 'hose', name: 'Hose & Schuhe', felder: ['hose', 'hoseFarbe', 'schuhe', 'schuhFarbe'] },
  { id: 'extras', name: 'Extras', felder: ['kopf', 'kopfFarbe', 'brille', 'hals', 'ruecken', 'hand'] },
];

// Belohnungen der Stationen: Name und Bereich (für Meldungen und den Editor)
export const BELOHNUNGEN = {};
for (const [bereich, teile] of Object.entries(KATALOG)) for (const t of teile) if (t.belohnung) BELOHNUNGEN[t.belohnung] = { bereich, id: t.id, name: t.name };

export const STANDARD = {
  haut: HAUT[2], augen: 'rund', augenfarbe: AUGENFARBEN[0],
  frisur: 'kurz', haarfarbe: HAARFARBEN[1],
  oberteil: 'hoodie', oberteilFarbe: '#3fb0ff', akzentFarbe: '#f4f1ea',
  hose: 'jeans', hoseFarbe: '#1f2a44', schuhe: 'sneaker', schuhFarbe: '#f4f1ea',
  kopf: 'keine', kopfFarbe: '#ff6b35', brille: 'keine', hals: 'keine', ruecken: 'rucksack', hand: 'keine',
};

// Verbündete und Passanten als feste Figuren
export const NPC = {
  sam: { haut: '#e0a98a', augen: 'schmal', augenfarbe: '#3b2a1e', frisur: 'kurz', haarfarbe: '#9a9a9a', oberteil: 'mantel', oberteilFarbe: '#7a5236', akzentFarbe: '#ffc53d', hose: 'jeans', hoseFarbe: '#2b2b2b', schuhe: 'boots', schuhFarbe: '#3a2a20', kopf: 'keine', kopfFarbe: '#000', brille: 'rund', hals: 'keine', ruecken: 'keine', hand: 'keine' },
  ayla: { haut: '#c98e6b', augen: 'wach', augenfarbe: '#3b2a1e', frisur: 'lang', haarfarbe: '#1f1a17', straehne: '#3fb0ff', oberteil: 'jacke', oberteilFarbe: '#3fb0ff', akzentFarbe: '#f4f1ea', hose: 'jogger', hoseFarbe: '#1f2a44', schuhe: 'sneaker', schuhFarbe: '#f4f1ea', kopf: 'keine', kopfFarbe: '#000', brille: 'keine', hals: 'keine', ruecken: 'keine', hand: 'keine' },
  jonas: { haut: '#f8dcc8', augen: 'froh', augenfarbe: '#2e86de', frisur: 'locken', haarfarbe: '#7a4a2a', oberteil: 'hoodie', oberteilFarbe: '#9b8cff', akzentFarbe: '#f4f1ea', hose: 'cargo', hoseFarbe: '#7a8b99', schuhe: 'boots', schuhFarbe: '#4a3122', kopf: 'keine', kopfFarbe: '#000', brille: 'keine', hals: 'brueckenschal', schalFarbe: '#5b3a8a', ruecken: 'keine', hand: 'keine' },
};

// Zufällige Passanten (deterministisch aus einer Zahl)
export function passant(n) {
  const r = (k) => {
    const x = Math.sin(n * 91.7 + k * 13.3) * 43758.5453;
    return x - Math.floor(x);
  };
  const w = (arr, k) => arr[Math.floor(r(k) * arr.length) % arr.length];
  return {
    ...STANDARD,
    haut: w(HAUT, 1), augen: w(['rund', 'froh', 'wach', 'schmal'], 2), frisur: w(['kurz', 'seite', 'lang', 'zopf', 'dutt', 'locken', 'afro', 'bob', 'glatze'], 3),
    haarfarbe: w(HAARFARBEN.slice(0, 7).concat(['#e8e8e8']), 4), oberteil: w(['tshirt', 'hoodie', 'jacke', 'hemd', 'pulli'], 5), oberteilFarbe: w(STOFFE, 6),
    akzentFarbe: w(STOFFE, 7), hose: w(['jeans', 'jogger', 'cargo', 'shorts', 'rock'], 8), hoseFarbe: w(['#1f2a44', '#2b2b2b', '#7a8b99', '#8d6e4f', '#3d5a80'], 9),
    schuhe: w(['sneaker', 'chucks', 'boots'], 10), schuhFarbe: w(['#f4f1ea', '#2b2b2b', '#ff6b35', '#3fb0ff'], 11), kopf: r(12) < 0.2 ? w(['cap', 'beanie'], 13) : 'keine',
    kopfFarbe: w(STOFFE, 14), brille: r(15) < 0.18 ? w(['rund', 'sonne'], 16) : 'keine', ruecken: r(17) < 0.35 ? 'rucksack' : 'keine',
  };
}

export function teilFrei(bereich, id, belohnungen = []) {
  const t = (KATALOG[bereich] || []).find((x) => x.id === id);
  if (!t) return false;
  return !!t.frei || belohnungen.includes(t.belohnung);
}

/* ------------------------------------------------------------------ Zeichnen */

const RAND = '#231c3a';

function dunkler(hex, f = 0.22) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.round(v * (1 - f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}
function heller(hex, f = 0.3) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.min(255, Math.round(v + (255 - v) * f));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}
function form(ctx, farbe, rand = true) {
  ctx.fillStyle = farbe;
  ctx.fill();
  if (rand) ctx.stroke();
}
function kreis(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}
function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}
function poly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
}

const KOPF_Y = -46;
const KOPF_R = 14;

/**
 * drawAvatar(ctx, cfg, { x, y, s, dir, frame, schatten })
 * dir: 'vorne' | 'hinten' | 'links' | 'rechts'; frame 0–3 (Laufen), -1 = stehen
 */
// sitzen: Kurbelwinkel (Radfahrer) – dann sitzt die Figur und tritt in die Pedale statt zu stehen
export function drawAvatar(ctx, cfgRoh, { x = 0, y = 0, s = 1, dir = 'vorne', frame = -1, schatten = true, alpha = 1, sitzen = null } = {}) {
  const c = { ...STANDARD, ...cfgRoh };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = RAND;

  const laeuft = frame >= 0;
  const swing = laeuft ? [0, 1, 0, -1][frame % 4] : 0;
  const bob = laeuft ? [0, -1.2, 0, -1.2][frame % 4] : 0;

  if (schatten) {
    ctx.save();
    ctx.globalAlpha = 0.22 * alpha;
    ellipse(ctx, 0, 0, 12, 3.6);
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.restore();
  }

  if (dir === 'rechts') ctx.scale(-1, 1);
  const seite = dir === 'links' || dir === 'rechts';
  if (seite) zeichneSeite(ctx, c, swing, bob, sitzen);
  else zeichneFrontal(ctx, c, swing, bob, dir === 'hinten', sitzen);
  ctx.restore();
}

/* ---------- frontal (vorne / hinten) ---------- */

function zeichneFrontal(ctx, c, swing, bob, hinten, sitzen = null) {
  ctx.save();
  ctx.translate(0, bob);
  const lang = ['kutte', 'mantel'].includes(c.oberteil);

  // Rücken-Teile, die hinter der Figur liegen (von vorne gesehen)
  if (!hinten) {
    if (c.ruecken === 'ordensumhang') umhang(ctx, c, false);
    if (c.ruecken === 'maennlefahne') fahne(ctx, 9);
    haarHinten(ctx, c, 'vorne');
  }

  // Beine und Schuhe
  if (sitzen !== null) beineSitzend(ctx, c, sitzen, true, hinten);
  else beineFrontal(ctx, c, swing);
  if (lang && sitzen === null) robe(ctx, c);

  // Oberkörper
  torsoFrontal(ctx, c, hinten);
  armeFrontal(ctx, c, swing, hinten);
  if (!hinten) halsTeil(ctx, c, 'vorne');

  // Kopf
  if (hinten) haarHinten(ctx, c, 'hinten-unter');
  kreis(ctx, 0, KOPF_Y, KOPF_R);
  form(ctx, c.haut);
  if (!hinten) {
    ohren(ctx, c);
    gesicht(ctx, c);
    haarVorne(ctx, c);
    brille(ctx, c, 'vorne');
  } else {
    haarHinten(ctx, c, 'hinten');
  }
  kopfTeil(ctx, c, hinten ? 'hinten' : 'vorne');
  if (hinten) {
    if (c.ruecken === 'rucksack') rucksack(ctx, c, 'hinten');
    if (c.ruecken === 'ordensumhang') umhang(ctx, c, true);
    if (c.ruecken === 'maennlefahne') fahne(ctx, -9);
    halsTeil(ctx, c, 'hinten');
  } else if (c.ruecken === 'rucksack') {
    // Träger
    ctx.save();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = dunkler(c.akzentFarbe === '#f4f1ea' ? '#7a8b99' : c.akzentFarbe, 0.2);
    ctx.beginPath();
    ctx.moveTo(-7, -32);
    ctx.lineTo(-6, -20);
    ctx.moveTo(7, -32);
    ctx.lineTo(6, -20);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function beineFrontal(ctx, c, swing) {
  const hoseF = c.hoseFarbe;
  const beine = [
    [-6.5, swing * 1.6],
    [1.5, -swing * 1.6],
  ];
  for (const [bx, lift] of beine) {
    const top = -16;
    const unten = -3 + lift * 0.4;
    // Bein (Haut bei Shorts/Rock)
    if (c.hose === 'shorts' || c.hose === 'rock') {
      rr(ctx, bx, top, 5, unten - top, 2);
      form(ctx, c.haut);
    }
    if (c.hose !== 'rock') {
      const ende = c.hose === 'shorts' ? -9 : unten;
      rr(ctx, bx - 0.3, top, 5.6, ende - top, 2);
      form(ctx, hoseF);
      if (c.hose === 'jogger') {
        rr(ctx, bx - 0.3, ende - 2.2, 5.6, 2.2, 1);
        form(ctx, heller(hoseF, 0.25));
      }
      if (c.hose === 'cargo') {
        rr(ctx, bx + 0.6, -11, 3.6, 3, 0.8);
        form(ctx, dunkler(hoseF, 0.15));
      }
      if (c.hose === 'jeans') {
        ctx.save();
        ctx.strokeStyle = heller(hoseF, 0.35);
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(bx + 2.5, top + 2);
        ctx.lineTo(bx + 2.5, ende - 1);
        ctx.stroke();
        ctx.restore();
      }
    }
    schuh(ctx, c, bx + 2.5, unten + 1.6, 'vorne');
  }
  if (c.hose === 'rock') {
    poly(ctx, [-9, -16, 9, -16, 11, -8, -11, -8]);
    form(ctx, hoseF);
  }
  if (c.hose === 'latzhose') {
    rr(ctx, -6, -28, 12, 13, 2);
    form(ctx, c.hoseFarbe);
  }
}

function schuh(ctx, c, x, y, ansicht) {
  const f = c.schuhFarbe;
  if (c.schuhe === 'boots') {
    rr(ctx, x - 3.6, y - 4.6, 7.2, 5.4, 2);
    form(ctx, f);
  } else {
    ellipse(ctx, x + (ansicht === 'seite' ? -1.4 : 0), y - 1, ansicht === 'seite' ? 4.6 : 3.8, 2.4);
    form(ctx, f);
    // Sohle
    ctx.save();
    ctx.strokeStyle = c.schuhe === 'chucks' ? '#ffffff' : dunkler(f, 0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 3.4 + (ansicht === 'seite' ? -1.4 : 0), y + 0.6);
    ctx.lineTo(x + 3.4 + (ansicht === 'seite' ? -1.4 : 0), y + 0.6);
    ctx.stroke();
    ctx.restore();
  }
}

function robe(ctx, c) {
  // Kutte / Mantel: reicht bis über die Knie
  const f = c.oberteilFarbe;
  poly(ctx, [-10, -30, 10, -30, 12.5, -6, -12.5, -6]);
  form(ctx, f);
  if (c.oberteil === 'mantel') {
    ctx.save();
    ctx.strokeStyle = c.akzentFarbe;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(0, -6.5);
    ctx.moveTo(-12, -7);
    ctx.lineTo(12, -7);
    ctx.stroke();
    ctx.restore();
  }
}

function torsoFrontal(ctx, c, hinten) {
  const f = c.oberteilFarbe;
  const a = c.akzentFarbe;
  rr(ctx, -10, -33, 20, 18.5, 5);
  form(ctx, c.oberteil === 'erkerweste' ? a : f);
  if (hinten) {
    if (c.oberteil === 'hoodie' || c.oberteil === 'campushoodie') {
      // Kapuze
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -31, 8, 3.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = dunkler(f, 0.15);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (c.oberteil === 'glitzerjacke') glitzer(ctx);
    return;
  }
  switch (c.oberteil) {
    case 'hoodie':
    case 'campushoodie':
      rr(ctx, -6, -23, 12, 5, 2);
      form(ctx, dunkler(f, 0.12));
      ctx.save();
      ctx.strokeStyle = a;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-2.5, -32);
      ctx.lineTo(-2.5, -27.5);
      ctx.moveTo(2.5, -32);
      ctx.lineTo(2.5, -27.5);
      ctx.stroke();
      ctx.restore();
      if (c.oberteil === 'campushoodie') {
        ctx.save();
        ctx.fillStyle = a;
        ctx.font = 'bold 6px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HN', 0, -24.6);
        ctx.restore();
      }
      break;
    case 'jacke':
    case 'glitzerjacke':
      poly(ctx, [-3.5, -33, 3.5, -33, 2.5, -15, -2.5, -15]);
      form(ctx, a, false);
      ctx.beginPath();
      ctx.moveTo(-3.5, -33);
      ctx.lineTo(-2.5, -15);
      ctx.moveTo(3.5, -33);
      ctx.lineTo(2.5, -15);
      ctx.stroke();
      if (c.oberteil === 'glitzerjacke') glitzer(ctx);
      break;
    case 'hemd':
      poly(ctx, [-4.5, -33, 0, -29, 4.5, -33, 3, -34, -3, -34]);
      form(ctx, heller(f, 0.4));
      ctx.fillStyle = a;
      for (const by of [-27, -23, -19]) {
        kreis(ctx, 0, by, 0.8);
        ctx.fill();
      }
      break;
    case 'pulli':
      ctx.save();
      rr(ctx, -10, -33, 20, 18.5, 5);
      ctx.clip();
      ctx.fillStyle = a;
      for (const sy of [-29, -24, -19]) ctx.fillRect(-11, sy, 22, 2.2);
      ctx.restore();
      rr(ctx, -10, -33, 20, 18.5, 5);
      ctx.stroke();
      break;
    case 'erkerweste':
      poly(ctx, [-10, -32, -3, -32, -1, -15, -10, -15]);
      form(ctx, f);
      poly(ctx, [10, -32, 3, -32, 1, -15, 10, -15]);
      form(ctx, f);
      ctx.fillStyle = '#ffc53d';
      for (const by of [-27, -22]) {
        kreis(ctx, -4.4, by, 0.9);
        ctx.fill();
        kreis(ctx, 4.4, by, 0.9);
        ctx.fill();
      }
      break;
    case 'kutte':
      ctx.save();
      ctx.strokeStyle = '#e8d6a8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10, -20);
      ctx.lineTo(10, -20);
      ctx.moveTo(4, -20);
      ctx.lineTo(5, -12);
      ctx.stroke();
      ctx.restore();
      break;
    case 'tshirt':
    default:
      ctx.save();
      ctx.strokeStyle = dunkler(f, 0.25);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, -33, 3.6, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.restore();
  }
  if (c.hose === 'latzhose') {
    rr(ctx, -6, -28, 12, 11, 2);
    form(ctx, c.hoseFarbe);
    ctx.save();
    ctx.strokeStyle = c.hoseFarbe;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-5, -28);
    ctx.lineTo(-6.5, -33);
    ctx.moveTo(5, -28);
    ctx.lineTo(6.5, -33);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#ffc53d';
    kreis(ctx, -4, -26.5, 0.9);
    ctx.fill();
    kreis(ctx, 4, -26.5, 0.9);
    ctx.fill();
  }
}

function glitzer(ctx) {
  ctx.save();
  ctx.fillStyle = '#ffe58a';
  for (const [gx, gy] of [[-7, -30], [6, -27], [-5, -21], [7, -19], [-1, -25], [3, -31]]) {
    ctx.beginPath();
    ctx.moveTo(gx, gy - 1.6);
    ctx.lineTo(gx + 0.6, gy);
    ctx.lineTo(gx, gy + 1.6);
    ctx.lineTo(gx - 0.6, gy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function armeFrontal(ctx, c, swing, hinten) {
  const kurz = c.oberteil === 'tshirt';
  const aermel = c.oberteil === 'erkerweste' ? c.akzentFarbe : c.oberteilFarbe;
  for (const [ax, sgn] of [[-14, 1], [10, -1]]) {
    const dy = swing * sgn * 1.4;
    rr(ctx, ax, -32 + dy, 4.2, 14, 2);
    form(ctx, kurz ? c.haut : aermel);
    if (kurz) {
      rr(ctx, ax - 0.3, -32.5 + dy, 4.8, 5.5, 2);
      form(ctx, aermel);
    }
    const handLinks = ax < 0;
    const eisen = c.hand === 'eisenhand' && (hinten ? handLinks : !handLinks);
    kreis(ctx, ax + 2.1, -17.4 + dy, 2.5);
    form(ctx, eisen ? '#aab4be' : c.haut);
    if (eisen) {
      ctx.fillStyle = '#5e6a75';
      kreis(ctx, ax + 2.1, -17.4 + dy, 0.7);
      ctx.fill();
    }
  }
}

function ohren(ctx, c) {
  if (['lang', 'afro', 'bob', 'locken'].includes(c.frisur)) return;
  for (const ox of [-13.6, 13.6]) {
    kreis(ctx, ox, KOPF_Y + 1.5, 2.6);
    form(ctx, c.haut);
  }
}

function gesicht(ctx, c) {
  const ey = KOPF_Y + 1;
  ctx.save();
  ctx.fillStyle = '#2a1d16';
  ctx.strokeStyle = '#2a1d16';
  switch (c.augen) {
    case 'froh':
      ctx.lineWidth = 1.4;
      for (const ex of [-5, 5]) {
        ctx.beginPath();
        ctx.arc(ex, ey + 1, 2.2, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
      break;
    case 'schmal':
      ctx.lineWidth = 1.6;
      for (const ex of [-5, 5]) {
        ctx.beginPath();
        ctx.moveTo(ex - 2.2, ey);
        ctx.lineTo(ex + 2.2, ey - 0.4);
        ctx.stroke();
      }
      break;
    case 'wach':
      for (const ex of [-5, 5]) {
        ellipse(ctx, ex, ey, 2.4, 3);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.lineWidth = 0.8;
        ctx.stroke();
        kreis(ctx, ex, ey + 0.4, 1.6);
        ctx.fillStyle = c.augenfarbe;
        ctx.fill();
        kreis(ctx, ex + 0.6, ey - 0.6, 0.6);
        ctx.fillStyle = '#fff';
        ctx.fill();
      }
      break;
    case 'rund':
    default:
      for (const ex of [-5, 5]) {
        ellipse(ctx, ex, ey, 1.6, 2.1);
        ctx.fillStyle = c.augenfarbe;
        ctx.fill();
        kreis(ctx, ex + 0.5, ey - 0.7, 0.55);
        ctx.fillStyle = '#fff';
        ctx.fill();
      }
  }
  // Wangen und Mund
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#ff7a8a';
  kreis(ctx, -8.4, ey + 4.6, 2.2);
  ctx.fill();
  kreis(ctx, 8.4, ey + 4.6, 2.2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#7a3b2e';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, ey + 4.6, 2.4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

/* ---------- Haare ---------- */

function haarHinten(ctx, c, ansicht) {
  const f = c.haarfarbe;
  const y = KOPF_Y;
  if (ansicht === 'vorne') {
    // was hinter Kopf und Schultern hängt
    if (c.frisur === 'lang') {
      rr(ctx, -15, y - 4, 30, 30, 7);
      form(ctx, f);
    } else if (c.frisur === 'afro') {
      kreis(ctx, 0, y - 2, 20);
      form(ctx, f);
    } else if (c.frisur === 'bob') {
      rr(ctx, -16, y - 8, 32, 21, 8);
      form(ctx, f);
    } else if (c.frisur === 'zopf') {
      ellipse(ctx, 13, y + 6, 3.4, 7);
      form(ctx, f);
    }
    return;
  }
  if (ansicht === 'hinten-unter') {
    if (c.frisur === 'lang') {
      rr(ctx, -15, y - 2, 30, 28, 7);
      form(ctx, f);
    }
    return;
  }
  // hinten: Hinterkopf vollständig
  if (c.frisur === 'glatze') return;
  if (c.frisur === 'afro') {
    kreis(ctx, 0, y - 2, 20);
    form(ctx, f);
    return;
  }
  ctx.save();
  kreis(ctx, 0, y, KOPF_R + 0.5);
  ctx.clip();
  ctx.fillStyle = f;
  const tief = c.frisur === 'kurz' || c.frisur === 'irokese' || c.frisur === 'seite' ? y + 4 : y + 14;
  ctx.fillRect(-20, y - 20, 40, tief - (y - 20));
  ctx.restore();
  kreis(ctx, 0, y, KOPF_R);
  ctx.stroke();
  if (c.frisur === 'zopf') {
    ellipse(ctx, 0, y + 12, 3.6, 8);
    form(ctx, f);
  }
  if (c.frisur === 'dutt') {
    kreis(ctx, 0, y - 14, 6);
    form(ctx, f);
  }
  if (c.frisur === 'locken') for (const [lx, ly] of [[-11, y - 6], [11, y - 6], [-7, y - 12], [7, y - 12], [0, y - 14], [-12, y + 2], [12, y + 2]]) {
    kreis(ctx, lx, ly, 5);
    form(ctx, f);
  }
  if (c.frisur === 'irokese') {
    rr(ctx, -2.5, y - 22, 5, 16, 2);
    form(ctx, f);
  }
  if (c.straehne) {
    ctx.save();
    ctx.strokeStyle = c.straehne;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6, y - 10);
    ctx.lineTo(-7, y + 14);
    ctx.stroke();
    ctx.restore();
  }
}

function haarVorne(ctx, c) {
  const f = c.haarfarbe;
  const y = KOPF_Y;
  ctx.fillStyle = f;
  switch (c.frisur) {
    case 'glatze':
      ctx.save();
      ctx.globalAlpha = 0.25;
      ellipse(ctx, -4, y - 8, 4, 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.restore();
      return;
    case 'kurz':
      ctx.beginPath();
      ctx.arc(0, y, KOPF_R + 0.6, Math.PI * 1.05, Math.PI * 1.95);
      ctx.quadraticCurveTo(6, y - 9, 0, y - 7);
      ctx.quadraticCurveTo(-7, y - 9, -13.6, y - 4);
      ctx.closePath();
      form(ctx, f);
      break;
    case 'seite':
      ctx.beginPath();
      ctx.arc(0, y, KOPF_R + 0.8, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(10, y - 4, 2, y - 6);
      ctx.quadraticCurveTo(-8, y - 2, -14.4, y - 1);
      ctx.closePath();
      form(ctx, f);
      break;
    case 'irokese':
      rr(ctx, -2.8, y - 22, 5.6, 14, 2.4);
      form(ctx, f);
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(0, y, KOPF_R, Math.PI * 1.1, Math.PI * 1.9);
      ctx.closePath();
      ctx.fillStyle = f;
      ctx.fill();
      ctx.restore();
      break;
    case 'locken':
      for (const [lx, ly, r] of [[-10, y - 7, 5], [-4, y - 11, 5.4], [3, y - 11.5, 5.4], [9.5, y - 7.5, 5], [13, y - 1, 4], [-13, y - 1, 4]]) {
        kreis(ctx, lx, ly, r);
        form(ctx, f);
      }
      break;
    case 'afro':
      ctx.beginPath();
      ctx.arc(0, y - 1, 15.5, Math.PI * 1.0, Math.PI * 2.0);
      ctx.quadraticCurveTo(8, y - 5, 0, y - 6);
      ctx.quadraticCurveTo(-8, y - 5, -15.5, y - 1);
      ctx.closePath();
      form(ctx, f);
      break;
    case 'dutt':
      kreis(ctx, 0, y - 17, 6.2);
      form(ctx, f);
    // fällt durch: Ansatz wie lang
    // eslint-disable-next-line no-fallthrough
    case 'zopf':
    case 'lang':
    case 'bob':
    default:
      ctx.beginPath();
      ctx.arc(0, y, KOPF_R + 1, Math.PI * 1.0, Math.PI * 2.0);
      ctx.quadraticCurveTo(13, y - 3, 6, y - 8);
      ctx.quadraticCurveTo(0, y - 3, -5, y - 8);
      ctx.quadraticCurveTo(-12, y - 3, -15, y);
      ctx.closePath();
      form(ctx, f);
      if (c.frisur === 'lang' || c.frisur === 'bob') {
        // Strähnen seitlich
        rr(ctx, -16, y - 2, 4.6, c.frisur === 'bob' ? 12 : 20, 2.3);
        form(ctx, f);
        rr(ctx, 11.4, y - 2, 4.6, c.frisur === 'bob' ? 12 : 20, 2.3);
        form(ctx, f);
      }
  }
  if (c.straehne) {
    ctx.save();
    ctx.strokeStyle = c.straehne;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-8, y - 9);
    ctx.quadraticCurveTo(-12, y - 2, -13.5, y + 14);
    ctx.stroke();
    ctx.restore();
  }
}

/* ---------- Kopfbedeckung, Brille, Hals, Rücken ---------- */

function kopfTeil(ctx, c, ansicht) {
  const y = KOPF_Y;
  const f = c.kopfFarbe;
  const vorne = ansicht === 'vorne';
  switch (c.kopf) {
    case 'cap':
      ctx.beginPath();
      ctx.arc(0, y - 3, KOPF_R + 0.6, Math.PI, Math.PI * 2);
      ctx.closePath();
      form(ctx, f);
      if (vorne) {
        ellipse(ctx, 0, y - 3, 13, 3.4);
        form(ctx, dunkler(f, 0.2));
      } else {
        ellipse(ctx, 0, y - 3, 6, 1.6);
        form(ctx, dunkler(f, 0.2));
      }
      break;
    case 'beanie':
      ctx.beginPath();
      ctx.arc(0, y - 3, KOPF_R + 1, Math.PI, Math.PI * 2);
      ctx.closePath();
      form(ctx, f);
      rr(ctx, -15, y - 6, 30, 5, 2);
      form(ctx, dunkler(f, 0.15));
      kreis(ctx, 0, y - 19, 3.4);
      form(ctx, heller(f, 0.4));
      break;
    case 'schaffnermuetze':
      rr(ctx, -12, y - 19, 24, 11, 3);
      form(ctx, '#b3262e');
      rr(ctx, -12.5, y - 10, 25, 3, 1);
      form(ctx, '#1f2a44');
      if (vorne) {
        ellipse(ctx, 0, y - 6.5, 12, 2.6);
        form(ctx, '#141a2c');
        kreis(ctx, 0, y - 14, 2.2);
        form(ctx, '#ffc53d');
      }
      break;
    case 'blumenkranz':
      for (let i = 0; i < 9; i++) {
        const w = Math.PI * (1.05 + (i / 8) * 0.9);
        const bx = Math.cos(w) * 13.5;
        const by = y - 2 + Math.sin(w) * 9;
        kreis(ctx, bx, by, 2.6);
        form(ctx, ['#ff6fb5', '#ffc53d', '#ffffff', '#9b8cff'][i % 4]);
        ctx.fillStyle = '#ffc53d';
        kreis(ctx, bx, by, 0.8);
        ctx.fill();
      }
      break;
    case 'turmhelm':
      ctx.beginPath();
      ctx.arc(0, y - 2, KOPF_R + 1.2, Math.PI, Math.PI * 2);
      ctx.closePath();
      form(ctx, '#b8c2cc');
      rr(ctx, -15.5, y - 4, 31, 4, 1.5);
      form(ctx, '#8b97a3');
      if (vorne) {
        rr(ctx, -1.4, y - 4, 2.8, 9, 1);
        form(ctx, '#8b97a3');
      }
      poly(ctx, [0, y - 22, 2, y - 15, -2, y - 15]);
      form(ctx, '#ffc53d');
      break;
    case 'zylinder':
      rr(ctx, -9, y - 30, 18, 22, 2);
      form(ctx, '#1d1d24');
      rr(ctx, -9, y - 15, 18, 4, 0.8);
      form(ctx, '#b3262e');
      ellipse(ctx, 0, y - 8, 15, 3);
      form(ctx, '#1d1d24');
      break;
    case 'barett':
      ctx.save();
      ctx.translate(-3, 0);
      ctx.rotate(-0.15);
      ellipse(ctx, 0, y - 12, 16, 6);
      form(ctx, f);
      kreis(ctx, 2, y - 18, 1.6);
      form(ctx, f);
      ctx.restore();
      break;
    case 'kopfhoerer':
      ctx.save();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#2b2b2b';
      ctx.beginPath();
      ctx.arc(0, y - 1, KOPF_R + 2, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.restore();
      for (const kx of [-15.5, 15.5]) {
        rr(ctx, kx - 3, y - 5, 6, 10, 2.5);
        form(ctx, f);
      }
      break;
    case 'funkenkrone':
      poly(ctx, [-10, y - 10, -10, y - 19, -5, y - 14, 0, y - 22, 5, y - 14, 10, y - 19, 10, y - 10]);
      form(ctx, '#ffc53d');
      ctx.fillStyle = '#ff6b35';
      kreis(ctx, 0, y - 13.5, 1.8);
      ctx.fill();
      ctx.save();
      ctx.fillStyle = '#fff3b0';
      ctx.globalAlpha = 0.9;
      poly(ctx, [0, y - 30, 1.4, y - 25.5, 5.5, y - 24.5, 1.4, y - 23.5, 0, y - 19, -1.4, y - 23.5, -5.5, y - 24.5, -1.4, y - 25.5]);
      ctx.fill();
      ctx.restore();
      break;
    default:
  }
}

function brille(ctx, c, ansicht) {
  if (c.brille === 'keine' || ansicht !== 'vorne') return;
  const ey = KOPF_Y + 1;
  ctx.save();
  if (c.brille === 'rund') {
    ctx.lineWidth = 1.1;
    for (const ex of [-5, 5]) {
      kreis(ctx, ex, ey, 3.4);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-1.6, ey);
    ctx.lineTo(1.6, ey);
    ctx.stroke();
  } else if (c.brille === 'sonne') {
    for (const ex of [-5.4, 5.4]) {
      rr(ctx, ex - 4, ey - 2.6, 8, 5.4, 2);
      form(ctx, '#151320');
    }
    ctx.beginPath();
    ctx.moveTo(-1.4, ey - 1);
    ctx.lineTo(1.4, ey - 1);
    ctx.stroke();
  } else if (c.brille === 'laborbrille') {
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2ee59d';
    ctx.beginPath();
    ctx.moveTo(-14, ey - 1);
    ctx.lineTo(14, ey - 1);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = RAND;
    for (const ex of [-5.5, 5.5]) {
      rr(ctx, ex - 4.4, ey - 3.6, 8.8, 7, 3);
      ctx.fillStyle = 'rgba(160,230,255,0.55)';
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function halsTeil(ctx, c, ansicht) {
  if (c.hals === 'keine') return;
  if (c.hals === 'brueckenschal') {
    const f = c.schalFarbe || '#ff6b35';
    rr(ctx, -9, -35, 18, 5, 2.4);
    form(ctx, f);
    if (ansicht === 'vorne') {
      rr(ctx, 3, -32, 4.6, 12, 1.6);
      form(ctx, f);
      ctx.save();
      ctx.strokeStyle = heller(f, 0.45);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(3.4, -25);
      ctx.lineTo(7.2, -25);
      ctx.moveTo(3.4, -22.5);
      ctx.lineTo(7.2, -22.5);
      ctx.stroke();
      ctx.restore();
    }
  } else if (c.hals === 'fliege' && ansicht === 'vorne') {
    poly(ctx, [0, -32, -5, -34.5, -5, -29.5]);
    form(ctx, '#1d1d24');
    poly(ctx, [0, -32, 5, -34.5, 5, -29.5]);
    form(ctx, '#1d1d24');
    kreis(ctx, 0, -32, 1.2);
    form(ctx, '#b3262e');
  } else if (c.hals === 'kette' && ansicht === 'vorne') {
    ctx.save();
    ctx.strokeStyle = '#ffc53d';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, -33, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#ffc53d';
    kreis(ctx, 0, -27.8, 1.3);
    ctx.fill();
    ctx.restore();
  }
}

function rucksack(ctx, c, ansicht) {
  const f = c.akzentFarbe === '#f4f1ea' ? '#ff6b35' : c.akzentFarbe;
  if (ansicht === 'hinten') {
    rr(ctx, -8, -31, 16, 15, 4);
    form(ctx, f);
    rr(ctx, -5.5, -24, 11, 6, 2);
    form(ctx, dunkler(f, 0.15));
  } else {
    rr(ctx, 5, -31, 7, 15, 3);
    form(ctx, f);
  }
}

function umhang(ctx, c, vorneSichtbar) {
  const f = '#f4f1ea';
  if (vorneSichtbar) {
    poly(ctx, [-11, -33, 11, -33, 14, -5, -14, -5]);
    form(ctx, f);
    // schwarzes Kreuz des Deutschen Ordens
    ctx.fillStyle = '#1d1d24';
    ctx.fillRect(-1.6, -28, 3.2, 14);
    ctx.fillRect(-6, -23, 12, 3.2);
  } else {
    poly(ctx, [-11, -33, 11, -33, 14, -5, -14, -5]);
    form(ctx, f);
  }
}

function fahne(ctx, px) {
  ctx.save();
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(px, -12);
  ctx.lineTo(px, -78);
  ctx.strokeStyle = '#6b4a2b';
  ctx.stroke();
  ctx.restore();
  const r = px > 0 ? 1 : -1;
  poly(ctx, [px, -78, px + r * 16, -74, px + r * 12, -69, px + r * 16, -64, px, -64]);
  form(ctx, '#ff4d6d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(px + r * 3 - (r < 0 ? 4 : 0), -72, 4, 4);
}

/* ---------- Seitenansicht (nach links) ---------- */

function zeichneSeite(ctx, c, swing, bob, sitzen = null) {
  ctx.save();
  ctx.translate(0, bob);
  const lang = ['kutte', 'mantel'].includes(c.oberteil);
  if (c.ruecken === 'ordensumhang') {
    poly(ctx, [2, -33, 9, -33, 13, -6, 4, -6]);
    form(ctx, '#f4f1ea');
  }
  if (c.ruecken === 'maennlefahne') fahne(ctx, 8);
  if (c.frisur === 'lang' || c.frisur === 'zopf' || c.frisur === 'bob') {
    const tief = c.frisur === 'bob' ? 12 : c.frisur === 'zopf' ? 16 : 22;
    rr(ctx, 1, KOPF_Y - 6, c.frisur === 'zopf' ? 7 : 14, tief, 5);
    ctx.save();
    if (c.frisur === 'zopf') ctx.translate(11, 0);
    form(ctx, c.haarfarbe);
    ctx.restore();
  }
  // hinteres Bein und Arm
  const hBein = swing * 3.2;
  if (sitzen !== null) {
    beineSitzend(ctx, c, sitzen, false);
    arm(ctx, c, 0, true, 1.15);
  } else {
    bein(ctx, c, -hBein - 0.5, true);
    arm(ctx, c, swing * 3, true);
    bein(ctx, c, hBein - 0.5, false);
  }
  if (lang && sitzen === null) {
    poly(ctx, [-7, -30, 7, -30, 9, -6, -9, -6]);
    form(ctx, c.oberteilFarbe);
  }
  // Körper
  rr(ctx, -7, -33, 14, 18.5, 5);
  form(ctx, c.oberteil === 'erkerweste' ? c.akzentFarbe : c.oberteilFarbe);
  if (c.oberteil === 'erkerweste') {
    rr(ctx, -7, -33, 9, 18.5, 4);
    form(ctx, c.oberteilFarbe);
  }
  if (c.oberteil === 'pulli') {
    ctx.save();
    rr(ctx, -7, -33, 14, 18.5, 5);
    ctx.clip();
    ctx.fillStyle = c.akzentFarbe;
    for (const sy of [-29, -24, -19]) ctx.fillRect(-8, sy, 16, 2.2);
    ctx.restore();
    rr(ctx, -7, -33, 14, 18.5, 5);
    ctx.stroke();
  }
  if (c.oberteil === 'glitzerjacke') glitzer(ctx);
  if (c.hose === 'latzhose') {
    rr(ctx, -6, -28, 8, 12, 2);
    form(ctx, c.hoseFarbe);
  }
  if (c.ruecken === 'rucksack') rucksack(ctx, c, 'seite');
  if (c.hals === 'brueckenschal') {
    rr(ctx, -7, -35, 13, 5, 2.4);
    form(ctx, c.schalFarbe || '#ff6b35');
    rr(ctx, 3, -33, 4.4, 11, 1.6);
    form(ctx, c.schalFarbe || '#ff6b35');
  }
  if (c.hals === 'fliege') {
    poly(ctx, [-6, -32, -9.5, -34, -9.5, -30]);
    form(ctx, '#1d1d24');
  }
  arm(ctx, c, sitzen !== null ? 0 : -swing * 3, false, sitzen !== null ? 1.05 : 0);

  // Kopf
  const y = KOPF_Y;
  if (c.frisur === 'afro') {
    kreis(ctx, 2, y - 2, 19);
    form(ctx, c.haarfarbe);
  }
  kreis(ctx, 0, y, KOPF_R);
  form(ctx, c.haut);
  // Nase, Auge, Mund
  ctx.save();
  kreis(ctx, -13.4, y + 2.4, 1.8);
  form(ctx, c.haut);
  if (c.augen === 'froh') {
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(-7, y + 2, 2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (c.augen === 'schmal') {
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-9, y + 1);
    ctx.lineTo(-5.4, y + 0.6);
    ctx.stroke();
  } else {
    ellipse(ctx, -7, y + 1, c.augen === 'wach' ? 1.9 : 1.5, c.augen === 'wach' ? 2.6 : 2);
    ctx.fillStyle = c.augenfarbe;
    ctx.fill();
  }
  ctx.strokeStyle = '#7a3b2e';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-10.5, y + 6.4);
  ctx.lineTo(-7.5, y + 6.8);
  ctx.stroke();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#ff7a8a';
  kreis(ctx, -6, y + 5, 2);
  ctx.fill();
  ctx.restore();
  // Ohr
  if (!['lang', 'afro', 'bob'].includes(c.frisur)) {
    kreis(ctx, 3, y + 1.5, 2.6);
    form(ctx, c.haut);
  }
  // Haare oben
  if (c.frisur !== 'glatze') {
    ctx.beginPath();
    if (c.frisur === 'afro') {
      ctx.arc(2, y - 2, 18, Math.PI * 0.95, Math.PI * 2.05);
      ctx.closePath();
    } else {
      ctx.arc(0, y, KOPF_R + 0.8, Math.PI * 0.98, Math.PI * 2.15);
      ctx.quadraticCurveTo(13, y + 4, 9, y + 6);
      ctx.lineTo(6, y - 2);
      ctx.quadraticCurveTo(-4, y - 4, -14.6, y - 1);
      ctx.closePath();
    }
    form(ctx, c.haarfarbe);
    if (c.frisur === 'dutt') {
      kreis(ctx, 6, y - 14, 5.6);
      form(ctx, c.haarfarbe);
    }
    if (c.frisur === 'irokese') {
      rr(ctx, -6, y - 21, 14, 7, 3);
      form(ctx, c.haarfarbe);
    }
    if (c.frisur === 'locken') for (const [lx, ly] of [[-9, y - 9], [-2, y - 12], [6, y - 11], [11, y - 4], [10, y + 4]]) {
      kreis(ctx, lx, ly, 4.6);
      form(ctx, c.haarfarbe);
    }
  }
  if (c.straehne) {
    ctx.save();
    ctx.strokeStyle = c.straehne;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, y - 10);
    ctx.quadraticCurveTo(8, y - 4, 10, y + 14);
    ctx.stroke();
    ctx.restore();
  }
  // Brille seitlich
  if (c.brille !== 'keine') {
    ctx.save();
    if (c.brille === 'laborbrille') {
      ctx.strokeStyle = '#2ee59d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, y);
      ctx.lineTo(13, y - 1);
      ctx.stroke();
      ctx.strokeStyle = RAND;
      ctx.lineWidth = 1.3;
      rr(ctx, -12.5, y - 3, 7, 6.5, 2.5);
      ctx.fillStyle = 'rgba(160,230,255,0.6)';
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-10, y + 1);
      ctx.lineTo(2, y);
      ctx.stroke();
      if (c.brille === 'sonne') {
        rr(ctx, -11.5, y - 1.5, 6, 4.6, 1.6);
        form(ctx, '#151320');
      } else {
        kreis(ctx, -7.6, y + 1, 3);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  kopfTeilSeite(ctx, c);
  ctx.restore();
}

// Sitzende Beine am Fahrrad: Hüfte auf dem Sattel, Füße auf den Pedalen (Kurbel dreht mit a).
// Seitenansicht: Blick nach links (−x = vorn), Tretlager liegt vor und unter der Hüfte.
// Frontal: beide Beine nach unten, die Pedale gehen abwechselnd hoch und runter.
function beineSitzend(ctx, c, a, frontal, hinten = false) {
  const hoseF = c.hoseFarbe;
  const kurz = c.hose === 'shorts' || c.hose === 'rock';
  const segment = (x1, y1, x2, y2, farbe, breite) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = RAND;
    ctx.lineWidth = breite + 1.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.strokeStyle = farbe;
    ctx.lineWidth = breite;
    ctx.stroke();
    ctx.restore();
  };
  const fuss = (x, y) => {
    rr(ctx, x - 3.2, y - 2.2, 6.4, 3.6, 1.6);
    form(ctx, c.schuhFarbe);
  };
  // Zwei Segmente (Oberschenkel, Unterschenkel) – das Knie knickt nach vorn bzw. außen
  const zweiGlied = (hx, hy, fx, fy, knieRichtung, dunkel) => {
    const L = 9.2;
    const dx = fx - hx, dy = fy - hy;
    const d = Math.min(Math.hypot(dx, dy), 2 * L - 0.01);
    const mx = hx + dx / 2, my = hy + dy / 2;
    const h = Math.sqrt(Math.max(0, L * L - (d / 2) * (d / 2)));
    const nx = -dy / (Math.hypot(dx, dy) || 1), ny = dx / (Math.hypot(dx, dy) || 1);
    const kx = mx + nx * h * knieRichtung, ky = my + ny * h * knieRichtung;
    const oben = dunkel ? dunkler(hoseF, 0.12) : hoseF;
    segment(hx, hy, kx, ky, c.hose === 'rock' ? c.haut : oben, 5.4);
    segment(kx, ky, fx, fy, kurz ? c.haut : oben, 4.8);
    fuss(fx, fy + 0.8);
  };
  if (!frontal) {
    // Tretlager vorn unten, Kurbelradius 3,5
    const tx = -1, ty = -0.5, kr = 3.5;
    const f1 = [tx + Math.cos(a) * kr, ty + Math.sin(a) * kr];
    const f2 = [tx - Math.cos(a) * kr, ty - Math.sin(a) * kr];
    zweiGlied(0.5, -15, f2[0], f2[1], 1, true);
    zweiGlied(0.5, -15, f1[0], f1[1], 1, false);
    if (c.hose === 'rock') {
      poly(ctx, [-7, -18, 7, -18, 4, -10, -9, -11]);
      form(ctx, hoseF);
    }
    return;
  }
  // frontal: Pedale gehen abwechselnd hoch und runter
  const h1 = Math.sin(a) * 3, h2 = -h1;
  for (const [hx, fx, dh] of [[-4, -4.5, h1], [4, 4.5, h2]]) {
    const fy = 9 + dh;
    const kx = hx + Math.sign(hx) * 2.2, ky = -6 + dh * 0.6;
    segment(hx, -15, kx, ky, hoseF, 5.4);
    segment(kx, ky, fx, fy, kurz ? c.haut : hoseF, 4.8);
    if (!hinten) fuss(fx, fy + 0.8);
  }
  if (c.hose === 'rock') {
    poly(ctx, [-9, -16, 9, -16, 11, -9, -11, -9]);
    form(ctx, hoseF);
  }
}

function bein(ctx, c, dx, hinten) {
  const top = -16;
  const unten = -3;
  ctx.save();
  if (hinten) ctx.globalAlpha *= 0.92;
  if (c.hose === 'shorts' || c.hose === 'rock') {
    rr(ctx, dx - 2.5, top, 5, unten - top, 2);
    form(ctx, c.haut);
  }
  if (c.hose === 'rock') {
    if (!hinten) {
      poly(ctx, [-7, -16, 7, -16, 9, -8, -9, -8]);
      form(ctx, c.hoseFarbe);
    }
  } else {
    const ende = c.hose === 'shorts' ? -9 : unten;
    rr(ctx, dx - 2.8, top, 5.6, ende - top, 2);
    form(ctx, hinten ? dunkler(c.hoseFarbe, 0.12) : c.hoseFarbe);
    if (c.hose === 'jogger') {
      rr(ctx, dx - 2.8, ende - 2.2, 5.6, 2.2, 1);
      form(ctx, heller(c.hoseFarbe, 0.25));
    }
  }
  schuh(ctx, c, dx, unten + 1.6, 'seite');
  ctx.restore();
}

function arm(ctx, c, dx, hinten, vor = 0) {
  const kurz = c.oberteil === 'tshirt';
  const aermel = c.oberteil === 'erkerweste' ? c.akzentFarbe : c.oberteilFarbe;
  ctx.save();
  ctx.translate(dx * 0.6, 0);
  // vor: Arm um die Schulter nach vorn drehen (Radfahrer greift zum Lenker)
  if (vor) {
    ctx.translate(0, -31);
    ctx.rotate(vor);
    ctx.translate(0, 31);
  }
  ctx.rotate((dx / 3) * 0.25);
  rr(ctx, -2.2, -32, 4.4, 14, 2);
  form(ctx, kurz ? c.haut : hinten ? dunkler(aermel, 0.12) : aermel);
  if (kurz) {
    rr(ctx, -2.5, -32.5, 5, 5.5, 2);
    form(ctx, aermel);
  }
  kreis(ctx, 0, -17.4, 2.5);
  form(ctx, c.hand === 'eisenhand' && !hinten ? '#aab4be' : c.haut);
  ctx.restore();
}

function kopfTeilSeite(ctx, c) {
  const y = KOPF_Y;
  const f = c.kopfFarbe;
  switch (c.kopf) {
    case 'cap':
      ctx.beginPath();
      ctx.arc(0, y - 3, KOPF_R + 0.6, Math.PI, Math.PI * 2);
      ctx.closePath();
      form(ctx, f);
      rr(ctx, -22, y - 5, 12, 3, 1.4);
      form(ctx, dunkler(f, 0.2));
      break;
    case 'schaffnermuetze':
      rr(ctx, -12, y - 19, 24, 11, 3);
      form(ctx, '#b3262e');
      rr(ctx, -20, y - 9, 11, 2.6, 1);
      form(ctx, '#141a2c');
      break;
    case 'kopfhoerer':
      ctx.save();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(2, y - 1, KOPF_R + 2, Math.PI * 1.15, Math.PI * 1.85);
      ctx.strokeStyle = '#2b2b2b';
      ctx.stroke();
      ctx.restore();
      rr(ctx, -1, y - 5, 7, 10, 3);
      form(ctx, f);
      break;
    default:
      kopfTeil(ctx, c, 'seite');
  }
}

/* ------------------------------------------------------------------ Vorschau als Bild */

// Kleines Porträt als Data-URL (für Dialoge und die Kopfzeile)
export function avatarPortrait(cfg, groesse = 96) {
  const cv = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = cv.height = groesse * dpr;
  const ctx = cv.getContext('2d');
  ctx.scale(dpr, dpr);
  const s = groesse / 46;
  drawAvatar(ctx, cfg, { x: groesse / 2, y: groesse * 1.18, s, dir: 'vorne', frame: -1, schatten: false });
  return cv.toDataURL('image/png');
}
