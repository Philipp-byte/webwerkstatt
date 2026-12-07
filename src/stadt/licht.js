// Tageszeit in der Stadt: Heilbronn folgt der echten Uhr. Abends färbt sich das Licht warm,
// nachts wird es dunkel – dann leuchten Straßenlaternen, Scheinwerfer, Stationen und Robbys
// Lampe. Laternenmasten stehen auch tagsüber an den Straßen (aus der Nähe sichtbar).
// Testen: localStorage „webwerkstatt2.uhrzeit“ auf eine Stunde setzen (z. B. 22 oder 19.5).

import { gesperrt } from './welt.js';

const ABSTAND = 40; // Meter zwischen zwei Laternen
const UHR_KEY = 'webwerkstatt2.uhrzeit';

export function baueLicht(W) {
  // Laternen entlang der Straßen und Fußgängerzonen, abwechselnd links und rechts
  const lat = [];
  for (const s of W.strassen) {
    if (s.flags & 10 || (s.klasse > 4 && s.klasse !== 6)) continue;
    const c = s.c;
    let rest = ABSTAND * 0.5;
    let seite = 1;
    const breite = s.klasse <= 1 ? 7 : s.klasse <= 3 ? 5.5 : 4;
    for (let i = 2; i < c.length; i += 2) {
      const ax = c[i - 2], ay = c[i - 1], bx = c[i], by = c[i + 1];
      const l = Math.hypot(bx - ax, by - ay);
      if (l < 0.01) continue;
      let d = rest;
      while (d < l) {
        const f = d / l;
        const nx = -(by - ay) / l, ny = (bx - ax) / l;
        const x = ax + (bx - ax) * f + nx * breite * seite, y = ay + (by - ay) * f + ny * breite * seite;
        if (!gesperrt(W, x, y)) lat.push(x, y);
        seite = -seite;
        d += ABSTAND;
      }
      rest = d - l;
    }
  }
  const laternen = Float32Array.from(lat);

  // 0 = heller Tag, 1 = tiefe Nacht; dazu ein Farbton für Morgen und Abend
  function tageszeit() {
    let h;
    try {
      const fest = parseFloat(localStorage.getItem(UHR_KEY));
      if (!Number.isNaN(fest)) h = fest;
    } catch {
      /* egal */
    }
    if (h === undefined) {
      const d = new Date();
      h = d.getHours() + d.getMinutes() / 60;
    }
    const rampe = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
    // Abend: ab 17:30 golden, 19:00–21:00 dunkel werdend; Morgen: 6:00–7:30 hell werdend
    const dunkel = h >= 12 ? rampe(19, 21, h) : 1 - rampe(6, 7.5, h);
    const gold = h >= 12 ? rampe(17.5, 19, h) * (1 - rampe(20, 21.5, h)) : rampe(5.5, 6.5, h) * (1 - rampe(7, 8, h));
    return { dunkel, gold, h };
  }

  // Laternenmasten als tiefensortierte Dinge
  function dinge(v, t, push, dunkel) {
    if (v.kz < 3.2) return;
    const { welt2bild, z, dpr } = v;
    for (let i = 0; i < laternen.length; i += 2) {
      const x = laternen[i], y = laternen[i + 1];
      if (x < v.x0 - 10 || x > v.x1 + 10 || y < v.y0 - 5 || y > v.y1 + 40) continue;
      push({
        y,
        zeichne: (ctx) => {
          const [px, py] = welt2bild(x, y);
          const h = 9 * z;
          ctx.fillStyle = 'rgba(25,20,45,0.22)';
          ctx.beginPath();
          ctx.ellipse(px, py, 1 * z, 0.4 * z, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#4a4560';
          ctx.lineWidth = Math.max(1.5 * dpr, 0.35 * z);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px, py - h);
          ctx.stroke();
          ctx.fillStyle = dunkel > 0.2 ? '#fff1b8' : '#d9d4e6';
          ctx.strokeStyle = '#4a4560';
          ctx.lineWidth = Math.max(1, 0.2 * z);
          ctx.beginPath();
          ctx.ellipse(px, py - h, 1.1 * z, 0.75 * z, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        },
      });
    }
  }

  // Nachtschicht: dunkle Ebene mit ausgeschnittenen Lichtkegeln, darüber warmes Leuchten.
  // quellen: [{ x, y, r (m), stark (0..1), farbe? ('r,g,b'), hoch? (m über Boden) }]
  let ebene = null;
  // Weicher Lichtkreis je Farbe, einmal vorgezeichnet (viel schneller als ein Verlauf je Lampe)
  const sprites = new Map();
  function sprite(farbe) {
    let c = sprites.get(farbe);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    v.addColorStop(0, `rgba(${farbe},1)`);
    v.addColorStop(0.55, `rgba(${farbe},0.55)`);
    v.addColorStop(1, `rgba(${farbe},0)`);
    g.fillStyle = v;
    g.fillRect(0, 0, 64, 64);
    sprites.set(farbe, c);
    return c;
  }
  function zeichneNacht(ctx, v, t, { dunkel, gold }, quellen) {
    const { welt2bild, z, breite, hoehe } = v;
    if (gold > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = `rgba(255,168,112,${0.42 * gold})`;
      ctx.fillRect(0, 0, breite, hoehe);
      ctx.restore();
    }
    if (dunkel < 0.02 || !breite || !hoehe) return; // Karte unsichtbar (0 Pixel): nichts zu beleuchten
    if (!ebene) ebene = document.createElement('canvas');
    if (ebene.width !== breite || ebene.height !== hoehe) {
      ebene.width = breite;
      ebene.height = hoehe;
    }
    const n = ebene.getContext('2d');
    n.globalCompositeOperation = 'source-over';
    n.clearRect(0, 0, breite, hoehe);
    n.fillStyle = `rgba(14,12,44,${0.68 * dunkel})`;
    n.fillRect(0, 0, breite, hoehe);
    n.globalCompositeOperation = 'destination-out';
    const alle = [...quellen];
    for (let i = 0; i < laternen.length; i += 2) {
      const x = laternen[i], y = laternen[i + 1];
      if (x < v.x0 - 20 || x > v.x1 + 20 || y < v.y0 - 20 || y > v.y1 + 20) continue;
      alle.push({ x, y, r: 12, stark: 0.62, farbe: '255,186,100', lampe: true });
    }
    for (const q of alle) {
      const [px, py] = welt2bild(q.x, q.y);
      const r = q.r * z;
      if (px < -r || py < -r || px > breite + r || py > hoehe + r) continue;
      n.globalAlpha = q.stark;
      n.drawImage(sprite('0,0,0'), px - r, py - r * 0.7, r * 2, r * 1.4);
    }
    n.globalAlpha = 1;
    ctx.drawImage(ebene, 0, 0);
    // farbiges Leuchten obendrauf
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const q of alle) {
      if (!q.farbe) continue;
      const [px, py] = welt2bild(q.x, q.y);
      const r = q.r * z * 0.75;
      if (px < -r || py < -r - 12 * z || px > breite + r || py > hoehe + r) continue;
      ctx.globalAlpha = 0.16 * dunkel;
      ctx.drawImage(sprite(q.farbe), px - r, py - r * 0.7, r * 2, r * 1.4);
      if (q.lampe && v.kz >= 3.2) {
        // Lampenkopf strahlt
        const ly = py - 9 * z, lr = 3.2 * z;
        ctx.globalAlpha = 0.9 * dunkel;
        ctx.drawImage(sprite('255,236,180'), px - lr, ly - lr, lr * 2, lr * 2);
      }
    }
    ctx.restore();
    void t;
  }

  return { laternen, tageszeit, dinge, zeichneNacht };
}
