// Wasser in der Stadt: Ausflugsschiffe auf dem Neckar, das eigene Boot und Hilfen für das Ufer.
// Wer ohne Boot ins Wasser läuft, geht unter (siehe stadt-view.js) und taucht an einem anderen
// Ufer wieder auf. Maße sind – wie bei den Figuren – comichaft größer als in echt.

import { imWasser, aufBruecke, gesperrt, zufall } from './welt.js';

const SCHIFF_L = 40;
const SCHIFF_B = 10;
const SCHIFF_NAMEN = ['Neckarperle', 'Käthchen', 'Kiliansstern'];

// Liegt in der Nähe Wasser? Liefert den nächsten Wasserpunkt (ohne Brücken) oder null.
export function wasserBei(W, x, y, r = 8) {
  let best = null, bd = 1e9;
  for (let k = 0; k < 16; k++) {
    const w = (k / 16) * Math.PI * 2;
    for (let d = 2; d <= r; d += 2) {
      const px = x + Math.cos(w) * d, py = y + Math.sin(w) * d;
      if (imWasser(W, px, py) && !aufBruecke(W, px, py)) {
        if (d < bd) {
          bd = d;
          best = [px, py];
        }
        break;
      }
    }
  }
  return best;
}

// Begehbares Land in der Nähe (z. B. zum Aussteigen) oder null
export function landBei(W, x, y, r = 9) {
  let best = null, bd = 1e9;
  for (let k = 0; k < 16; k++) {
    const w = (k / 16) * Math.PI * 2;
    for (let d = 2; d <= r; d += 1.5) {
      const px = x + Math.cos(w) * d, py = y + Math.sin(w) * d;
      if (!gesperrt(W, px, py)) {
        if (d < bd) {
          bd = d;
          best = [px, py];
        }
        break;
      }
    }
  }
  return best;
}

// Uferstelle in 25–80 m Entfernung: begehbar und direkt am Wasser (zum Wiederauftauchen)
export function anderesUfer(W, x, y, saat = 1) {
  const kandidaten = [];
  for (let k = 0; k < 24; k++) {
    const w = (k / 24) * Math.PI * 2 + zufall(saat) * 0.3;
    for (let d = 25; d <= 80; d += 5) {
      const px = x + Math.cos(w) * d, py = y + Math.sin(w) * d;
      if (gesperrt(W, px, py)) continue;
      if (wasserBei(W, px, py, 7)) kandidaten.push([px, py]);
      break;
    }
  }
  if (!kandidaten.length) return null;
  return kandidaten[Math.floor(zufall(saat * 3.7) * kandidaten.length)];
}

export function baueSchiffe(W, startpunkte, { sound } = {}) {
  const schiffe = [];
  // Passt der ganze Rumpf (40 × 10 m) an diese Stelle? Bug, Heck und beide Seiten im Wasser
  function rumpfFrei(x, y, w) {
    const c = Math.cos(w), sn = Math.sin(w);
    for (const [l, q] of [[0, 0], [19, 0], [-19, 0], [10, 4.5], [10, -4.5], [-10, 4.5], [-10, -4.5]]) {
      if (!imWasser(W, x + c * l - sn * q, y + sn * l + c * q)) return false;
    }
    return true;
  }
  startpunkte.forEach(([x, y], i) => {
    const p = wasserBei(W, x, y, 60);
    if (!p) return;
    // Offenes Wasser in der Nähe suchen, wo der ganze Rumpf hineinpasst (Startpunkt liegt oft am Ufer)
    let platz = null;
    for (let rad = 0; rad <= 160 && !platz; rad += 8) {
      for (let a = 0; a < 24 && !platz; a++) {
        const x2 = p[0] + Math.cos((a / 24) * 6.28) * rad, y2 = p[1] + Math.sin((a / 24) * 6.28) * rad;
        for (let k = 0; k < 8; k++) {
          const w2 = zufall(i * 5.1) * 6.28 + (k * Math.PI) / 4;
          if (rumpfFrei(x2, y2, w2)) {
            platz = [x2, y2, w2];
            break;
          }
        }
      }
    }
    const [x0, y0, w0] = platz || [p[0], p[1], zufall(i * 5.1) * 6.28];
    schiffe.push({ x: x0, y: y0, w: w0, v: 0, name: SCHIFF_NAMEN[i % SCHIFF_NAMEN.length], spur: [], horn: 0, rauch: [] });
  });

  // Freie Strecke in Richtung w (in Metern, bis max)
  function frei(x, y, w, max) {
    const c = Math.cos(w), sn = Math.sin(w);
    for (let d = 6; d <= max; d += 6) {
      const px = x + c * d, py = y + sn * d;
      // auch links und rechts vom Kurs muss Platz sein (Rumpfbreite plus Abstand zum Ufer)
      if (!imWasser(W, px, py) || !imWasser(W, px - sn * 7, py + c * 7) || !imWasser(W, px + sn * 7, py - c * 7)) return d - 6;
    }
    return max;
  }

  function update(dt, t, spieler) {
    for (const s of schiffe) {
      // Kurs halten, solange voraus Wasser ist; sonst in die freieste Richtung drehen
      const vorne = frei(s.x, s.y, s.w, 70);
      let ziel = s.w;
      if (vorne < 70) {
        let bestW = s.w, bestD = -1;
        for (let k = -9; k <= 9; k++) {
          const w = s.w + k * 0.17;
          const d = frei(s.x, s.y, w, 90) - Math.abs(k) * 0.8;
          if (d > bestD) {
            bestD = d;
            bestW = w;
          }
        }
        ziel = bestD < 10 ? s.w + Math.PI * 0.5 : bestW;
      }
      let dw = ziel - s.w;
      while (dw > Math.PI) dw -= Math.PI * 2;
      while (dw < -Math.PI) dw += Math.PI * 2;
      s.w += Math.max(-0.35 * dt, Math.min(0.35 * dt, dw));
      const sollV = vorne < 20 ? 1.5 : 5;
      s.v += Math.max(-2 * dt, Math.min(1 * dt, sollV - s.v));
      const nx = s.x + Math.cos(s.w) * s.v * dt, ny = s.y + Math.sin(s.w) * s.v * dt;
      if (rumpfFrei(nx, ny, s.w) || (!rumpfFrei(s.x, s.y, s.w) && imWasser(W, nx, ny))) {
        s.x = nx;
        s.y = ny;
      } else {
        // festgefahren: auf der Stelle drehen, aber nur, wenn das Heck dabei frei bleibt
        const w2 = s.w + 0.8 * dt;
        if (rumpfFrei(s.x, s.y, w2) || !rumpfFrei(s.x, s.y, s.w)) s.w = w2;
        else s.w -= 0.8 * dt;
        s.v *= 0.5;
      }
      const l = s.spur[s.spur.length - 1];
      if (!l || Math.hypot(l[0] - s.x, l[1] - s.y) > 3) {
        s.spur.push([s.x, s.y, s.w, t]);
        if (s.spur.length > 30) s.spur.shift();
      }
      // Rauch aus dem Schornstein
      if (zufall(t * 17 + s.x) < dt * 3) s.rauch.push({ x: s.x - Math.cos(s.w) * 6, y: s.y - Math.sin(s.w) * 6, ab: t });
      while (s.rauch.length && t - s.rauch[0].ab > 3) s.rauch.shift();
      // Tuten, wenn man in die Nähe kommt
      if (spieler && t > s.horn && Math.hypot(spieler.x - s.x, spieler.y - s.y) < 70) {
        s.horn = t + 45;
        sound?.horn?.();
      }
    }
  }

  function zeichneBoden(ctx, v, t) {
    const { welt2bild, z } = v;
    // Kielwasser: weiße, sich verbreiternde Bögen hinter dem Schiff
    for (const s of schiffe) {
      if (s.x < v.x0 - 120 || s.x > v.x1 + 120 || s.y < v.y0 - 120 || s.y > v.y1 + 120) continue;
      ctx.save();
      for (const [x, y, w, t0] of s.spur) {
        const alter = t - t0;
        if (alter > 9) continue;
        const [px, py] = welt2bild(x - Math.cos(w) * SCHIFF_L * 0.45, y - Math.sin(w) * SCHIFF_L * 0.45);
        const br = (SCHIFF_B * 0.5 + alter * 2.2) * z;
        ctx.globalAlpha = Math.max(0, 0.5 - alter / 18);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1, 0.5 * z);
        ctx.translate(px, py);
        ctx.rotate(w);
        ctx.beginPath();
        ctx.moveTo(-1.5 * z, -br);
        ctx.lineTo(0, -br * 0.8);
        ctx.moveTo(-1.5 * z, br);
        ctx.lineTo(0, br * 0.8);
        ctx.stroke();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      ctx.restore();
    }
  }

  function dinge(v, t, push) {
    for (const s of schiffe) {
      if (s.x < v.x0 - 40 || s.x > v.x1 + 40 || s.y < v.y0 - 40 || s.y > v.y1 + 60) continue;
      push({ y: s.y, zeichne: (ctx) => zeichneSchiff(ctx, s, v, t) });
    }
  }

  function zeichneSchiff(ctx, s, v, t) {
    const { welt2bild, z, dpr } = v;
    const [px, py] = welt2bild(s.x, s.y);
    const L = SCHIFF_L * z, B = SCHIFF_B * z;
    const unterBruecke = aufBruecke(W, s.x, s.y);
    ctx.save();
    if (unterBruecke) ctx.globalAlpha = 0.3;
    const schaukel = Math.sin(t * 1.3 + s.x) * 0.25 * z;
    const rumpf = (c, ox = 0, oy = 0, sk = 1) => {
      c.beginPath();
      c.moveTo((-L / 2) * sk + ox, (-B / 2) * sk + oy);
      c.lineTo((L / 2 - B * 0.9) * sk + ox, (-B / 2) * sk + oy);
      c.quadraticCurveTo((L / 2) * sk + ox, oy, (L / 2 - B * 0.9) * sk + ox, (B / 2) * sk + oy);
      c.lineTo((-L / 2) * sk + ox, (B / 2) * sk + oy);
      c.quadraticCurveTo((-L / 2 - B * 0.15) * sk + ox, oy, (-L / 2) * sk + ox, (-B / 2) * sk + oy);
      c.closePath();
    };
    // Schatten im Wasser
    ctx.translate(px + 0.8 * z, py + 1 * z);
    ctx.rotate(s.w);
    ctx.fillStyle = 'rgba(20,40,80,0.28)';
    rumpf(ctx);
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Bordwand (dunkelblau) und Deck (weiß), leicht erhöht
    ctx.translate(px, py + schaukel);
    ctx.rotate(s.w);
    ctx.fillStyle = '#1d3f73';
    rumpf(ctx);
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const hub = 2.2 * z;
    ctx.translate(px, py - hub + schaukel);
    ctx.rotate(s.w);
    ctx.fillStyle = '#f7f7f2';
    rumpf(ctx);
    ctx.fill();
    ctx.strokeStyle = '#2f8fe0';
    ctx.lineWidth = Math.max(1.5, 0.6 * z);
    rumpf(ctx, 0, 0, 0.93);
    ctx.stroke();
    // Aufbau mit Fensterreihen
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(px, py - hub * 2.4 + schaukel);
    ctx.rotate(s.w);
    const al = L * 0.62, ab = B * 0.62, ax = -L * 0.08;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#8a97a8';
    ctx.lineWidth = Math.max(1, 0.25 * z);
    ctx.beginPath();
    ctx.roundRect(ax - al / 2, -ab / 2, al, ab, ab * 0.3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3a6ea8';
    const fenster = 9;
    for (let i = 0; i < fenster; i++) {
      const fx = ax - al / 2 + (al / fenster) * (i + 0.2);
      ctx.fillRect(fx, -ab / 2 + 0.35 * z, (al / fenster) * 0.6, 0.9 * z);
      ctx.fillRect(fx, ab / 2 - 1.25 * z, (al / fenster) * 0.6, 0.9 * z);
    }
    // Sonnendeck: Bänke
    ctx.fillStyle = '#c96f3b';
    for (let i = 0; i < 4; i++) ctx.fillRect(ax - al * 0.35 + i * al * 0.2, -ab * 0.15, al * 0.08, ab * 0.3);
    // Schornstein
    ctx.fillStyle = '#e94f37';
    ctx.beginPath();
    ctx.arc(-L * 0.18, 0, 1.4 * z, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath();
    ctx.arc(-L * 0.18, 0, 0.7 * z, 0, Math.PI * 2);
    ctx.fill();
    // Flagge am Heck
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-L / 2 - 0.2 * z, -0.15 * z, 0.4 * z, 0.3 * z);
    const wehen = Math.sin(t * 6 + s.x) * 0.6 * z;
    ctx.fillStyle = '#e94f37';
    ctx.beginPath();
    ctx.moveTo(-L / 2, 0);
    ctx.lineTo(-L / 2 - 3 * z, -0.8 * z + wehen);
    ctx.lineTo(-L / 2 - 3 * z, 0.8 * z + wehen);
    ctx.closePath();
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Name am Rumpf
    if (v.kz >= 2.6) {
      ctx.font = `800 ${Math.max(9 * dpr, 1.6 * z)}px 'Atkinson Hyperlegible', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1d3f73';
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3 * dpr;
      const ny = py + B * 0.75 + schaukel;
      ctx.strokeText(`MS ${s.name}`, px, ny);
      ctx.fillText(`MS ${s.name}`, px, ny);
    }
    // Rauchwölkchen
    for (const r of s.rauch) {
      const a = (t - r.ab) / 3;
      const [rx, ry] = welt2bild(r.x + a * 4, r.y + a * 2);
      ctx.globalAlpha = (unterBruecke ? 0.3 : 1) * (0.45 * (1 - a));
      ctx.fillStyle = '#cfd3dc';
      ctx.beginPath();
      ctx.arc(rx, ry - hub * 3 - a * 10 * z, (1 + a * 3) * z, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return { schiffe, update, zeichneBoden, dinge };
}

// Das eigene Boot (Motorboot) unter der Spielfigur. w = Fahrtrichtung, z = Pixel je Meter.
export function zeichneBoot(ctx, px, py, w, z, t, faehrt) {
  const L = 11 * z, B = 5 * z;
  const schaukel = Math.sin(t * 2.4) * 0.3 * z;
  ctx.save();
  // Bugwelle
  if (faehrt) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = Math.max(1, 0.35 * z);
    ctx.translate(px, py);
    ctx.rotate(w);
    for (let i = 0; i < 3; i++) {
      const f = (t * 1.5 + i / 3) % 1;
      ctx.globalAlpha = 1 - f;
      ctx.beginPath();
      ctx.moveTo(L * 0.45 - f * L * 1.2, -B * (0.55 + f * 0.9));
      ctx.lineTo(L * 0.5 - f * L * 1.2 + 0.3 * L, 0);
      ctx.lineTo(L * 0.45 - f * L * 1.2, B * (0.55 + f * 0.9));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  const form = () => {
    ctx.beginPath();
    ctx.moveTo(-L / 2, -B / 2);
    ctx.lineTo(L / 2 - B * 0.6, -B / 2);
    ctx.quadraticCurveTo(L / 2 + B * 0.2, 0, L / 2 - B * 0.6, B / 2);
    ctx.lineTo(-L / 2, B / 2);
    ctx.closePath();
  };
  ctx.translate(px, py + schaukel);
  ctx.rotate(w);
  ctx.fillStyle = 'rgba(20,40,80,0.3)';
  ctx.save();
  ctx.translate(0.6 * z, 0.8 * z);
  form();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#c2410c';
  form();
  ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(px, py - 1.1 * z + schaukel);
  ctx.rotate(w);
  ctx.fillStyle = '#ff7a2a';
  form();
  ctx.fill();
  ctx.fillStyle = '#fff3e6';
  ctx.beginPath();
  ctx.roundRect(-L * 0.38, -B * 0.32, L * 0.62, B * 0.64, B * 0.2);
  ctx.fill();
  // Windschutzscheibe und Motor
  ctx.fillStyle = 'rgba(120,180,230,0.8)';
  ctx.fillRect(L * 0.18, -B * 0.3, 0.5 * z, B * 0.6);
  ctx.fillStyle = '#2b2b3a';
  ctx.fillRect(-L / 2 - 0.9 * z, -0.7 * z, 1.1 * z, 1.4 * z);
  ctx.restore();
}
