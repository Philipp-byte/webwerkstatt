// Stadtbahn Heilbronn: echte Haltestellen (OpenStreetMap, Stand 08.12.2026), Haltestellenschilder
// und die Bahn selbst (von schräg oben: weißer Wagenkasten, gelbes Band, Fenster, Gelenke, Lichter).
// Daten © OpenStreetMap-Mitwirkende, ODbL 1.0.

export const HALTESTELLEN = [
  ['Hauptbahnhof/Willy-Brandt-Platz', 49.14263, 9.20853],
  ['Neckarturm', 49.14266, 9.21373],
  ['Rathaus', 49.14201, 9.21858],
  ['Harmonie/Kunsthalle', 49.14282, 9.22273],
  ['Harmonie/Hafenmarktpassage', 49.14212, 9.22224],
  ['Harmonie', 49.14158, 9.22329],
  ['Friedensplatz', 49.14129, 9.22889],
  ['Theater', 49.14629, 9.22218],
  ['Technisches Schulzentrum', 49.14897, 9.22155],
  ['Industrieplatz', 49.15545, 9.21796],
];

// Haltestellen in Weltmeter umrechnen und auf das nächste Gleis legen.
// tram = { xs, ys, nb } (Gleisgraph aus stadt-view)
export function baueHalte(W, tram) {
  const m = W.meta;
  const halte = [];
  for (const [name, lat, lon] of HALTESTELLEN) {
    const x = (lon - m.lon0) * m.mProLon, y = (m.lat0 - lat) * m.mProLat;
    // nächster Punkt auf einem Gleisstück (nicht nur an den Knoten)
    let best = null, bd = 45;
    for (let a = 0; a < tram.xs.length; a++) {
      for (const b of tram.nb[a]) {
        if (b < a) continue;
        const ax = tram.xs[a], ay = tram.ys[a], bx = tram.xs[b], by = tram.ys[b];
        const lx = bx - ax, ly = by - ay, l2 = lx * lx + ly * ly || 1;
        const k = Math.max(0, Math.min(1, ((x - ax) * lx + (y - ay) * ly) / l2));
        const px = ax + lx * k, py = ay + ly * k;
        const d = Math.hypot(px - x, py - y);
        if (d < bd) {
          bd = d;
          best = { px, py, lx, ly };
        }
      }
    }
    if (!best) continue;
    // Schild neben das Gleis stellen (quer zur Fahrtrichtung, 3,5 m daneben, zur Kamera hin)
    let qx = -best.ly, qy = best.lx;
    const ql = Math.hypot(qx, qy) || 1;
    qx /= ql;
    qy /= ql;
    if (qy < 0) {
      qx = -qx;
      qy = -qy;
    }
    halte.push({ name, x: best.px, y: best.py, sx: best.px + qx * 3.5, sy: best.py + qy * 3.5 });
  }
  return halte;
}

// Haltestellenschild: Mast, grüner Kreis mit gelbem H (wie überall in Deutschland), darunter der Name
// nameUnten: Namensschild unter dem Mast (wenn direkt dahinter ein Wahrzeichen steht)
export function zeichneHaltestelle(ctx, px, py, z, name, { mitName = true, dpr = 1, wartet = false, nameUnten = false } = {}) {
  const s = Math.max(0.6, z * 0.25);
  // Bahnsteigkante
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(px, py, 3 * s, 1.2 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Mast
  ctx.strokeStyle = '#6b7280';
  ctx.lineWidth = Math.max(1, 1.6 * s);
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px, py - 34 * s);
  ctx.stroke();
  // Schild
  const r = 7 * s, cy = py - 38 * s;
  ctx.fillStyle = '#ffd400';
  ctx.beginPath();
  ctx.arc(px, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(1, 1.8 * s);
  ctx.strokeStyle = '#0a8a3a';
  ctx.stroke();
  ctx.fillStyle = '#0a8a3a';
  ctx.font = `800 ${Math.round(9.5 * s)}px 'Atkinson Hyperlegible', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('H', px, cy + 0.5 * s);
  // Fahrplan-Kästchen am Mast
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(px + 1 * s, py - 24 * s, 5 * s, 7 * s);
  ctx.strokeStyle = '#9aa1ad';
  ctx.lineWidth = Math.max(0.5, 0.5 * s);
  ctx.strokeRect(px + 1 * s, py - 24 * s, 5 * s, 7 * s);
  if (wartet) {
    // „Bahn kommt“-Anzeige blinkt
    ctx.fillStyle = Math.sin(performance.now() / 200) > 0 ? '#ffb703' : '#7a5a10';
    ctx.fillRect(px - 6 * s, py - 30 * s, 5 * s, 2.5 * s);
  }
  if (!mitName) return;
  ctx.font = `700 ${Math.round(10.5 * dpr)}px 'Atkinson Hyperlegible', sans-serif`;
  const w = ctx.measureText(name).width + 10 * dpr;
  const ny = nameUnten ? py + 11 * dpr : cy - r - 12 * dpr;
  ctx.fillStyle = 'rgba(10,138,58,0.92)';
  const h = 15 * dpr;
  ctx.beginPath();
  ctx.roundRect?.(px - w / 2, ny - h / 2, w, h, 4 * dpr);
  if (!ctx.roundRect) ctx.rect(px - w / 2, ny - h / 2, w, h);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, px, ny + 0.5 * dpr);
}

// Die Bahn als Zug entlang ihrer Spur. punkte = [[px,py], …] in Bildpixeln, letzter Punkt = Spitze.
// Farben der Stadtbahn; der Regionalzug am Hauptbahnhof bekommt eigene (frei erfunden, kein echtes Unternehmen)
export const STADTBAHN = { sockel: '#4b4f5c', wand: '#d8d1c1', dach: '#f4f1ea', band: '#e8a317', zier: '#c0392b', front: '#e8a317' };
export const REGIO = { sockel: '#3a4150', wand: '#e9edf2', dach: '#cfd6de', band: '#2a9d8f', zier: '#1d6f66', front: '#2a9d8f' };

export function zeichneBahn(ctx, punkte, z, { nacht = 0, t = 0, halt = false, mitfahrer = false, farben = STADTBAHN, wagen = 9 } = {}) {
  if (punkte.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const pfad = () => {
    ctx.beginPath();
    punkte.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  };
  const strich = (breite, farbe, strichel = null, versatz = 0) => {
    pfad();
    ctx.setLineDash(strichel || []);
    ctx.lineDashOffset = versatz;
    ctx.strokeStyle = farbe;
    ctx.lineWidth = breite * z;
    ctx.stroke();
  };
  // 2,5D wie die Häuser: Schatten am Boden, Seitenwand mit Fenstern, darüber das Dach
  const BREITE = 4, H = 2.9; // m (Höhe wie bei den Häusern gestaucht)
  ctx.save();
  ctx.translate(0.8 * z, 0.6 * z);
  strich(BREITE + 0.6, 'rgba(20,15,35,0.3)');
  ctx.restore();
  // Lichtkegel nachts auf der Straße vor der Bahn
  {
    const [hx, hy] = punkte[punkte.length - 1];
    const [vx, vy] = punkte[punkte.length - 2];
    let rx = hx - vx, ry = hy - vy;
    const rl = Math.hypot(rx, ry) || 1;
    rx /= rl;
    ry /= rl;
    if (nacht > 0.2) {
      const nx = -ry, ny = rx;
      const g = ctx.createRadialGradient(hx + rx * 6 * z, hy + ry * 6 * z, 0, hx + rx * 6 * z, hy + ry * 6 * z, 10 * z);
      g.addColorStop(0, `rgba(255,244,200,${0.5 * nacht})`);
      g.addColorStop(1, 'rgba(255,244,200,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(hx + nx * 1.4 * z, hy + ny * 1.4 * z);
      ctx.lineTo(hx + rx * 16 * z + nx * 6 * z, hy + ry * 16 * z + ny * 6 * z);
      ctx.lineTo(hx + rx * 16 * z - nx * 6 * z, hy + ry * 16 * z - ny * 6 * z);
      ctx.lineTo(hx - nx * 1.4 * z, hy - ny * 1.4 * z);
      ctx.fill();
    }
  }
  // Seitenwand: der Wagenkasten wird nach oben „hochgezogen“
  const schritt = Math.max(1, z * 0.35);
  for (let k = 0; k < H * z; k += schritt) {
    ctx.save();
    ctx.translate(0, -k);
    strich(BREITE, k < 0.35 * z ? farben.sockel : farben.wand);
    ctx.restore();
  }
  // Fensterband: dunkel am Tag, warm leuchtend nachts (sitzt oben in der Seitenwand)
  const fenster = nacht > 0.3 ? `rgba(255,226,150,${0.6 + nacht * 0.4})` : '#2f3d4f';
  ctx.save();
  ctx.translate(0, -H * 0.5 * z);
  if (nacht > 0.3) {
    ctx.shadowColor = 'rgba(255,210,120,0.9)';
    ctx.shadowBlur = 6 * z * nacht;
  }
  strich(BREITE, fenster, [1.6 * z, 0.5 * z]);
  ctx.restore();
  // Dach: weiß mit gelbem Band (Stadtbahn-Farbe) und roter Zierlinie
  ctx.translate(0, -H * z);
  strich(BREITE, farben.dach);
  strich(BREITE * 0.42, farben.band);
  strich(0.22, farben.zier);
  // Gelenke alle ~9 m: dunkle Querstriche
  ctx.setLineDash([]);
  let lauf = 0;
  ctx.strokeStyle = '#3b3f4a';
  ctx.lineWidth = Math.max(1, 0.35 * z);
  for (let i = punkte.length - 1; i > 0; i--) {
    const [ax, ay] = punkte[i], [bx, by] = punkte[i - 1];
    const l = Math.hypot(bx - ax, by - ay);
    const alt = lauf;
    lauf += l;
    const stueck = wagen * z;
    for (let g = Math.ceil(alt / stueck) * stueck; g < lauf; g += stueck) {
      if (g < 1) continue;
      const k = (g - alt) / (l || 1);
      const gx = ax + (bx - ax) * k, gy = ay + (by - ay) * k;
      const nx = -(by - ay) / (l || 1), ny = (bx - ax) / (l || 1);
      ctx.beginPath();
      ctx.moveTo(gx - nx * 1.45 * z, gy - ny * 1.45 * z);
      ctx.lineTo(gx + nx * 1.45 * z, gy + ny * 1.45 * z);
      ctx.stroke();
    }
  }
  // Spitze: gelbe Front mit Scheinwerfern
  const [hx, hy] = punkte[punkte.length - 1];
  const [vx, vy] = punkte[punkte.length - 2];
  let rx = hx - vx, ry = hy - vy;
  const rl = Math.hypot(rx, ry) || 1;
  rx /= rl;
  ry /= rl;
  const nx = -ry, ny = rx;
  ctx.fillStyle = farben.front;
  ctx.beginPath();
  ctx.arc(hx, hy, 1.6 * z, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = nacht > 0.2 ? '#fffbe6' : '#fff6c9';
  for (const sgn of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(hx + rx * 0.9 * z + nx * sgn * 0.85 * z, hy + ry * 0.9 * z + ny * sgn * 0.85 * z, Math.max(1, 0.32 * z), 0, Math.PI * 2);
    ctx.fill();
  }
  // Stromabnehmer: kleine Raute auf dem Dach, nachts ab und zu ein Funke
  const p1 = punkte[Math.max(0, punkte.length - 4)];
  ctx.strokeStyle = '#4b5563';
  ctx.lineWidth = Math.max(1, 0.22 * z);
  ctx.beginPath();
  ctx.moveTo(p1[0] - nx * 0.9 * z, p1[1] - ny * 0.9 * z - 1.2 * z);
  ctx.lineTo(p1[0], p1[1] - 2.2 * z);
  ctx.lineTo(p1[0] + nx * 0.9 * z, p1[1] + ny * 0.9 * z - 1.2 * z);
  ctx.stroke();
  if (!halt && (t * 7.3) % 5 < 0.25) {
    ctx.fillStyle = nacht > 0.3 ? '#bfe3ff' : 'rgba(191,227,255,0.8)';
    ctx.beginPath();
    ctx.arc(p1[0], p1[1] - 2.3 * z, 0.45 * z, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wer mitfährt, bekommt einen goldenen Pfeil über dem Fenster
  if (mitfahrer) {
    const k = Math.min(punkte.length - 1, Math.max(0, punkte.length - 3));
    const [mx, my] = punkte[k];
    const hopp = Math.abs(Math.sin(t * 4)) * 1.2 * z;
    ctx.fillStyle = '#ffb703';
    ctx.strokeStyle = 'rgba(15,12,31,0.7)';
    ctx.lineWidth = Math.max(1, 0.25 * z);
    ctx.beginPath();
    ctx.moveTo(mx, my - 2.4 * z - hopp);
    ctx.lineTo(mx - 1.4 * z, my - 4.6 * z - hopp);
    ctx.lineTo(mx + 1.4 * z, my - 4.6 * z - hopp);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// Fahrkartenautomat neben dem Haltestellenschild (gelb, Bildschirm, Ausgabeschacht)
export function zeichneAutomat(ctx, px, py, z, { t = 0, nah = false, nacht = 0 } = {}) {
  const s = Math.max(0.6, z * 0.25);
  const w = 9 * s, h = 17 * s;
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(px, py, w * 0.7, 1.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Sockel
  ctx.fillStyle = '#9aa1ad';
  ctx.fillRect(px - w * 0.4, py - 2 * s, w * 0.8, 2 * s);
  // Gehäuse
  ctx.fillStyle = '#f2b705';
  ctx.strokeStyle = '#3b2f10';
  ctx.lineWidth = Math.max(1, 0.6 * s);
  ctx.beginPath();
  ctx.roundRect?.(px - w / 2, py - h - 2 * s, w, h, 1.6 * s);
  if (!ctx.roundRect) ctx.rect(px - w / 2, py - h - 2 * s, w, h);
  ctx.fill();
  ctx.stroke();
  // Seitenwand (dunkler) für etwas Tiefe
  ctx.fillStyle = '#c99400';
  ctx.fillRect(px + w / 2 - 1.6 * s, py - h - 1.2 * s, 1.2 * s, h - 1.6 * s);
  // Bildschirm
  const leucht = 0.75 + 0.25 * Math.sin(t * 3);
  ctx.fillStyle = nacht > 0.3 ? `rgba(120,230,255,${leucht})` : '#5fd3f3';
  ctx.fillRect(px - w / 2 + 1.4 * s, py - h + 0.2 * s, w - 4.2 * s, 6 * s);
  ctx.fillStyle = '#ffffff';
  ctx.font = `${Math.round(4.2 * s)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🚋', px - 1 * s, py - h + 3.3 * s);
  // Münzschlitz und Ausgabeschacht
  ctx.fillStyle = '#4b5563';
  ctx.fillRect(px + w / 2 - 2.6 * s, py - h + 1 * s, 0.6 * s, 2.4 * s);
  ctx.fillStyle = '#2b2f38';
  ctx.fillRect(px - w / 2 + 2 * s, py - 6.5 * s, w - 4 * s, 1.6 * s);
  // ein Ticket schaut heraus, wenn du davorstehst
  if (nah) {
    const raus = 1.2 * s + Math.abs(Math.sin(t * 2.5)) * 1.4 * s;
    ctx.fillStyle = '#fffdf5';
    ctx.fillRect(px - 2 * s, py - 5.2 * s, 4 * s, raus);
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = Math.max(0.5, 0.3 * s);
    ctx.strokeRect(px - 2 * s, py - 5.2 * s, 4 * s, raus);
  }
}
