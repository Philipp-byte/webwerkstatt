// Zeichnet die Stadt: der Boden (Flächen, Neckar, Straßen, Gleise, Gebäude mit Wänden und
// Schatten, Bäume) wird in Kacheln vorab gerendert und zwischengespeichert; bewegliche Dinge
// (Figuren, Bahnen, Wasserglitzern, Stationen) zeichnet stadt-view.js pro Bild darüber.

import { STRASSEN, zufall } from './welt.js';

export const FARBEN = {
  boden: '#e7e0d2',
  wasser: '#6fb8e3',
  wasserRand: '#4f9fd0',
  flaeche: {
    platz: '#f1eadc', park: '#b4d99a', wiese: '#c3e0a6', wald: '#8dc17a', spielplatz: '#e8d8a6', sport: '#a6d59a', gleisfeld: '#d4ccc0',
    parkplatz: '#d9d4cc', friedhof: '#b9d3a9', becken: '#86c7ea', bahnsteig: '#cbc3b6', weinberg: '#c9df9f', baustelle: '#ddd0b6',
  },
  // Dachfarben je Gebäudeart (siehe karte.json meta.gebaeudeArten)
  dach: ['#d98f6e', '#a9b6c6', '#c4a6d6', '#b9805f', '#a3a8ad', '#f0c56e', '#c9a77f', '#bbb4aa', '#d3a88f', '#c99067'],
};

export const WAND_FAKTOR = 0.3; // sichtbare Wandhöhe je Meter Gebäudehöhe
const TILE = 512; // Kachelgröße in Gerätepixeln

function farbeMisch(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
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
    if (details && (f.art === 'park' || f.art === 'wiese' || f.art === 'wald')) {
      ctx.strokeStyle = 'rgba(70,120,50,0.22)';
      ctx.lineWidth = Math.max(1, 0.8 * z);
      ctx.stroke();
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
    const dach = FARBEN.dach[g.art] || FARBEN.dach[8];
    const hoch = details ? g.h * WAND_FAKTOR : 0;
    const c = g.c;
    if (hoch > 0.2) {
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
      }
    }
    ctx.beginPath();
    pfad(ctx, c, true, ox, oy + hoch, z);
    ctx.fillStyle = dach;
    ctx.fill();
    if (details) {
      ctx.strokeStyle = farbeMisch(dach, -0.35);
      ctx.lineWidth = Math.max(0.6, 0.18 * z);
      ctx.stroke();
      // Dachkante hell
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = Math.max(1, 0.9 * z);
      ctx.stroke();
      ctx.restore();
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
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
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
