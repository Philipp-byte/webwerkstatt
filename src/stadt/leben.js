// Leben in der Stadt: Autos auf den echten Straßen, Entenfamilien auf dem Neckar, Tauben auf
// den Fußwegen (sie fliegen auf, wenn man ihnen zu nahe kommt) und ziehende Wolkenschatten.
// Alles entsteht nur in der Nähe der Spielfigur und verschwindet wieder, wenn sie weiterzieht.
// Maße sind – wie die Figuren – bewusst comichaft größer als in echt.

import { imWasser, aufBruecke, gesperrt, zufall } from './welt.js';
import { drawAvatar, passant } from './avatar.js';

const AUTO_LAENGE = 8.2;
const AUTO_BREITE = 3.7;
const AUTO_FARBEN = ['#e94f37', '#2f8fe0', '#f6c445', '#ffffff', '#3c3c4a', '#1fa66a', '#9aa3ad', '#7c5cf0', '#f0862a', '#c7d3dd'];

export function baueLeben(W, { sound } = {}) {
  /* ---------------------------------------------------------------- Straßengraph für Autos */
  const strasse = { xs: [], ys: [], nb: [] };
  {
    const idx = new Map();
    const knoten = (x, y) => {
      const k = Math.round(x * 2) * 100000 + Math.round(y * 2);
      let i = idx.get(k);
      if (i === undefined) {
        i = strasse.xs.length;
        idx.set(k, i);
        strasse.xs.push(x);
        strasse.ys.push(y);
        strasse.nb.push([]);
      }
      return i;
    };
    for (const s of W.strassen) {
      if (s.klasse > 3 || s.flags & 6) continue; // nur Fahrstraßen, keine Tunnel und Fußwege
      let v = knoten(s.c[0], s.c[1]);
      for (let i = 2; i < s.c.length; i += 2) {
        const n = knoten(s.c[i], s.c[i + 1]);
        if (n !== v) {
          strasse.nb[v].push(n);
          strasse.nb[n].push(v);
        }
        v = n;
      }
    }
  }

  // Fußwege und Plätze: dort picken die Tauben
  const fuss = [];
  for (const s of W.strassen) {
    if (!(s.flags & 4) || s.flags & 10) continue;
    for (let i = 0; i < s.c.length; i += 2) fuss.push(s.c[i], s.c[i + 1]);
  }

  // Zufälliger Punkt aus einer Liste, der im Ring [rMin, rMax] um (x, y) liegt
  function imRing(xs, ys, n, x, y, rMin, rMax, saat) {
    for (let v = 0; v < 60; v++) {
      const i = Math.floor(zufall(saat + v * 7.31) * n);
      const d = Math.hypot(xs(i) - x, ys(i) - y);
      if (d >= rMin && d <= rMax) return i;
    }
    return -1;
  }

  /* ---------------------------------------------------------------- Autos */
  const autos = [];
  let saat = 1;
  function neuesAuto(sx, sy, nah) {
    const n = strasse.xs.length;
    if (n < 20) return null;
    const k = imRing((i) => strasse.xs[i], (i) => strasse.ys[i], n, sx, sy, nah ? 25 : 130, nah ? 150 : 190, saat++ * 3.7);
    if (k < 0 || !strasse.nb[k].length) return null;
    const nach = strasse.nb[k][Math.floor(zufall(saat * 1.3) * strasse.nb[k].length)];
    const w = Math.atan2(strasse.ys[nach] - strasse.ys[k], strasse.xs[nach] - strasse.xs[k]);
    return {
      von: k, nach, x: strasse.xs[k], y: strasse.ys[k], w,
      vmax: 8 + zufall(saat * 2.1) * 4, v: 0,
      farbe: AUTO_FARBEN[Math.floor(zufall(saat * 5.9) * AUTO_FARBEN.length)],
      lang: zufall(saat * 8.3) < 0.12, // ab und zu ein Lieferwagen
      hupe: 0, steht: 0,
    };
  }
  function autoWeiter(a) {
    const nb = strasse.nb[a.nach].filter((n) => n !== a.von);
    const liste = nb.length ? nb : strasse.nb[a.nach];
    a.von = a.nach;
    a.nach = liste[Math.floor(zufall(a.von * 2.3 + saat++) * liste.length)] ?? a.von;
  }

  /* ---------------------------------------------------------------- Radfahrer */
  // Fahren am rechten Straßenrand (3,4 m neben der Mitte), klingeln, wenn jemand im Weg steht
  const radler = [];
  const RAD_SPUR = 3.4;
  function neuerRadler(sx, sy, nah) {
    const n = strasse.xs.length;
    if (n < 20) return null;
    const k = imRing((i) => strasse.xs[i], (i) => strasse.ys[i], n, sx, sy, nah ? 20 : 120, nah ? 140 : 180, saat++ * 5.1);
    if (k < 0 || !strasse.nb[k].length) return null;
    const nach = strasse.nb[k][Math.floor(zufall(saat * 1.7) * strasse.nb[k].length)];
    return {
      von: k, nach, x: strasse.xs[k], y: strasse.ys[k], w: Math.atan2(strasse.ys[nach] - strasse.ys[k], strasse.xs[nach] - strasse.xs[k]),
      vmax: 4.2 + zufall(saat * 2.9) * 1.8, v: 0, tritt: 0, klingel: 0, steht: 0,
      cfg: passant(Math.floor(zufall(saat * 3.3) * 9999) + 17), farbe: AUTO_FARBEN[Math.floor(zufall(saat * 4.7) * AUTO_FARBEN.length)],
    };
  }

  /* ---------------------------------------------------------------- Enten */
  const enten = [];
  function neueEntenfamilie(sx, sy) {
    for (let v = 0; v < 40; v++) {
      const a = zufall(saat++ * 4.1) * Math.PI * 2;
      const r = 30 + zufall(saat++ * 2.9) * 110;
      const x = sx + Math.cos(a) * r, y = sy + Math.sin(a) * r;
      if (!imWasser(W, x, y) || aufBruecke(W, x, y)) continue;
      const kinder = 2 + Math.floor(zufall(saat++) * 3);
      return { x, y, w: zufall(saat++) * 6.28, spur: [], kinder, quak: 0, paddel: zufall(saat++) * 6 };
    }
    return null;
  }

  /* ---------------------------------------------------------------- Tauben */
  const schwaerme = [];
  let taubenPause = 0;
  function neuerSchwarm(sx, sy) {
    const n = fuss.length / 2;
    if (n < 10) return null;
    const i = imRing((j) => fuss[j * 2], (j) => fuss[j * 2 + 1], n, sx, sy, 22, 110, saat++ * 1.9);
    if (i < 0) return null;
    const cx = fuss[i * 2], cy = fuss[i * 2 + 1];
    const tauben = [];
    const anzahl = 4 + Math.floor(zufall(saat++) * 5);
    for (let k = 0; k < anzahl; k++) {
      const x = cx + (zufall(saat++) - 0.5) * 7, y = cy + (zufall(saat++) - 0.5) * 5;
      if (gesperrt(W, x, y)) continue;
      tauben.push({ x, y, h: 0, vx: 0, vy: 0, vh: 0, dir: zufall(saat++) < 0.5 ? -1 : 1, pick: zufall(saat++) * 5, farbe: zufall(saat++) < 0.2 ? '#d9d4cc' : '#8d8f9c' });
    }
    return tauben.length ? { cx, cy, tauben, flug: false } : null;
  }

  /* ---------------------------------------------------------------- Update */
  function update(dt, t, spieler, weitere = []) {
    const sx = spieler.x, sy = spieler.y;
    // Autos: 12 in der Nähe, wer zu weit weg ist, taucht anderswo neu auf
    while (autos.length < 12) {
      const a = neuesAuto(sx, sy, autos.length < 8 && t < 1);
      if (!a) break;
      autos.push(a);
    }
    // Radfahrer: 6 in der Nähe
    while (radler.length < 6) {
      const r = neuerRadler(sx, sy, t < 1);
      if (!r) break;
      radler.push(r);
    }
    for (let i = 0; i < radler.length; i++) {
      const r = radler[i];
      if (Math.hypot(r.x - sx, r.y - sy) > 220) {
        radler[i] = neuerRadler(sx, sy, false) || r;
        continue;
      }
      const dx = strasse.xs[r.nach] - r.x, dy = strasse.ys[r.nach] - r.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.5) {
        autoWeiter(r);
        continue;
      }
      const hx = dx / d, hy = dy / d;
      let frei = 99;
      const pruefe = (ox, oy, rad) => {
        const rx = ox - r.x, ry = oy - r.y;
        const vor = rx * hx + ry * hy;
        if (vor <= 0 || vor > 9) return;
        if (Math.abs(-rx * hy + ry * hx - RAD_SPUR) < rad) frei = Math.min(frei, vor);
      };
      pruefe(sx, sy, 2.4);
      for (const p of weitere) pruefe(p.x, p.y, 1.8);
      for (const b of radler) if (b !== r && Math.cos(b.w - r.w) > 0.3) pruefe(b.x, b.y, 1.2);
      const ziel = frei < 4 ? 0 : frei < 9 ? r.vmax * ((frei - 4) / 5) : r.vmax;
      r.v += Math.max(-9 * dt, Math.min(2.5 * dt, ziel - r.v));
      if (r.v < 0.3) {
        r.steht += dt;
        if (r.steht > 0.6 && t > r.klingel && Math.hypot(sx - r.x, sy - r.y) < 10) {
          r.klingel = t + 6;
          r.klingelAb = t;
          sound?.klingel?.();
        }
      } else r.steht = 0;
      const st = Math.min(d, r.v * dt);
      r.x += hx * st;
      r.y += hy * st;
      r.tritt += r.v * dt * 1.6;
      let dw = Math.atan2(hy, hx) - r.w;
      while (dw > Math.PI) dw -= Math.PI * 2;
      while (dw < -Math.PI) dw += Math.PI * 2;
      r.w += dw * Math.min(1, dt * 8);
    }
    for (let i = 0; i < autos.length; i++) {
      const a = autos[i];
      if (Math.hypot(a.x - sx, a.y - sy) > 230) {
        autos[i] = neuesAuto(sx, sy, false) || a;
        continue;
      }
      const zx = strasse.xs[a.nach], zy = strasse.ys[a.nach];
      const dx = zx - a.x, dy = zy - a.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.5) {
        autoWeiter(a);
        continue;
      }
      const hx = dx / d, hy = dy / d;
      // Steht jemand (Spielfigur, Passant, anderes Auto) vor dem Auto? Dann bremsen.
      let frei = 99;
      const pruefe = (ox, oy, rad) => {
        const rx = ox - a.x, ry = oy - a.y;
        const vor = rx * hx + ry * hy;
        if (vor <= 0 || vor > 16) return;
        const quer = Math.abs(-rx * hy + ry * hx - 1.7); // eigene Fahrspur liegt 1,7 m rechts
        if (quer < rad) frei = Math.min(frei, vor);
      };
      pruefe(sx, sy, 3.2);
      for (const p of weitere) pruefe(p.x, p.y, 2.6);
      for (const r of radler) if (Math.cos(r.w - a.w) > 0.3) pruefe(r.x - Math.sin(r.w) * (RAD_SPUR - 1.7), r.y + Math.cos(r.w) * (RAD_SPUR - 1.7), 1.6);
      for (const b of autos) {
        if (b === a) continue;
        if (Math.cos(b.w - a.w) < 0.3) continue;
        pruefe(b.x, b.y, 2.2);
      }
      const ziel = frei < 9 ? 0 : frei < 16 ? a.vmax * ((frei - 9) / 7) : a.vmax;
      a.v += Math.max(-14 * dt, Math.min(5 * dt, ziel - a.v));
      if (a.v < 0.2) {
        a.steht += dt;
        // Hupen, wenn die Spielfigur länger im Weg steht
        if (a.steht > 1.6 && t > a.hupe && Math.hypot(sx - a.x, sy - a.y) < 14) {
          a.hupe = t + 9;
          sound?.hupe?.();
        }
      } else a.steht = 0;
      const s = Math.min(d, a.v * dt);
      a.x += hx * s;
      a.y += hy * s;
      // Lenkrad: Winkel weich nachziehen
      let dw = Math.atan2(hy, hx) - a.w;
      while (dw > Math.PI) dw -= Math.PI * 2;
      while (dw < -Math.PI) dw += Math.PI * 2;
      a.w += dw * Math.min(1, dt * 6);
    }

    // Enten: bis zu drei Familien, falls Wasser in der Nähe ist
    if (enten.length < 3 && zufall(t * 3.3) < 0.08) {
      const e = neueEntenfamilie(sx, sy);
      if (e) enten.push(e);
    }
    for (let i = enten.length - 1; i >= 0; i--) {
      const e = enten[i];
      if (Math.hypot(e.x - sx, e.y - sy) > 260) {
        enten.splice(i, 1);
        continue;
      }
      e.w += (zufall(Math.floor(t * 0.7) + i * 13) - 0.5) * dt * 1.2;
      const nah = Math.hypot(e.x - sx, e.y - sy);
      // Vor der Figur ein Stück wegpaddeln
      if (nah < 12) e.w += Math.sin(Math.atan2(e.y - sy, e.x - sx) - e.w) * dt * 3;
      const v = nah < 12 ? 2.6 : 1.1;
      const nx = e.x + Math.cos(e.w) * v * dt, ny = e.y + Math.sin(e.w) * v * dt;
      const vorne = [e.x + Math.cos(e.w) * 4, e.y + Math.sin(e.w) * 4];
      if (imWasser(W, vorne[0], vorne[1])) {
        e.x = nx;
        e.y = ny;
      } else e.w += Math.PI * 0.6 * dt * 3;
      e.paddel += dt * (v * 4);
      const l = e.spur[e.spur.length - 1];
      if (!l || Math.hypot(l[0] - e.x, l[1] - e.y) > 0.6) {
        e.spur.push([e.x, e.y, e.w]);
        if (e.spur.length > 40) e.spur.shift();
      }
      if (nah < 18 && t > e.quak) {
        e.quak = t + 14 + zufall(t) * 10;
        sound?.quak?.();
      }
    }

    // Tauben: zwei Schwärme in der Nähe
    taubenPause -= dt;
    if (schwaerme.length < 2 && taubenPause <= 0) {
      const s = neuerSchwarm(sx, sy);
      if (s) schwaerme.push(s);
      taubenPause = 1.5;
    }
    for (let i = schwaerme.length - 1; i >= 0; i--) {
      const s = schwaerme[i];
      if (Math.hypot(s.cx - sx, s.cy - sy) > 200) {
        schwaerme.splice(i, 1);
        continue;
      }
      let schreck = false;
      for (const tb of s.tauben) {
        if (tb.h === 0 && Math.hypot(tb.x - sx, tb.y - sy) < 7) schreck = true;
        for (const a of autos) if (tb.h === 0 && Math.hypot(tb.x - a.x, tb.y - a.y) < 5 && a.v > 1) schreck = true;
      }
      if (schreck && !s.flug) {
        s.flug = true;
        sound?.flatter?.();
        for (const tb of s.tauben) {
          const w = Math.atan2(tb.y - sy, tb.x - sx) + (zufall(tb.x * 9) - 0.5) * 1.4;
          const v = 9 + zufall(tb.y * 7) * 6;
          tb.vx = Math.cos(w) * v;
          tb.vy = Math.sin(w) * v;
          tb.vh = 7 + zufall(tb.x + tb.y) * 5;
          tb.dir = tb.vx < 0 ? -1 : 1;
        }
      }
      if (s.flug) {
        let alleWeg = true;
        for (const tb of s.tauben) {
          tb.x += tb.vx * dt;
          tb.y += tb.vy * dt;
          tb.h += tb.vh * dt;
          if (tb.h < 45) alleWeg = false;
        }
        if (alleWeg) {
          schwaerme.splice(i, 1);
          taubenPause = 6;
        }
      } else {
        for (const tb of s.tauben) {
          tb.pick += dt;
          // ab und zu ein paar Trippelschritte
          if (zufall(Math.floor(tb.pick * 1.3) + tb.x) < 0.02) {
            const nx = tb.x + tb.dir * 0.8;
            if (!gesperrt(W, nx, tb.y) && Math.hypot(nx - s.cx, tb.y - s.cy) < 6) tb.x = nx;
            else tb.dir = -tb.dir;
          }
        }
      }
    }
  }

  /* ---------------------------------------------------------------- Zeichnen */
  function sichtbar(x, y, v, rand = 12) {
    return x > v.x0 - rand && x < v.x1 + rand && y > v.y0 - rand && y < v.y1 + rand * 2;
  }

  // Flaches auf dem Wasser und dem Boden (vor den Figuren)
  function zeichneBoden(ctx, v, t) {
    const { welt2bild, z } = v;
    // Enten mit Kielwasser
    for (const e of enten) {
      if (!sichtbar(e.x, e.y, v, 20)) continue;
      const glieder = [[e.x, e.y, e.w, 1]];
      for (let k = 1; k <= e.kinder; k++) {
        const p = e.spur[e.spur.length - 1 - k * 6];
        if (p) glieder.push([p[0], p[1], p[2], 0.55]);
      }
      for (const [x, y, w, gr] of glieder) {
        if (aufBruecke(W, x, y)) continue;
        const [px, py] = welt2bild(x, y);
        // Kielwasser: zwei Bögen
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(w);
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = Math.max(1, 0.18 * z);
        for (let r = 0; r < 2; r++) {
          const f = ((e.paddel * 0.25 + r * 0.5) % 1);
          ctx.globalAlpha = 1 - f;
          ctx.beginPath();
          ctx.arc(-1.2 * gr * z, 0, (0.9 + f * 2.2) * gr * z, Math.PI * 0.65, Math.PI * 1.35);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        // Körper
        const L = 3.8 * gr * z, B = 1.9 * gr * z;
        ctx.fillStyle = 'rgba(20,40,70,0.22)';
        ctx.beginPath();
        ctx.ellipse(0.2 * z, 0.35 * z, L * 0.55, B * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = gr < 1 ? '#f2cf4a' : '#9a7350';
        ctx.beginPath();
        ctx.ellipse(0, 0, L * 0.5, B * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        if (gr === 1) {
          // Flügel
          ctx.fillStyle = '#6f5640';
          ctx.beginPath();
          ctx.ellipse(-0.15 * z, 0, L * 0.3, B * 0.32, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-0.1 * z, -B * 0.34, 0.35 * z, B * 0.68);
        }
        // Kopf und Schnabel
        ctx.fillStyle = gr < 1 ? '#e8b92c' : '#2c7a4b';
        ctx.beginPath();
        ctx.arc(L * 0.42, 0, B * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0a020';
        ctx.beginPath();
        ctx.ellipse(L * 0.42 + B * 0.42, 0, B * 0.22, B * 0.13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Autos und Tauben: tiefensortiert zwischen den Figuren
  function dinge(v, t, push) {
    const { welt2bild, z } = v;
    for (const a of autos) {
      if (!sichtbar(a.x, a.y, v, 15)) continue;
      // Rechts fahren: 1,7 m neben der Straßenmitte
      const ox = -Math.sin(a.w) * 1.7, oy = Math.cos(a.w) * 1.7;
      push({ y: a.y + oy, zeichne: (ctx) => zeichneAuto(ctx, a, welt2bild(a.x + ox, a.y + oy), z, t) });
    }
    for (const r of radler) {
      if (!sichtbar(r.x, r.y, v, 12)) continue;
      const ox = -Math.sin(r.w) * RAD_SPUR, oy = Math.cos(r.w) * RAD_SPUR;
      push({ y: r.y + oy, zeichne: (ctx) => zeichneRad(ctx, r, welt2bild(r.x + ox, r.y + oy), z, t) });
    }
    for (const s of schwaerme) {
      for (const tb of s.tauben) {
        if (!sichtbar(tb.x, tb.y, v, 10 + tb.h)) continue;
        push({ y: tb.y, zeichne: (ctx) => zeichneTaube(ctx, tb, welt2bild(tb.x, tb.y), z, t) });
      }
    }
  }

  // Fahrrad in der Schrägansicht: von der Seite, wenn es quer fährt, sonst schmal von vorn/hinten
  function zeichneRad(ctx, r, [px, py], z, t) {
    const s = 0.0874 * z; // wie die Figuren (FIGUR · 0.92)
    const c = Math.cos(r.w), quer = Math.abs(c) > 0.45, sg = c >= 0 ? 1 : -1;
    const rr = 7.5 * s;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(25,20,45,0.22)';
    ctx.beginPath();
    ctx.ellipse(px, py, quer ? 20 * s : 6 * s, 3.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    const rad = (x, y, b) => {
      ctx.strokeStyle = '#2a2a33';
      ctx.lineWidth = Math.max(1.5, 1.8 * s);
      ctx.beginPath();
      ctx.ellipse(x, y, b, rr, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (b > rr * 0.5) {
        ctx.strokeStyle = 'rgba(42,42,51,0.45)';
        ctx.lineWidth = Math.max(1, 0.6 * s);
        const w = r.tritt * 2;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          ctx.moveTo(x + Math.cos(w + (i * Math.PI) / 3) * b, y + Math.sin(w + (i * Math.PI) / 3) * rr);
          ctx.lineTo(x - Math.cos(w + (i * Math.PI) / 3) * b, y - Math.sin(w + (i * Math.PI) / 3) * rr);
        }
        ctx.stroke();
      }
    };
    // Der Fahrer sitzt: Hüfte auf dem Sattel, Füße auf den Pedalen am Tretlager (Kurbel dreht mit r.tritt)
    const fahrer = () => drawAvatar(ctx, r.cfg, { x: px - sg * 1 * s * (quer ? 1 : 0), y: py - (quer ? 7 : 16) * s, s, dir: quer ? (sg > 0 ? 'rechts' : 'links') : Math.sin(r.w) > 0 ? 'vorne' : 'hinten', schatten: false, sitzen: r.tritt * 1.6 });
    if (quer) {
      const hx = px - sg * 12 * s, vx = px + sg * 12 * s, ry = py - rr;
      rad(hx, ry, rr);
      rad(vx, ry, rr);
      // Rahmen
      ctx.strokeStyle = r.farbe;
      ctx.lineWidth = Math.max(1.5, 2.2 * s);
      ctx.beginPath();
      ctx.moveTo(hx, ry);
      ctx.lineTo(px, ry);
      ctx.lineTo(px - sg * 3 * s, py - 22 * s);
      ctx.lineTo(hx, ry);
      ctx.moveTo(px, ry);
      ctx.lineTo(px + sg * 8 * s, py - 21 * s);
      ctx.lineTo(vx, ry);
      ctx.moveTo(px - sg * 3 * s, py - 22 * s);
      ctx.lineTo(px + sg * 8 * s, py - 21 * s);
      ctx.stroke();
      fahrer();
      // Lenker vor dem Fahrer
      ctx.strokeStyle = '#2a2a33';
      ctx.lineWidth = Math.max(1.5, 1.8 * s);
      ctx.beginPath();
      ctx.moveTo(px + sg * 8 * s, py - 21 * s);
      ctx.lineTo(px + sg * 9 * s, py - 27 * s);
      ctx.lineTo(px + sg * 5.5 * s, py - 28 * s);
      ctx.stroke();
    } else {
      // von vorn/hinten: Reifen als schmales Oval, Schutzblech in Rahmenfarbe, Lenker auf Handhöhe
      ctx.fillStyle = '#2a2a33';
      ctx.beginPath();
      ctx.ellipse(px, py - rr, 2.6 * s, rr, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = r.farbe;
      ctx.lineWidth = Math.max(1.5, 2.4 * s);
      ctx.beginPath();
      ctx.moveTo(px, py - rr * 1.9);
      ctx.lineTo(px, py - 40 * s);
      ctx.stroke();
      const lenker = () => {
        ctx.strokeStyle = '#2a2a33';
        ctx.lineWidth = Math.max(2, 2.6 * s);
        ctx.beginPath();
        ctx.moveTo(px - 16 * s, py - 46 * s);
        ctx.lineTo(px - 10 * s, py - 43 * s);
        ctx.lineTo(px + 10 * s, py - 43 * s);
        ctx.lineTo(px + 16 * s, py - 46 * s);
        ctx.stroke();
      };
      // kommt es auf uns zu, ist der Lenker vorn; fährt es weg, verdeckt der Fahrer ihn
      if (Math.sin(r.w) > 0) {
        fahrer();
        lenker();
      } else {
        lenker();
        fahrer();
      }
    }
    // Klingeln: kleine Schallbögen
    if (r.klingelAb && t - r.klingelAb < 0.8) {
      ctx.strokeStyle = 'rgba(255,214,90,0.9)';
      ctx.lineWidth = Math.max(1, 1.2 * s);
      for (let i = 1; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(px + sg * 9 * s, py - 30 * s, (3 + i * 3 + (t - r.klingelAb) * 6) * s, -0.8, 0.8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function zeichneAuto(ctx, a, [px, py], z, t) {
    const L = (a.lang ? 10.5 : AUTO_LAENGE) * z, B = AUTO_BREITE * z;
    const hub = 1.1 * z; // Dach liegt in der Schrägansicht etwas höher
    ctx.save();
    // Schatten
    ctx.translate(px + 0.5 * z, py + 0.7 * z);
    ctx.rotate(a.w);
    ctx.fillStyle = 'rgba(25,20,45,0.28)';
    rund(ctx, -L / 2, -B / 2, L, B, B * 0.3);
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Karosserie (Seitenwand als dunklere Kante darunter)
    ctx.translate(px, py);
    ctx.rotate(a.w);
    ctx.fillStyle = dunkler(a.farbe, 0.6);
    rund(ctx, -L / 2, -B / 2, L, B, B * 0.3);
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(px, py - hub * 0.55);
    ctx.rotate(a.w);
    ctx.fillStyle = a.farbe;
    rund(ctx, -L / 2, -B / 2, L, B, B * 0.3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,15,40,0.35)';
    ctx.lineWidth = Math.max(1, 0.12 * z);
    ctx.stroke();
    // Scheinwerfer und Rücklichter
    const bremst = a.v < a.vmax * 0.5;
    ctx.fillStyle = '#fff7c2';
    ctx.fillRect(L / 2 - 0.35 * z, -B / 2 + 0.25 * z, 0.3 * z, 0.6 * z);
    ctx.fillRect(L / 2 - 0.35 * z, B / 2 - 0.85 * z, 0.3 * z, 0.6 * z);
    ctx.fillStyle = bremst ? '#ff2a2a' : '#a8262c';
    ctx.fillRect(-L / 2 + 0.05 * z, -B / 2 + 0.25 * z, 0.3 * z, 0.6 * z);
    ctx.fillRect(-L / 2 + 0.05 * z, B / 2 - 0.85 * z, 0.3 * z, 0.6 * z);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Dach mit Scheiben
    ctx.translate(px, py - hub);
    ctx.rotate(a.w);
    const dl = a.lang ? L * 0.72 : L * 0.5, db = B * 0.8, dx = a.lang ? -L * 0.12 : -L * 0.06;
    ctx.fillStyle = '#2a3346';
    rund(ctx, dx - dl / 2, -db / 2, dl, db, db * 0.25);
    ctx.fill();
    ctx.fillStyle = a.lang ? a.farbe : heller(a.farbe, 0.25);
    rund(ctx, dx - dl / 2 + dl * (a.lang ? 0.02 : 0.2), -db / 2 + db * 0.1, dl * (a.lang ? 0.8 : 0.55), db * 0.8, db * 0.2);
    ctx.fill();
    // Glanz auf der Frontscheibe
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(dx + dl * 0.33, -db * 0.3, Math.max(1, 0.18 * z), db * 0.6);
    ctx.restore();
  }

  function zeichneTaube(ctx, tb, [px, py], z, t) {
    const s = 1.1 * z;
    ctx.save();
    // Schatten bleibt am Boden, die Taube steigt auf
    const abst = Math.min(1, tb.h / 30);
    ctx.globalAlpha = 0.28 * (1 - abst * 0.7);
    ctx.fillStyle = '#1c1830';
    ctx.beginPath();
    ctx.ellipse(px, py, s * (0.9 - abst * 0.4), s * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = tb.h > 30 ? Math.max(0, 1 - (tb.h - 30) / 15) : 1;
    const y = py - tb.h * z * 0.6;
    ctx.translate(px, y);
    ctx.scale(tb.dir, 1);
    if (tb.h > 0) {
      // Flügelschlag
      const f = Math.sin(t * 28 + tb.x) * 0.9;
      ctx.fillStyle = '#6d6f7c';
      ctx.beginPath();
      ctx.moveTo(-0.2 * s, -0.6 * s);
      ctx.lineTo(-0.9 * s, (-0.6 - 1.2 * f) * s);
      ctx.lineTo(0.5 * s, -0.6 * s);
      ctx.fill();
    }
    const pick = tb.h === 0 && Math.sin(tb.pick * 3.1) > 0.6 ? 0.35 * s : 0;
    ctx.fillStyle = tb.farbe;
    ctx.beginPath();
    ctx.ellipse(0, -0.6 * s, 0.85 * s, 0.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5b5e6c';
    ctx.beginPath();
    ctx.moveTo(-0.7 * s, -0.7 * s);
    ctx.lineTo(-1.3 * s, -0.9 * s);
    ctx.lineTo(-1.2 * s, -0.45 * s);
    ctx.fill();
    // Hals schimmert grünlila
    ctx.fillStyle = '#5f8f7e';
    ctx.beginPath();
    ctx.arc(0.6 * s, -0.95 * s + pick, 0.36 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7b7f8f';
    ctx.beginPath();
    ctx.arc(0.75 * s, -1.2 * s + pick, 0.3 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a33a';
    ctx.fillRect(1.0 * s, -1.22 * s + pick, 0.28 * s, 0.12 * s);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(0.82 * s, -1.3 * s + pick, 0.08 * s, 0.08 * s);
    ctx.restore();
  }

  // Wolkenschatten über allem (vor dem HUD). Wolken liegen in einem Raster, das mit dem Wind zieht.
  const WIND = [2.6, 1.1];
  const ZELLE = 520;
  function zeichneWolken(ctx, v, t) {
    const { welt2bild, z } = v;
    const ox = t * WIND[0], oy = t * WIND[1];
    const gx0 = Math.floor((v.x0 - ox - 300) / ZELLE), gx1 = Math.floor((v.x1 - ox + 300) / ZELLE);
    const gy0 = Math.floor((v.y0 - oy - 300) / ZELLE), gy1 = Math.floor((v.y1 - oy + 300) / ZELLE);
    ctx.save();
    for (let gx = gx0; gx <= gx1; gx++)
      for (let gy = gy0; gy <= gy1; gy++) {
        const h = gx * 7919 + gy * 104729;
        if (zufall(h) < 0.35) continue; // nicht jede Zelle hat eine Wolke
        const cx = gx * ZELLE + zufall(h + 1) * ZELLE + ox, cy = gy * ZELLE + zufall(h + 2) * ZELLE + oy;
        const teile = 3 + Math.floor(zufall(h + 3) * 3);
        for (let k = 0; k < teile; k++) {
          const bx = cx + (zufall(h + 10 + k) - 0.5) * 220, by = cy + (zufall(h + 20 + k) - 0.5) * 110;
          const r = 70 + zufall(h + 30 + k) * 90;
          if (bx + r < v.x0 || bx - r > v.x1 || by + r < v.y0 || by - r > v.y1) continue;
          const [px, py] = welt2bild(bx, by);
          const g = ctx.createRadialGradient(px, py, 0, px, py, r * z);
          g.addColorStop(0, 'rgba(45,40,90,0.13)');
          g.addColorStop(0.6, 'rgba(45,40,90,0.08)');
          g.addColorStop(1, 'rgba(45,40,90,0)');
          ctx.fillStyle = g;
          ctx.fillRect(px - r * z, py - r * z, r * z * 2, r * z * 2);
        }
      }
    ctx.restore();
  }

  return { update, zeichneBoden, dinge, zeichneWolken, autos, radler, enten, schwaerme };
}

function rund(ctx, x, y, b, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + b, y, x + b, y + h, r);
  ctx.arcTo(x + b, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + b, y, r);
  ctx.closePath();
}

function mische(hex, ziel, f) {
  const n = parseInt(hex.slice(1), 16);
  const k = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (ziel - c) * f));
  return `rgb(${k[0]},${k[1]},${k[2]})`;
}
const dunkler = (hex, f) => mische(hex, 0, 1 - f);
const heller = (hex, f) => mische(hex, 255, f);
