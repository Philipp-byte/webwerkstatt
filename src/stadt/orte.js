// Echte Orte in der Stadt: Schilder mit Symbol an den Gebäuden (Café, Bäckerei, Apotheke,
// Schule, Kirche …) und Straßennamen – beides aus OpenStreetMap (public/heilbronn/poi.json,
// gebaut von scripts/heilbronn/poi-bauen.py). So erkennt man Heilbronn auch im Kleinen wieder.

import { gebaeudeBei } from './welt.js';
import { WAND_FAKTOR } from './render.js';

// Schildfarben je Gruppe (Magenta bleibt Glitch vorbehalten)
export const GRUPPEN = {
  essen: { farbe: '#f0862a', name: 'Essen und Trinken' },
  laden: { farbe: '#2f8fe0', name: 'Einkaufen' },
  dienst: { farbe: '#1fa66a', name: 'Dienste' },
  bildung: { farbe: '#e0a815', name: 'Bildung' },
  kultur: { farbe: '#7c5cf0', name: 'Kultur und Freizeit' },
};
// Was bei wenig Platz zuerst gezeigt wird
const RANG = { kultur: 0, bildung: 1, dienst: 2, essen: 3, laden: 4 };
const EMOJI_FONT = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';

let ladePromise = null;
export function ladeOrte() {
  if (!ladePromise)
    ladePromise = fetch(new URL('heilbronn/poi.json', document.baseURI))
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
  return ladePromise;
}

export function baueOrte(W, roh) {
  if (!roh) return null;
  const E = W.meta.einheit;
  const arten = roh.arten.map(([key, icon, gruppe, name]) => ({ key, icon, gruppe, name, farbe: GRUPPEN[gruppe]?.farbe || '#667' }));
  const punkte = roh.punkte.map(([x, y, a, name = '']) => {
    const mx = x * E, my = y * E;
    const g = gebaeudeBei(W, mx, my);
    const art = arten[a];
    return { x: mx, y: my, dach: g ? g.h * WAND_FAKTOR : 0, art, name, rang: RANG[art.gruppe] ?? 5, key: `${art.key}@${Math.round(mx)}:${Math.round(my)}` };
  });
  // Wichtiges zuerst: Kultur/Bildung vor Läden, Benanntes vor Unbenanntem
  punkte.sort((p, q) => p.rang - q.rang || (q.name ? 1 : 0) - (p.name ? 1 : 0));
  const strassen = roh.strassen.map(([x, y, w, k, name]) => ({ x: x * E, y: y * E, w, k, name }));

  // Schild als vorgezeichnetes Bild je Symbol, Farbe und Größe
  const sprites = new Map();
  function sprite(art, r) {
    const key = `${art.icon}|${art.farbe}|${r}`;
    let cv = sprites.get(key);
    if (cv) return cv;
    cv = document.createElement('canvas');
    const b = Math.ceil(r * 2 + 8), h = Math.ceil(r * 2 + r * 0.7 + 8);
    cv.width = b;
    cv.height = h;
    const c = cv.getContext('2d');
    const cx = b / 2, cy = r + 4;
    c.fillStyle = 'rgba(20,15,40,0.3)';
    c.beginPath();
    c.ellipse(cx, h - 3, r * 0.45, r * 0.16, 0, 0, Math.PI * 2);
    c.fill();
    // Nadel
    c.fillStyle = art.farbe;
    c.beginPath();
    c.moveTo(cx - r * 0.42, cy + r * 0.75);
    c.lineTo(cx, h - 3);
    c.lineTo(cx + r * 0.42, cy + r * 0.75);
    c.fill();
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = Math.max(1.5, r * 0.16);
    c.strokeStyle = '#ffffff';
    c.stroke();
    c.font = `${Math.round(r * 1.12)}px ${EMOJI_FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText(art.icon, cx, cy + r * 0.06);
    sprites.set(key, cv);
    return cv;
  }

  let gezeichnet = []; // [sx, sy, r, punkt] des letzten Bildes – für das Antippen

  /**
   * Straßennamen (vor den Figuren). kz = Kamerazoom in CSS-Pixeln je Meter.
   */
  function zeichneStrassen(ctx, { welt2bild, kz, dpr, breite, hoehe }) {
    if (kz < 1.7) return;
    const belegt = [];
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const s of strassen) {
      if (s.k > 2 && kz < 2.8) continue;
      if (s.k > 3 && kz < 3.6) continue;
      const [px, py] = welt2bild(s.x, s.y);
      if (px < -150 || py < -40 || px > breite + 150 || py > hoehe + 40) continue;
      if (belegt.some(([bx, by]) => Math.abs(bx - px) < 140 * dpr && Math.abs(by - py) < 26 * dpr)) continue;
      belegt.push([px, py]);
      const fs = (s.k <= 2 ? 12.5 : 11) * dpr;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(s.w);
      ctx.font = `700 ${fs}px 'Atkinson Hyperlegible', sans-serif`;
      ctx.strokeStyle = 'rgba(255,253,247,0.9)';
      ctx.lineWidth = 3.6 * dpr;
      ctx.strokeText(s.name, 0, 0);
      ctx.fillStyle = s.k <= 2 ? '#4a4157' : '#6b6377';
      ctx.fillText(s.name, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Schilder an den Gebäuden. Bei wenig Zoom nur das Wichtigste, Namen erst aus der Nähe.
   */
  function zeichnePunkte(ctx, { welt2bild, kz, dpr, breite, hoehe, besucht = null }) {
    gezeichnet = [];
    if (kz < 1.5) return;
    const maxRang = kz < 2.2 ? 1 : kz < 3.2 ? 3 : 9;
    const r = Math.round(Math.max(8.5 * dpr, Math.min(13 * dpr, kz * dpr * 2.3)));
    const namen = kz >= 4.4;
    const zelle = r * 2.3;
    const belegt = new Set();
    const frei = (x0, y0, x1, y1) => {
      for (let gx = Math.floor(x0 / zelle); gx <= Math.floor(x1 / zelle); gx++) for (let gy = Math.floor(y0 / zelle); gy <= Math.floor(y1 / zelle); gy++) if (belegt.has(gx * 4096 + gy)) return false;
      return true;
    };
    const belege = (x0, y0, x1, y1) => {
      for (let gx = Math.floor(x0 / zelle); gx <= Math.floor(x1 / zelle); gx++) for (let gy = Math.floor(y0 / zelle); gy <= Math.floor(y1 / zelle); gy++) belegt.add(gx * 4096 + gy);
    };
    ctx.save();
    ctx.font = `700 ${10.5 * dpr}px 'Atkinson Hyperlegible', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.lineJoin = 'round';
    for (const p of punkte) {
      if (p.rang > maxRang || (!p.name && kz < 3.2)) continue;
      const [px, py] = welt2bild(p.x, p.y - p.dach);
      if (px < -30 || py < -30 || px > breite + 30 || py > hoehe + 60) continue;
      const cx = px, cy = py - r * 1.75; // Mitte des Schilds
      if (!frei(cx - r, cy - r, cx + r, cy + r)) continue;
      belege(cx - r, cy - r, cx + r, cy + r);
      const bild = sprite(p.art, r);
      ctx.drawImage(bild, px - bild.width / 2, py - bild.height + 3);
      gezeichnet.push([cx, cy, r, p]);
      // Schon im Orte-Album? Dann ein goldener Haken am Schild
      if (besucht?.(p)) {
        const hx = cx + r * 0.78, hy = cy - r * 0.72, hr = Math.max(4.5 * dpr, r * 0.42);
        ctx.fillStyle = '#ffc53d';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath();
        ctx.arc(hx, hy, hr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#3a2600';
        ctx.lineWidth = Math.max(1.4 * dpr, hr * 0.32);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hx - hr * 0.45, hy + hr * 0.02);
        ctx.lineTo(hx - hr * 0.1, hy + hr * 0.38);
        ctx.lineTo(hx + hr * 0.48, hy - hr * 0.35);
        ctx.stroke();
        ctx.lineCap = 'butt';
      }
      if (namen && p.name) {
        const text = p.name.length > 26 ? `${p.name.slice(0, 25)}…` : p.name;
        const w = ctx.measureText(text).width;
        const ly = py + 3 * dpr;
        if (!frei(px - w / 2, ly, px + w / 2, ly + 12 * dpr)) continue;
        belege(px - w / 2, ly, px + w / 2, ly + 12 * dpr);
        ctx.strokeStyle = 'rgba(255,253,247,0.92)';
        ctx.lineWidth = 3.2 * dpr;
        ctx.strokeText(text, px, ly);
        ctx.fillStyle = '#2b2440';
        ctx.fillText(text, px, ly);
      }
    }
    ctx.restore();
  }

  // Welches Schild liegt unter dem Finger? (Bildkoordinaten in Gerätepixeln)
  function treffer(sx, sy) {
    for (let i = gezeichnet.length - 1; i >= 0; i--) {
      const [cx, cy, r, p] = gezeichnet[i];
      if (Math.hypot(cx - sx, cy - sy) < r * 1.25) return p;
    }
    return null;
  }

  return { punkte, strassen, arten, zeichneStrassen, zeichnePunkte, treffer };
}
