// Die Wahrzeichen der 18 Stationen als stehende Illustrationen (wie auf einer Stadtkarte für
// Touristen). Jede Funktion zeichnet in Metern vom Fußpunkt (0, 0) nach oben (y negativ);
// `m` = Pixel je Meter. Die Proportionen sind vereinfacht und etwas verkleinert, die
// Merkmale aber echt: Kiliansturm mit Männle, Kunstuhr am Rathaus, Erker am Käthchenhaus …

const RAND = '#3a2f4a';

function box(ctx, m, x, y, w, h, fill, rand = true) {
  ctx.beginPath();
  ctx.rect(x * m, y * m, w * m, h * m);
  ctx.fillStyle = fill;
  ctx.fill();
  if (rand) ctx.stroke();
}
function poly(ctx, m, pts, fill, rand = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0] * m, pts[1] * m);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i] * m, pts[i + 1] * m);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (rand) ctx.stroke();
}
function fenster(ctx, m, x, y, spalten, reihen, fw, fh, dx, dy, farbe = '#3d4a63', licht = 0) {
  for (let r = 0; r < reihen; r++)
    for (let s = 0; s < spalten; s++) {
      const an = licht && ((r * 7 + s * 3) % 5 === 0);
      ctx.fillStyle = an ? '#ffe7a0' : farbe;
      ctx.fillRect((x + s * dx) * m, (y + r * dy) * m, fw * m, fh * m);
    }
}
function bogenFenster(ctx, m, x, y, w, h, farbe = '#3d4a63') {
  ctx.beginPath();
  ctx.moveTo(x * m, (y + h) * m);
  ctx.lineTo(x * m, (y + w / 2) * m);
  ctx.arc((x + w / 2) * m, (y + w / 2) * m, (w / 2) * m, Math.PI, 0);
  ctx.lineTo((x + w) * m, (y + h) * m);
  ctx.closePath();
  ctx.fillStyle = farbe;
  ctx.fill();
}
function schild(ctx, m, text, y, farbe = '#1d1d24', hint = '#ffc53d') {
  ctx.save();
  ctx.font = `700 ${Math.max(7, 2.2 * m)}px 'Unbounded Variable', sans-serif`;
  const w = ctx.measureText(text).width + 1.6 * m;
  ctx.fillStyle = farbe;
  ctx.fillRect(-w / 2, y * m, w, 3.2 * m);
  ctx.fillStyle = hint;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, (y + 1.65) * m);
  ctx.restore();
}

export const WAHRZEICHEN = {
  hbf(ctx, m) {
    box(ctx, m, -26, -13, 52, 13, '#d8c7a6');
    poly(ctx, m, [-27, -13, 27, -13, 24, -16, -24, -16], '#8f7f6b');
    box(ctx, m, -7, -19, 14, 19, '#e4d5b6');
    poly(ctx, m, [-8, -19, 8, -19, 6, -21, -6, -21], '#8f7f6b');
    fenster(ctx, m, -24, -11, 7, 2, 2, 3, 2.7, 5, '#4a5a75');
    fenster(ctx, m, 8.5, -11, 7, 2, 2, 3, 2.4, 5, '#4a5a75');
    box(ctx, m, -4, -7, 8, 7, '#4a5a75');
    // Uhr
    ctx.beginPath();
    ctx.arc(0, -14.5 * m, 2.6 * m, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -14.5 * m);
    ctx.lineTo(0, -16.3 * m);
    ctx.moveTo(0, -14.5 * m);
    ctx.lineTo(1.3 * m, -14.5 * m);
    ctx.stroke();
    schild(ctx, m, 'HAUPTBAHNHOF', -12.5, '#1f2a44', '#fff');
  },
  neckarbogen(ctx, m) {
    const haus = (x, w, h, f, dach) => {
      box(ctx, m, x, -h, w, h, f);
      box(ctx, m, x - 0.4, -h - 1, w + 0.8, 1, dach);
      fenster(ctx, m, x + 1, -h + 1.5, Math.floor(w / 3), Math.floor((h - 2) / 3.2), 1.6, 2, 3, 3.2, '#3d5a80');
      for (let y = -h + 4; y < -1; y += 3.2) box(ctx, m, x + 0.6, y, w - 1.2, 0.35, '#ffffff', false);
    };
    haus(-17, 11, 16, '#f4ede0', '#7a8b99');
    haus(-5, 10, 21, '#ffc58f', '#8d6e4f');
    haus(6, 11, 13, '#bfe3d0', '#5b7a6a');
    ctx.beginPath();
    ctx.arc(-21 * m, -4 * m, 3.4 * m, 0, Math.PI * 2);
    ctx.fillStyle = '#6aab52';
    ctx.fill();
    ctx.stroke();
  },
  bildungscampus(ctx, m) {
    box(ctx, m, -20, -14, 18, 14, '#dfe7ee');
    fenster(ctx, m, -19, -13, 6, 4, 2.2, 2.4, 2.9, 3.2, '#7fb3d5');
    box(ctx, m, 0, -20, 20, 20, '#c9d6e3');
    fenster(ctx, m, 1, -19, 6, 6, 2.4, 2.4, 3.1, 3.1, '#8ec3e6');
    box(ctx, m, -2, -4, 4, 4, '#3d5a80');
    schild(ctx, m, 'CAMPUS', -9, '#16a085', '#fff');
  },
  hagenbucher(ctx, m) {
    poly(ctx, m, [-28, -14, 28, -14, 24, -20, -24, -20], '#8d4f3a');
    box(ctx, m, -28, -14, 56, 14, '#b5654a');
    fenster(ctx, m, -26, -12, 13, 3, 2, 2.2, 4.1, 4, '#4a3b36');
    box(ctx, m, -3, -6, 6, 6, '#6b3b2b');
    schild(ctx, m, 'HAGENBUCHER', -18.5, '#3a2f4a', '#ffc53d');
  },
  bruecke(ctx, m) {
    for (const x of [-12, 12]) {
      box(ctx, m, x - 0.4, -11, 0.8, 11, '#3d4450');
      ctx.beginPath();
      ctx.arc(x * m, -11.6 * m, 1.3 * m, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe7a0';
      ctx.fill();
      ctx.stroke();
    }
    box(ctx, m, -15, -2.6, 30, 1.2, '#6d7480');
    for (let x = -14; x <= 14; x += 2) box(ctx, m, x, -2.6, 0.3, 2.6, '#6d7480', false);
    schild(ctx, m, 'FRIEDRICH-EBERT-BRÜCKE', -7, '#1f2a44', '#fff');
  },
  experimenta(ctx, m) {
    // Kubus mit umlaufender Rampe und Science Dome
    box(ctx, m, -16, -24, 30, 24, '#eef2f5');
    ctx.save();
    ctx.beginPath();
    ctx.rect(-16 * m, -24 * m, 30 * m, 24 * m);
    ctx.clip();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4 * m;
    for (let k = -30; k < 30; k += 7) {
      ctx.beginPath();
      ctx.moveTo(-16 * m, (k + 6) * m);
      ctx.lineTo(14 * m, k * m);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(46,229,157,0.6)';
    ctx.lineWidth = 0.35 * m;
    for (let k = -30; k < 30; k += 7) {
      ctx.beginPath();
      ctx.moveTo(-16 * m, (k + 7) * m);
      ctx.lineTo(14 * m, (k + 1) * m);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = RAND;
    ctx.strokeRect(-16 * m, -24 * m, 30 * m, 24 * m);
    fenster(ctx, m, -14, -21, 5, 5, 3.4, 2, 5.6, 4.2, 'rgba(63,176,255,0.55)');
    ctx.beginPath();
    ctx.arc(20 * m, -6 * m, 8 * m, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#c9d6e3';
    ctx.fill();
    ctx.stroke();
    schild(ctx, m, 'experimenta', -4, '#2ee59d', '#1d1d24');
  },
  bollwerksturm(ctx, m) {
    box(ctx, m, -6, -24, 12, 24, '#c9b38f');
    ctx.save();
    ctx.strokeStyle = 'rgba(90,70,50,0.25)';
    for (let y = -21; y < -1; y += 3) {
      ctx.beginPath();
      ctx.moveTo(-6 * m, y * m);
      ctx.lineTo(6 * m, y * m);
      ctx.stroke();
    }
    ctx.restore();
    poly(ctx, m, [-7, -24, 7, -24, 0, -33], '#8f5a45');
    bogenFenster(ctx, m, -1.2, -19, 2.4, 3.6);
    bogenFenster(ctx, m, -1.2, -11, 2.4, 3.6);
    box(ctx, m, -1.8, -4, 3.6, 4, '#4a3b36');
  },
  kaethchenhaus(ctx, m) {
    box(ctx, m, -8, -18, 16, 18, '#e8d2a8');
    poly(ctx, m, [-9, -18, 9, -18, 0, -31], '#a5583f');
    fenster(ctx, m, -6, -15, 4, 3, 2, 2.6, 3.2, 4.4, '#3d4a63');
    // Erker
    poly(ctx, m, [3, -14, 10, -14, 10.5, -7, 9, -4, 4, -4, 2.5, -7], '#d9b98a');
    fenster(ctx, m, 4.2, -12.5, 2, 2, 1.8, 2.2, 3, 3.6, '#3d4a63');
    poly(ctx, m, [2.5, -14, 10.5, -14, 6.5, -18], '#a5583f');
    box(ctx, m, -6.5, -5, 3.4, 5, '#5a3e2e');
  },
  rathaus(ctx, m) {
    box(ctx, m, -22, -16, 44, 16, '#ead8b3');
    poly(ctx, m, [-23, -16, 23, -16, 19, -22, -19, -22], '#8f5a45');
    fenster(ctx, m, -20, -13.5, 9, 2, 2.2, 3, 4.6, 5.6, '#3d4a63');
    // Freitreppe
    poly(ctx, m, [-9, 0, 9, 0, 6, -4, -6, -4], '#cdbb98');
    // Kunstuhr
    box(ctx, m, -5, -27, 10, 11, '#c3a77e');
    poly(ctx, m, [-6, -27, 6, -27, 0, -32], '#8f5a45');
    ctx.beginPath();
    ctx.arc(0, -21.5 * m, 3.8 * m, 0, Math.PI * 2);
    ctx.fillStyle = '#2c4a8a';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -21.5 * m, 2.6 * m, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffc53d';
    ctx.lineWidth = Math.max(1, 0.35 * m);
    ctx.stroke();
    ctx.strokeStyle = RAND;
    ctx.lineWidth = Math.max(1, 0.15 * m);
    ctx.fillStyle = '#ffc53d';
    ctx.beginPath();
    ctx.arc(1.4 * m, -22.8 * m, 0.8 * m, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(-1.4 * m, -20.4 * m, 0.7 * m, 0, Math.PI * 2);
    ctx.fill();
  },
  kilianskirche(ctx, m) {
    // Kirchenschiff
    box(ctx, m, 2, -16, 24, 16, '#c99a7a');
    poly(ctx, m, [1, -16, 27, -16, 22, -26, 6, -26], '#7a4a3a');
    for (let x = 5; x < 25; x += 5) bogenFenster(ctx, m, x, -13, 2.4, 7, '#5d78a8');
    // Westturm, gestuft (Renaissance)
    box(ctx, m, -8, -30, 12, 30, '#c48f6e');
    box(ctx, m, -7, -38, 10, 8, '#b98463');
    box(ctx, m, -6, -45, 8, 7, '#ae7a5b');
    box(ctx, m, -5, -51, 6, 6, '#a47253');
    ctx.beginPath();
    ctx.arc(-2 * m, -51 * m, 3 * m, Math.PI, 0);
    ctx.fillStyle = '#6f8f80';
    ctx.fill();
    ctx.stroke();
    for (const [y, w] of [[-27, 3], [-36, 2.6], [-43, 2.2], [-49, 1.8]]) bogenFenster(ctx, m, -2 - w / 2, y, w, 4, '#3d4a63');
    // Männle
    box(ctx, m, -2.4, -57, 0.8, 3.2, '#ffc53d', false);
    ctx.beginPath();
    ctx.arc(-2 * m, -57.8 * m, 0.7 * m, 0, Math.PI * 2);
    ctx.fillStyle = '#ffc53d';
    ctx.fill();
    box(ctx, m, -1.4, -60, 0.2, 4.5, '#5a3e2e', false);
    poly(ctx, m, [-1.2, -60, 1.2, -59.2, -1.2, -58.4], '#ff4d6d', false);
    box(ctx, m, -3, -6, 4, 6, '#4a3b36');
  },
  deutschhof(ctx, m) {
    box(ctx, m, -24, -14, 48, 14, '#efe2c4');
    poly(ctx, m, [-25, -14, 25, -14, 21, -21, -21, -21], '#9a5c48');
    fenster(ctx, m, -22, -12, 11, 2, 2, 3, 4.1, 5.4, '#3d4a63');
    box(ctx, m, -4, -8, 8, 8, '#efe2c4');
    bogenFenster(ctx, m, -2.6, -7, 5.2, 7, '#5a3e2e');
    schild(ctx, m, 'MUSEEN', -18.4, '#5b3a8a', '#fff');
  },
  goetzenturm(ctx, m) {
    // Rundturm
    const w = 11;
    ctx.beginPath();
    ctx.rect((-w / 2) * m, -20 * m, w * m, 20 * m);
    const g = ctx.createLinearGradient((-w / 2) * m, 0, (w / 2) * m, 0);
    g.addColorStop(0, '#b79b78');
    g.addColorStop(0.5, '#d9c19d');
    g.addColorStop(1, '#a88c6a');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.stroke();
    for (let y = -18; y < -1; y += 3) {
      ctx.beginPath();
      ctx.moveTo((-w / 2) * m, y * m);
      ctx.quadraticCurveTo(0, (y + 1) * m, (w / 2) * m, y * m);
      ctx.strokeStyle = 'rgba(80,60,40,0.3)';
      ctx.stroke();
    }
    ctx.strokeStyle = RAND;
    poly(ctx, m, [-6.4, -20, 6.4, -20, 0, -31], '#7a4a3a');
    bogenFenster(ctx, m, -1, -16, 2, 3.4);
    bogenFenster(ctx, m, -1, -9, 2, 3.4);
  },
  hafenmarktturm(ctx, m) {
    box(ctx, m, -4.5, -30, 9, 30, '#c7a37e');
    for (const y of [-26, -18, -10]) bogenFenster(ctx, m, -1.4, y, 2.8, 5, '#3d4a63');
    poly(ctx, m, [-5, -30, 5, -30, 0, -44], '#6f8f80');
    poly(ctx, m, [-0.3, -44, 0.3, -44, 0.3, -47, -0.3, -47], '#ffc53d', false);
  },
  kunsthalle(ctx, m) {
    box(ctx, m, -16, -14, 32, 14, 'rgba(160,210,240,0.85)');
    for (let x = -16; x <= 16; x += 4) box(ctx, m, x, -14, 0.25, 14, '#e8eef3', false);
    box(ctx, m, -16, -14, 32, 1.2, '#e8eef3');
    const bilder = ['#ff6b35', '#ffc53d', '#9b8cff', '#2ee59d', '#ff4d6d'];
    bilder.forEach((f, i) => box(ctx, m, -13 + i * 5.6, -10, 3.4, 4, f));
    schild(ctx, m, 'KUNSTHALLE', -4, '#1d1d24', '#fff');
  },
  harmonie(ctx, m) {
    box(ctx, m, -24, -12, 48, 12, '#f2efe8');
    ctx.beginPath();
    ctx.moveTo(-25 * m, -12 * m);
    ctx.quadraticCurveTo(-12 * m, -20 * m, 0, -15 * m);
    ctx.quadraticCurveTo(12 * m, -10 * m, 25 * m, -17 * m);
    ctx.lineTo(25 * m, -12 * m);
    ctx.closePath();
    ctx.fillStyle = '#b9c4cf';
    ctx.fill();
    ctx.stroke();
    fenster(ctx, m, -22, -10, 15, 1, 2.2, 6, 3, 0, 'rgba(63,176,255,0.6)');
    schild(ctx, m, 'HARMONIE', -3.6, '#1f2a44', '#ffc53d');
  },
  stadtbahn(ctx, m) {
    // Wartehalle
    box(ctx, m, -14, -7, 0.5, 7, '#6d7480', false);
    box(ctx, m, -4, -7, 0.5, 7, '#6d7480', false);
    box(ctx, m, -15, -7.6, 12, 0.8, '#3d4450');
    box(ctx, m, -14, -6.6, 10, 5, 'rgba(160,210,240,0.5)');
    // Anzeige
    box(ctx, m, -9.5, -11, 6, 2.6, '#151320');
    ctx.fillStyle = '#ffb020';
    ctx.font = `700 ${Math.max(6, 1.4 * m)}px monospace`;
    ctx.fillText('S4  2 min', -9 * m, -9.2 * m);
    box(ctx, m, -6.8, -9, 0.4, 2, '#3d4450', false);
    // Bahn
    box(ctx, m, 0, -8, 22, 7, '#f4f1ea');
    box(ctx, m, 0, -8, 22, 1.4, '#e8a317');
    box(ctx, m, 0, -2.4, 22, 1, '#c0392b');
    fenster(ctx, m, 1.5, -6, 6, 1, 2.4, 2.6, 3.4, 0, '#3d5a80');
    ctx.beginPath();
    ctx.arc(3 * m, -0.6 * m, 1 * m, 0, Math.PI * 2);
    ctx.arc(19 * m, -0.6 * m, 1 * m, 0, Math.PI * 2);
    ctx.fillStyle = '#2b2b2b';
    ctx.fill();
  },
  theater(ctx, m) {
    box(ctx, m, -20, -14, 40, 14, '#e9e4da');
    box(ctx, m, -8, -24, 16, 10, '#d6cfc2');
    fenster(ctx, m, -18, -12, 9, 1, 3, 7, 4.2, 0, 'rgba(255,197,61,0.65)');
    box(ctx, m, -20, -14, 40, 1.4, '#b3262e');
    // Masken
    ctx.save();
    ctx.translate(0, -19 * m);
    for (const [dx, froh] of [[-2.2, true], [2.2, false]]) {
      ctx.beginPath();
      ctx.ellipse(dx * m, 0, 2 * m, 2.6 * m, 0, 0, Math.PI * 2);
      ctx.fillStyle = froh ? '#ffc53d' : '#9b8cff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dx * m, (froh ? 0.6 : 1.6) * m, 1 * m, froh ? 0.1 * Math.PI : 1.1 * Math.PI, froh ? 0.9 * Math.PI : 1.9 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();
    schild(ctx, m, 'THEATER', -5.8, '#b3262e', '#fff');
  },
  jjws(ctx, m, t = 0) {
    // Werkstatt-Leuchten hinter dem Gebäude
    const p = 0.5 + 0.5 * Math.sin(t * 2);
    ctx.save();
    ctx.globalAlpha = 0.2 + 0.2 * p;
    ctx.fillStyle = '#ffc53d';
    ctx.beginPath();
    ctx.ellipse(0, -12 * m, 34 * m, 18 * m, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    box(ctx, m, -26, -18, 52, 18, '#e6e9ee');
    box(ctx, m, -27, -19, 54, 1.4, '#5d6b7a');
    fenster(ctx, m, -24, -16, 12, 4, 2.6, 2.4, 4.2, 4, '#7aa6c8', 1);
    box(ctx, m, -4, -6, 8, 6, '#3d5a80');
    schild(ctx, m, 'JJWS', -22.6, '#ff6b35', '#1a0d05');
  },
};

// Wie hoch ein Wahrzeichen ungefähr ist (für Beschriftung und Leuchtsäule)
export const HOEHE = { hbf: 22, neckarbogen: 23, bildungscampus: 21, hagenbucher: 21, bruecke: 13, experimenta: 25, bollwerksturm: 34, kaethchenhaus: 32, rathaus: 33, kilianskirche: 61, deutschhof: 22, goetzenturm: 32, hafenmarktturm: 47, kunsthalle: 15, harmonie: 21, stadtbahn: 12, theater: 25, jjws: 24 };

export function zeichneWahrzeichen(ctx, id, sx, sy, m, { t = 0, grau = false } = {}) {
  const fn = WAHRZEICHEN[id];
  if (!fn) return;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = RAND;
  ctx.lineWidth = Math.max(1, 0.15 * m);
  // Bodenschatten
  ctx.fillStyle = 'rgba(40,30,60,0.22)';
  ctx.beginPath();
  ctx.ellipse(3 * m, 0.5 * m, 26 * m, 4 * m, 0, 0, Math.PI * 2);
  ctx.fill();
  if (grau) ctx.filter = 'saturate(0.25) brightness(0.92)';
  fn(ctx, m, t);
  ctx.restore();
}

/**
 * Bühnenbild einer Station (z. B. im Stationsfenster, wenn kein Foto da ist):
 * Himmel, Boden, das Wahrzeichen groß in der Mitte – offline in Dämmerung, grau und gestört,
 * befreit im Tageslicht.
 */
export function wahrzeichenBuehne(canvas, id, { befreit = false, t = 0 } = {}) {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(200, Math.round(r.width || 400));
  const h = Math.max(160, Math.round(r.height || 300));
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  // Himmel
  const himmel = ctx.createLinearGradient(0, 0, 0, h);
  if (befreit) {
    himmel.addColorStop(0, '#7cc4ff');
    himmel.addColorStop(0.75, '#d9efff');
  } else {
    himmel.addColorStop(0, '#1d1540');
    himmel.addColorStop(0.75, '#4b2d6b');
  }
  ctx.fillStyle = himmel;
  ctx.fillRect(0, 0, w, h);
  // Sonne bzw. Mond
  ctx.fillStyle = befreit ? 'rgba(255,230,140,0.9)' : 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.arc(w * 0.82, h * 0.18, Math.min(w, h) * 0.07, 0, Math.PI * 2);
  ctx.fill();
  // Boden
  // Hochformat: Boden höher, darunter ein Platz mit Pflasterfugen
  const boden = h * (h > w * 1.1 ? 0.62 : 0.84);
  ctx.fillStyle = befreit ? '#cfc6b4' : '#3a3150';
  ctx.fillRect(0, boden, w, h - boden);
  ctx.strokeStyle = befreit ? 'rgba(120,105,80,0.25)' : 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let y = boden + 14, k = 1; y < h; y += 10 + k * 5, k++) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(w / 2 + i * 26, boden);
    ctx.lineTo(w / 2 + i * 26 * 3.2, h);
    ctx.stroke();
  }
  ctx.fillStyle = befreit ? '#b9ae98' : '#2c2442';
  ctx.fillRect(0, boden, w, 3);
  // Wahrzeichen
  const m = Math.min((h * 0.7) / (HOEHE[id] || 25), (w * 0.8) / 56);
  zeichneWahrzeichen(ctx, id, w / 2, boden, m, { t, grau: !befreit });
  // Glitchs Störung darüber: Scanlines, verrutschte Farbstreifen, Pixelblöcke
  if (!befreit) {
    const zf = (n) => {
      const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    ctx.save();
    ctx.fillStyle = 'rgba(10,0,30,0.22)';
    for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
    const takt = Math.floor(t * 6);
    for (let k = 0; k < 7; k++) {
      const r1 = zf(takt * 3.1 + k * 7), r2 = zf(takt * 5.7 + k * 3);
      ctx.fillStyle = k % 2 ? 'rgba(47,230,255,0.35)' : 'rgba(255,60,176,0.4)';
      ctx.fillRect((r1 - 0.3) * w * 0.4, r2 * h, w * (0.4 + r1 * 0.6), 2 + r1 * 7);
    }
    const farben = ['#ff3cb0', '#2fe6ff', '#c13cff', '#ffffff'];
    for (let i = 0; i < 26; i++) {
      const r1 = zf(i * 1.37 + takt * 0.91), r2 = zf(i * 2.11 + takt * 1.3), r3 = zf(i * 3.3 + takt);
      const g = 3 + r3 * 9;
      ctx.globalAlpha = 0.35 + r3 * 0.5;
      ctx.fillStyle = farben[i % 4];
      ctx.fillRect(r1 * (w - g), r2 * (h - g), g, g);
    }
    ctx.restore();
  }
}
