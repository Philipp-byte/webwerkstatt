// Zeichnet die Stadt: der Boden (Flächen, Neckar, Straßen, Gleise, Gebäude mit Wänden und
// Schatten, Bäume) wird in Kacheln vorab gerendert und zwischengespeichert; bewegliche Dinge
// (Figuren, Bahnen, Wasserglitzern, Stationen) zeichnet stadt-view.js pro Bild darüber.

import { STRASSEN, zufall } from './welt.js';

export const FARBEN = {
  boden: '#ebe4d6',
  wasser: '#5fb2e6',
  wasserRand: '#3f93cc',
  flaeche: {
    platz: '#f3ecdf', park: '#a9d58c', wiese: '#bfe09d', wald: '#86bd70', spielplatz: '#e8d8a6', sport: '#a6d59a', gleisfeld: '#d4ccc0',
    parkplatz: '#d9d4cc', friedhof: '#b9d3a9', becken: '#86c7ea', bahnsteig: '#cbc3b6', weinberg: '#c9df9f', baustelle: '#ddd0b6',
  },
  // Dachfarben je Gebäudeart (siehe karte.json meta.gebaeudeArten)
  dach: ['#d98f6e', '#a9b6c6', '#c4a6d6', '#b9805f', '#a3a8ad', '#f0c56e', '#c9a77f', '#bbb4aa', '#d3a88f', '#c99067'],
  // Abwechslung je Gebäude: Ziegel in mehreren Tönen, Flachdächer in Grau-Blau
  ziegel: ['#d98f6e', '#cf7d5c', '#e2a07c', '#c46f55', '#d88a62', '#b9684f'],
  flach: ['#a9b6c6', '#9fb0c2', '#b4bfcc', '#a3aab4'],
};

// Welche Gebäudearten ein Satteldach bekommen (wohnen, kirche, sonstig, denkmal, schule, bahnhof)
const SATTEL = new Set([0, 3, 8, 9]);

export const WAND_FAKTOR = 0.3; // sichtbare Wandhöhe je Meter Gebäudehöhe
const TILE = 512; // Kachelgröße in Gerätepixeln

function farbeMisch(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

function dachFarbe(g) {
  if (g.art === 0) return FARBEN.ziegel[g.id % FARBEN.ziegel.length];
  if (g.art === 1 || g.art === 4) return FARBEN.flach[g.id % FARBEN.flach.length];
  return FARBEN.dach[g.art] || FARBEN.dach[8];
}

function pfad(ctx, c, geschlossen, ox, oy, z) {
  ctx.moveTo((c[0] - ox) * z, (c[1] - oy) * z);
  for (let i = 2; i < c.length; i += 2) ctx.lineTo((c[i] - ox) * z, (c[i + 1] - oy) * z);
  if (geschlossen) ctx.closePath();
}

/**
 * Rendert den Ausschnitt [ox, oy] … [ox + w/z, oy + h/z] (Meter) in ctx (Pixel, Maßstab z px/m).
 * Wird für Kacheln und für die Übersichtskarte benutzt.
 */
export function zeichneBoden(W, ctx, ox, oy, w, h, z, { details = true } = {}) {
  const x1 = ox + w / z, y1 = oy + h / z;
  ctx.fillStyle = FARBEN.boden;
  ctx.fillRect(0, 0, w, h);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Flächen (große zuerst, damit kleine obenauf liegen)
  const fl = [...W.r.flaechen.abfrage(ox - 5, oy - 5, x1 + 5, y1 + 5)].map((i) => W.flaechen[i]);
  fl.sort((a, b) => (b.bb[2] - b.bb[0]) * (b.bb[3] - b.bb[1]) - (a.bb[2] - a.bb[0]) * (a.bb[3] - a.bb[1]));
  for (const f of fl) {
    ctx.beginPath();
    pfad(ctx, f.c, true, ox, oy, z);
    ctx.fillStyle = FARBEN.flaeche[f.art] || '#ddd';
    ctx.fill();
    if (details && (f.art === 'park' || f.art === 'wiese' || f.art === 'wald' || f.art === 'friedhof')) {
      ctx.strokeStyle = 'rgba(70,120,50,0.22)';
      ctx.lineWidth = Math.max(1, 0.8 * z);
      ctx.stroke();
      // Grasbüschel und ein paar Blumen
      if (z >= 2 && (f.bb[2] - f.bb[0]) * (f.bb[3] - f.bb[1]) < 250000) {
        ctx.save();
        ctx.clip();
        const schritt = 6;
        const fx0 = Math.max(f.bb[0], ox - 2), fy0 = Math.max(f.bb[1], oy - 2), fx1 = Math.min(f.bb[2], x1 + 2), fy1 = Math.min(f.bb[3], y1 + 2);
        for (let gy = Math.floor(fy0 / schritt) * schritt; gy < fy1; gy += schritt)
          for (let gx = Math.floor(fx0 / schritt) * schritt; gx < fx1; gx += schritt) {
            const r = zufall(gx * 1.3 + gy * 0.71 + f.id);
            const qx = (gx + r * schritt - ox) * z, qy = (gy + zufall(gx - gy) * schritt - oy) * z;
            if (r > 0.93 && f.art !== 'wald') {
              ctx.fillStyle = ['#ffd84d', '#ff8fa3', '#ffffff', '#b38cff'][Math.floor(r * 1000) % 4];
              ctx.beginPath();
              ctx.arc(qx, qy, Math.max(1, 0.45 * z), 0, Math.PI * 2);
              ctx.fill();
            } else if (r > 0.6) {
              ctx.strokeStyle = 'rgba(60,110,45,0.35)';
              ctx.lineWidth = Math.max(0.8, 0.2 * z);
              ctx.beginPath();
              ctx.moveTo(qx - 0.4 * z, qy);
              ctx.lineTo(qx - 0.6 * z, qy - 0.9 * z);
              ctx.moveTo(qx, qy);
              ctx.lineTo(qx, qy - 1.1 * z);
              ctx.moveTo(qx + 0.4 * z, qy);
              ctx.lineTo(qx + 0.6 * z, qy - 0.9 * z);
              ctx.stroke();
            }
          }
        ctx.restore();
      }
    }
    if (details && f.art === 'parkplatz') {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = Math.max(0.8, 0.3 * z);
      ctx.stroke();
    }
  }

  // Wasser
  for (const id of W.r.wasser.abfrage(ox, oy, x1, y1)) {
    const wa = W.wasser[id];
    ctx.beginPath();
    for (const ring of wa.ringe) pfad(ctx, ring, true, ox, oy, z);
    ctx.fillStyle = FARBEN.wasser;
    ctx.fill('evenodd');
    ctx.strokeStyle = FARBEN.wasserRand;
    ctx.lineWidth = Math.max(1.5, 1.6 * z);
    ctx.stroke();
    if (details) {
      ctx.save();
      ctx.clip('evenodd');
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = Math.max(1, 3 * z);
      ctx.stroke();
      // kleine Wellen
      if (z >= 2) {
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = Math.max(1, 0.35 * z);
        const schritt = 9;
        for (let wy = Math.floor(oy / schritt) * schritt; wy < y1; wy += schritt)
          for (let wx = Math.floor(ox / schritt) * schritt; wx < x1; wx += schritt) {
            const r = zufall(wx * 0.37 + wy * 1.91);
            if (r < 0.55) continue;
            const qx = (wx + r * 6 - ox) * z, qy = (wy + zufall(wx + wy) * 6 - oy) * z;
            ctx.beginPath();
            ctx.moveTo(qx, qy);
            ctx.quadraticCurveTo(qx + 1.2 * z, qy - 0.8 * z, qx + 2.4 * z, qy);
            ctx.quadraticCurveTo(qx + 3.6 * z, qy + 0.8 * z, qx + 4.8 * z, qy);
            ctx.stroke();
          }
      }
      ctx.restore();
    }
  }

  // Straßen: erst Ränder, dann Belag; Brücken obenauf mit Schatten
  const st = [...W.r.strassen.abfrage(ox - 10, oy - 10, x1 + 10, y1 + 10)].map((i) => W.strassen[i]).filter((s) => !(s.flags & 2));
  st.sort((a, b) => (a.flags & 1) - (b.flags & 1) || b.klasse - a.klasse);
  const ebenen = [st.filter((s) => !(s.flags & 1)), st.filter((s) => s.flags & 1)];
  for (const ebene of ebenen) {
    const bruecke = ebene[0] && ebene[0].flags & 1;
    if (bruecke && details) {
      for (const s of ebene) {
        ctx.beginPath();
        pfad(ctx, s.c, false, ox - 1.6, oy - 2.2, z);
        ctx.strokeStyle = 'rgba(20,40,70,0.28)';
        ctx.lineWidth = (STRASSEN[s.klasse][0] + 2) * z;
        ctx.stroke();
      }
    }
    for (const s of ebene) {
      const [b, , rand] = STRASSEN[s.klasse];
      ctx.beginPath();
      pfad(ctx, s.c, false, ox, oy, z);
      ctx.strokeStyle = bruecke ? '#7d7468' : rand;
      ctx.lineWidth = (b + (bruecke ? 2.4 : 1.2)) * z;
      ctx.stroke();
    }
    for (const s of ebene) {
      const [b, belag] = STRASSEN[s.klasse];
      ctx.beginPath();
      pfad(ctx, s.c, false, ox, oy, z);
      ctx.strokeStyle = belag;
      ctx.lineWidth = b * z;
      ctx.stroke();
      if (!details) continue;
      if (s.klasse <= 2 && !(s.flags & 4)) {
        ctx.setLineDash([3 * z, 4 * z]);
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = Math.max(0.8, 0.25 * z);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (s.flags & 8) {
        ctx.setLineDash([0.4 * z, 0.6 * z]);
        ctx.strokeStyle = 'rgba(120,100,80,0.45)';
        ctx.lineWidth = b * z * 0.9;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  // Gleise
  for (const id of W.r.gleise.abfrage(ox - 5, oy - 5, x1 + 5, y1 + 5)) {
    const g = W.gleise[id];
    ctx.beginPath();
    pfad(ctx, g.c, false, ox, oy, z);
    if (g.art === 0) {
      ctx.strokeStyle = '#a59c90';
      ctx.lineWidth = 3.2 * z;
      ctx.stroke();
      if (details) {
        ctx.setLineDash([0.35 * z, 0.65 * z]);
        ctx.strokeStyle = '#7d6a55';
        ctx.lineWidth = 2.6 * z;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = '#5d5953';
      ctx.lineWidth = Math.max(0.7, 0.25 * z);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(70,64,60,0.55)';
      ctx.lineWidth = Math.max(0.8, 1.6 * z);
      ctx.stroke();
      ctx.strokeStyle = FARBEN.boden;
      ctx.lineWidth = Math.max(0.4, 0.9 * z);
      ctx.globalAlpha = 0.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // Gebäude: Schatten, Wände, Dächer (von Norden nach Süden)
  const gb = [...W.r.gebaeude.abfrage(ox - 10, oy - 10, x1 + 10, y1 + 40)].map((i) => W.gebaeude[i]);
  gb.sort((a, b) => a.bb[3] - b.bb[3]);
  if (details) {
    ctx.save();
    ctx.fillStyle = 'rgba(48,38,70,0.2)';
    for (const g of gb) {
      const dx = g.h * 0.22, dy = g.h * 0.12;
      ctx.beginPath();
      pfad(ctx, g.c, true, ox - dx, oy - dy, z);
      ctx.fill();
    }
    ctx.restore();
  }
  for (const g of gb) {
    const dach = dachFarbe(g);
    const hoch = details ? g.h * WAND_FAKTOR : 0;
    const c = g.c;
    if (hoch > 0.2) {
      // Umlaufsinn, damit wir wissen, welche Wand nach Süden (zum Betrachter) zeigt
      let flaeche = 0;
      for (let i = 0, n = c.length; i < n; i += 2) {
        const j = (i + 2) % n;
        flaeche += c[i] * c[j + 1] - c[j] * c[i + 1];
      }
      const sinn = flaeche > 0 ? 1 : -1;
      const fenster = z >= 2.4 && g.h >= 5;
      // Wände: jede Kante als Viereck zwischen Grund- und Dachlinie
      for (let i = 0, n = c.length; i < n; i += 2) {
        const j = (i + 2) % n;
        const ax = (c[i] - ox) * z, ay = (c[i + 1] - oy) * z, bx = (c[j] - ox) * z, by = (c[j + 1] - oy) * z;
        if (by < ay - 0.01 && Math.abs(bx - ax) < 0.01) continue;
        const kx = bx - ax;
        const hell = kx > 0 ? -0.18 : -0.32;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.lineTo(bx, by - hoch * z);
        ctx.lineTo(ax, ay - hoch * z);
        ctx.closePath();
        ctx.fillStyle = farbeMisch(dach, hell);
        ctx.fill();
        // Fenster nur an Wänden, die zum Betrachter zeigen (Außennormale nach Süden)
        const ny = -(c[j] - c[i]) * sinn; // y-Anteil der Außennormalen (bis auf Länge)
        if (!fenster || ny <= 0.2) continue;
        const lang = Math.hypot(c[j] - c[i], c[j + 1] - c[i + 1]);
        const spalten = Math.floor(lang / 3.4), reihen = Math.max(1, Math.round(g.h / 3.4));
        if (!spalten || spalten * reihen > 160) continue;
        ctx.fillStyle = g.art === 1 || g.art === 4 ? 'rgba(60,85,120,0.55)' : 'rgba(255,246,220,0.5)';
        const wh = hoch * z;
        for (let sp = 0; sp < spalten; sp++) {
          const t0 = (sp + 0.3) / spalten, t1 = (sp + 0.7) / spalten;
          for (let re = 0; re < reihen; re++) {
            const v0 = ((re + 0.28) / reihen) * wh, v1 = ((re + 0.68) / reihen) * wh;
            const px0 = ax + (bx - ax) * t0, py0 = ay + (by - ay) * t0, px1 = ax + (bx - ax) * t1, py1 = ay + (by - ay) * t1;
            ctx.beginPath();
            ctx.moveTo(px0, py0 - v0);
            ctx.lineTo(px1, py1 - v0);
            ctx.lineTo(px1, py1 - v1);
            ctx.lineTo(px0, py0 - v1);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    }
    ctx.beginPath();
    pfad(ctx, c, true, ox, oy + hoch, z);
    ctx.fillStyle = dach;
    ctx.fill();
    if (details) {
      const [bx0, by0, bx1, by1] = g.bb;
      const bw = bx1 - bx0, bh = by1 - by0;
      ctx.save();
      ctx.clip();
      if (SATTEL.has(g.art) && Math.min(bw, bh) < 26) {
        // Satteldach: First entlang der langen Seite, eine Hälfte im Schatten
        ctx.fillStyle = 'rgba(70,25,10,0.16)';
        if (bw >= bh) {
          const my = ((by0 + by1) / 2 - oy - hoch) * z;
          ctx.fillRect((bx0 - ox) * z - 2, my, bw * z + 4, (bh / 2) * z + 2);
          ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          ctx.lineWidth = Math.max(0.8, 0.35 * z);
          ctx.beginPath();
          ctx.moveTo((bx0 - ox) * z, my);
          ctx.lineTo((bx1 - ox) * z, my);
          ctx.stroke();
        } else {
          const mx = ((bx0 + bx1) / 2 - ox) * z;
          ctx.fillRect(mx, (by0 - oy - hoch) * z - 2, (bw / 2) * z + 2, bh * z + 4);
          ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          ctx.lineWidth = Math.max(0.8, 0.35 * z);
          ctx.beginPath();
          ctx.moveTo(mx, (by0 - oy - hoch) * z);
          ctx.lineTo(mx, (by1 - oy - hoch) * z);
          ctx.stroke();
        }
        // Ziegelreihen
        if (z >= 3) {
          ctx.strokeStyle = 'rgba(90,40,20,0.12)';
          ctx.lineWidth = Math.max(0.6, 0.12 * z);
          ctx.beginPath();
          if (bw >= bh) for (let x = bx0 + 1; x < bx1; x += 1.2) (ctx.moveTo((x - ox) * z, (by0 - oy - hoch) * z), ctx.lineTo((x - ox) * z, (by1 - oy - hoch) * z));
          else for (let y = by0 + 1; y < by1; y += 1.2) (ctx.moveTo((bx0 - ox) * z, (y - oy - hoch) * z), ctx.lineTo((bx1 - ox) * z, (y - oy - hoch) * z));
          ctx.stroke();
        }
      } else if (bw * bh > 120) {
        // Flachdach: Attika als helle Kante, dazu Lüftungskästen
        ctx.strokeStyle = 'rgba(255,255,255,0.32)';
        ctx.lineWidth = Math.max(1.2, 1.4 * z);
        ctx.stroke();
        const n = Math.min(6, Math.floor((bw * bh) / 300));
        for (let k = 0; k < n; k++) {
          const rx = bx0 + 3 + zufall(g.id * 3 + k) * Math.max(1, bw - 8), ry = by0 + 3 + zufall(g.id * 7 + k) * Math.max(1, bh - 8);
          const gr = 1.6 + zufall(g.id + k * 11) * 2;
          ctx.fillStyle = 'rgba(40,50,70,0.22)';
          ctx.fillRect((rx - ox + 0.5) * z, (ry - oy - hoch + 0.5) * z, gr * z, gr * z);
          ctx.fillStyle = farbeMisch(dach, 0.25);
          ctx.fillRect((rx - ox) * z, (ry - oy - hoch) * z, gr * z, gr * z);
        }
      }
      ctx.restore();
      ctx.beginPath();
      pfad(ctx, c, true, ox, oy + hoch, z);
      ctx.strokeStyle = farbeMisch(dach, -0.35);
      ctx.lineWidth = Math.max(0.6, 0.18 * z);
      ctx.stroke();
    }
  }

  // Bäume
  if (details) {
    const ids = [...W.r.baeume.abfrage(ox - 8, oy - 8, x1 + 8, y1 + 12)].sort((a, b) => W.baeume[a * 2 + 1] - W.baeume[b * 2 + 1]);
    for (const i of ids) {
      const x = W.baeume[i * 2], y = W.baeume[i * 2 + 1];
      const r = 2.6 + zufall(i) * 2.2;
      const gruen = ['#5f9e4a', '#6aab52', '#579346', '#73b35a'][i % 4];
      const px = (x - ox) * z, py = (y - oy) * z;
      ctx.fillStyle = 'rgba(40,60,30,0.25)';
      ctx.beginPath();
      ctx.ellipse(px + r * 0.5 * z, py + r * 0.3 * z, r * z, r * 0.7 * z, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = gruen;
      ctx.beginPath();
      ctx.arc(px, py - r * 0.5 * z, r * z, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,80,30,0.45)';
      ctx.lineWidth = Math.max(0.8, 0.22 * z);
      ctx.stroke();
      ctx.fillStyle = 'rgba(30,70,25,0.18)';
      ctx.beginPath();
      ctx.arc(px + r * 0.25 * z, py - r * 0.25 * z, r * 0.7 * z, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(px - r * 0.35 * z, py - r * 0.85 * z, r * 0.5 * z, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/* ------------------------------------------------------------------ Kachel-Cache */

export class KachelCache {
  constructor(W, max = 90) {
    this.W = W;
    this.max = max;
    this.kacheln = new Map();
  }
  // z: Gerätepixel je Meter
  hole(tx, ty, z) {
    const k = `${z}:${tx}:${ty}`;
    const t = this.kacheln.get(k);
    if (t) {
      this.kacheln.delete(k);
      this.kacheln.set(k, t);
    }
    return t || null;
  }
  baue(tx, ty, z) {
    const k = `${z}:${tx}:${ty}`;
    const cv = document.createElement('canvas');
    cv.width = cv.height = TILE;
    const ctx = cv.getContext('2d');
    const m = TILE / z;
    zeichneBoden(this.W, ctx, tx * m, ty * m, TILE, TILE, z);
    this.kacheln.set(k, cv);
    while (this.kacheln.size > this.max) this.kacheln.delete(this.kacheln.keys().next().value);
    return cv;
  }
  static get TILE() {
    return TILE;
  }
}

/* ------------------------------------------------------------------ Übersichtskarte */

export function baueUebersicht(W, pxBreite) {
  const z = pxBreite / W.breite;
  const cv = document.createElement('canvas');
  cv.width = Math.round(W.breite * z);
  cv.height = Math.round(W.hoehe * z);
  const ctx = cv.getContext('2d');
  zeichneBoden(W, ctx, 0, 0, cv.width, cv.height, z, { details: false });
  return { canvas: cv, z };
}
