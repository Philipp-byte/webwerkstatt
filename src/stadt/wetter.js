// Wetter und Jahreszeit in Heilbronn: Das Wetter wechselt etwa alle 20 Minuten (echte Uhr) und
// richtet sich nach dem Monat: Im Winter schneit es oft, im Frühling und Herbst regnet es
// manchmal, im Sommer selten. Im Advent steht auf dem Marktplatz ein Weihnachtsmarkt. Im Herbst
// fällt Laub, im Frühling fliegen Blütenblätter, in klaren Nächten gibt es Sternschnuppen.
// Testen: localStorage „webwerkstatt2.wetter“ auf klar, regen oder schnee setzen,
// „webwerkstatt2.monat“ auf 1–12 (z. B. 12 für den Weihnachtsmarkt).

const WETTER_KEY = 'webwerkstatt2.wetter';
const MONAT_KEY = 'webwerkstatt2.monat';
const TAKT = 20 * 60 * 1000;

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function lies(k) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}

export function monat() {
  const m = Number(lies(MONAT_KEY));
  return m >= 1 && m <= 12 ? m : new Date().getMonth() + 1;
}
// Advent: 25. November bis 23. Dezember (wie der Heilbronner Weihnachtsmarkt)
export function istAdvent() {
  const m = monat();
  if (lies(MONAT_KEY)) return m === 12;
  const d = new Date();
  return (m === 11 && d.getDate() >= 25) || (m === 12 && d.getDate() <= 23);
}

function wetterJetzt() {
  const fest = lies(WETTER_KEY);
  if (fest === 'klar' || fest === 'regen' || fest === 'schnee') return fest;
  const m = monat();
  const r = hash(Math.floor(Date.now() / TAKT));
  if (m === 12 || m <= 2) return r < 0.5 ? 'schnee' : r < 0.6 ? 'regen' : 'klar';
  if (m >= 6 && m <= 8) return r < 0.15 ? 'regen' : 'klar';
  return r < 0.3 ? 'regen' : 'klar';
}

export function baueWetter() {
  let art = wetterJetzt();
  let staerke = art === 'klar' ? 0 : 1;
  let ziel = art;
  let pruefen = 0;
  const lage = { art, staerke, neu: null };

  // Alle paar Sekunden prüfen; Wechsel blenden langsam über (erst aus, dann ein)
  function update(dt, t) {
    lage.neu = null;
    if (t > pruefen) {
      pruefen = t + 5;
      const w = wetterJetzt();
      if (w !== ziel) ziel = w;
    }
    if (ziel !== art) {
      staerke = Math.max(0, staerke - dt / 8);
      if (staerke === 0) {
        art = ziel;
        if (art !== 'klar') lage.neu = art;
      }
    } else if (art !== 'klar') staerke = Math.min(1, staerke + dt / 10);
    lage.art = art;
    lage.staerke = art === 'klar' ? 0 : staerke;
    return lage;
  }

  // Boden: Schnee legt einen kühlen, hellen Schleier über die Stadt, Regen macht sie dunkler
  function zeichneBoden(ctx, v) {
    if (!lage.staerke) return;
    ctx.save();
    if (lage.art === 'schnee') {
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(150,170,200,${0.3 * lage.staerke})`;
    } else {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = `rgba(150,165,190,${0.45 * lage.staerke})`;
    }
    ctx.fillRect(0, 0, v.breite, v.hoehe);
    ctx.restore();
  }

  // Flocken und Tropfen im Bild; sie hängen an der Welt (wandern beim Laufen mit)
  function zeichneHimmel(ctx, v, t, [ox, oy]) {
    if (!lage.staerke) return;
    const { breite: B, hoehe: H, dpr } = v;
    const flaeche = (B * H) / (dpr * dpr);
    ctx.save();
    if (lage.art === 'schnee') {
      const n = Math.round((flaeche / 6000) * lage.staerke);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      for (let i = 0; i < n; i++) {
        const tiefe = 0.5 + hash(i * 3.1) * 0.9;
        const r = (1.2 + tiefe * 1.6) * dpr;
        const x = (((hash(i) * B + ox * tiefe + Math.sin(t * 0.8 + i) * 14 * dpr + t * 9 * dpr) % B) + B) % B;
        const y = (((hash(i * 7.7) * H + oy * tiefe + t * (28 + tiefe * 26) * dpr) % H) + H) % H;
        ctx.globalAlpha = 0.5 + tiefe * 0.35;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const n = Math.round((flaeche / 4500) * lage.staerke);
      ctx.strokeStyle = 'rgba(200,220,255,0.55)';
      ctx.lineWidth = 1.2 * dpr;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = (((hash(i) * B + ox - t * 60 * dpr) % B) + B) % B;
        const y = (((hash(i * 7.7) * H + oy + t * (520 + hash(i * 2.3) * 200) * dpr) % H) + H) % H;
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4 * dpr, y + 16 * dpr);
      }
      ctx.stroke();
      // Spritzer am Boden
      ctx.strokeStyle = 'rgba(220,235,255,0.5)';
      for (let i = 0; i < n / 6; i++) {
        const a = (t * 2.2 + hash(i * 5.3)) % 1;
        const k = Math.floor(t * 2.2 + hash(i * 5.3));
        const x = (((hash(i + k * 13.7) * B + ox) % B) + B) % B;
        const y = (((hash(i * 3 + k * 9.1) * H + oy) % H) + H) % H;
        ctx.globalAlpha = 1 - a;
        ctx.beginPath();
        ctx.ellipse(x, y, a * 6 * dpr, a * 2.5 * dpr, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Jahreszeit: Herbstlaub (Sept.–Nov.), Blütenblätter (April/Mai); nachts bei klarem Himmel Sternschnuppen
  const LAUB = ['#e8743b', '#d94f2b', '#f2b134', '#b5582a', '#e9c46a'];
  const BLUETE = ['#ffd1e3', '#ffffff', '#ffb3cf', '#fff0f6'];
  function zeichneJahreszeit(ctx, v, t, [ox, oy], dunkel = 0) {
    const { breite: B, hoehe: H, dpr } = v;
    const m = monat();
    const herbst = m >= 9 && m <= 11, fruehling = m === 4 || m === 5;
    ctx.save();
    if ((herbst || fruehling) && lage.staerke < 0.5) {
      const n = Math.round(((B * H) / (dpr * dpr) / (herbst ? 22000 : 26000)) * (1 - lage.staerke));
      const farben = herbst ? LAUB : BLUETE;
      for (let i = 0; i < n; i++) {
        const tiefe = 0.6 + hash(i * 4.3) * 0.8;
        const x = (((hash(i * 1.9) * B + ox * tiefe + t * (18 + hash(i) * 22) * dpr + Math.sin(t * 1.3 + i) * 22 * dpr) % B) + B) % B;
        const y = (((hash(i * 6.1) * H + oy * tiefe + t * (22 + tiefe * 14) * dpr) % H) + H) % H;
        const g = (herbst ? 7 : 4) * tiefe * dpr;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * (1.5 + hash(i * 2.2) * 2) + i);
        ctx.scale(1, Math.abs(Math.sin(t * 2.4 + i)) * 0.8 + 0.2); // taumeln
        ctx.fillStyle = farben[i % farben.length];
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        if (herbst) {
          ctx.moveTo(-g, 0);
          ctx.quadraticCurveTo(0, -g * 0.8, g, 0);
          ctx.quadraticCurveTo(0, g * 0.8, -g, 0);
        } else ctx.ellipse(0, 0, g, g * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    // Sternschnuppe: etwa alle 9 Sekunden eine, nur nachts bei klarem Himmel
    if (dunkel > 0.6 && lage.art === 'klar') {
      const takt = Math.floor(t / 9), k = (t % 9) / 0.9;
      if (k < 1) {
        const x0 = (0.15 + hash(takt * 3.1) * 0.7) * B, y0 = hash(takt * 7.7) * H * 0.35;
        const w = 0.35 + hash(takt * 1.3) * 0.5, l = 160 * dpr;
        const x = x0 + Math.cos(w) * l * k, y = y0 + Math.sin(w) * l * k;
        const gr = ctx.createLinearGradient(x, y, x - Math.cos(w) * 70 * dpr, y - Math.sin(w) * 70 * dpr);
        gr.addColorStop(0, `rgba(255,255,235,${0.95 * (1 - k)})`);
        gr.addColorStop(1, 'rgba(255,255,235,0)');
        ctx.strokeStyle = gr;
        ctx.lineWidth = 2.2 * dpr;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - Math.cos(w) * 70 * dpr, y - Math.sin(w) * 70 * dpr);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  return { lage, update, zeichneBoden, zeichneHimmel, zeichneJahreszeit };
}

// Weihnachtsmarkt: Buden mit Lichterketten und ein großer Baum (Weltmeter um den Mittelpunkt)
export function weihnachtsmarkt(mx, my) {
  const buden = [];
  const farben = ['#b23a2e', '#2f6b3a', '#8a5a2b', '#b23a2e', '#2f6b3a', '#8a5a2b', '#9b3d6a', '#2f6b3a'];
  for (let i = 0; i < 8; i++) {
    const reihe = i < 4 ? -1 : 1;
    buden.push({ x: mx + ((i % 4) - 1.5) * 11, y: my + reihe * 13, farbe: farben[i], dach: i % 2 ? '#f4f1ea' : '#d9cfc0', ware: ['🍪', '☕', '🕯️', '🧸', '🥨', '🎁', '⭐', '🍎'][i] });
  }
  return { baum: { x: mx, y: my - 1 }, buden };
}

export function zeichneBude(ctx, px, py, z, b, t, dunkel) {
  const w = 8 * z, h = 6 * z;
  ctx.fillStyle = 'rgba(30,20,10,0.25)';
  ctx.fillRect(px - w / 2, py - 0.5 * z, w, 1.4 * z);
  ctx.fillStyle = b.farbe;
  ctx.fillRect(px - w / 2, py - h, w, h);
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(px - w / 2 + 0.6 * z, py - h + 1.6 * z, w - 1.2 * z, 2.6 * z);
  ctx.fillStyle = '#f7e7c4';
  ctx.fillRect(px - w / 2 + 0.6 * z, py - h + 3.6 * z, w - 1.2 * z, 0.7 * z);
  // Dach
  ctx.fillStyle = b.dach;
  ctx.beginPath();
  ctx.moveTo(px - w / 2 - 0.8 * z, py - h);
  ctx.lineTo(px, py - h - 3.2 * z);
  ctx.lineTo(px + w / 2 + 0.8 * z, py - h);
  ctx.closePath();
  ctx.fill();
  // Ware
  ctx.font = `${Math.round(2.2 * z)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.ware, px, py - h + 2.8 * z);
  // Lichterkette unter der Dachkante
  for (let i = 0; i <= 6; i++) {
    const lx = px - w / 2 + (i / 6) * w;
    const an = Math.sin(t * 3 + i * 1.3 + b.x) > -0.3;
    ctx.fillStyle = an ? (dunkel > 0.2 ? '#fff2a8' : '#ffd86b') : '#8a7a50';
    ctx.beginPath();
    ctx.arc(lx, py - h + 0.3 * z + Math.sin((i / 6) * Math.PI) * 0.6 * z, Math.max(1, 0.35 * z), 0, Math.PI * 2);
    ctx.fill();
  }
}

export function zeichneBaum(ctx, px, py, z, t) {
  ctx.fillStyle = 'rgba(20,30,20,0.25)';
  ctx.beginPath();
  ctx.ellipse(px, py, 6 * z, 2 * z, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(px - 0.8 * z, py - 3 * z, 1.6 * z, 3 * z);
  const lagen = [[9, 3, 7], [7, 8, 6], [5, 12.5, 5], [3, 16.5, 4]];
  for (const [b, y, h] of lagen) {
    ctx.fillStyle = '#1f6b3a';
    ctx.beginPath();
    ctx.moveTo(px - b * z, py - y * z);
    ctx.lineTo(px, py - (y + h) * z);
    ctx.lineTo(px + b * z, py - y * z);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(px - b * z, py - y * z);
    ctx.lineTo(px, py - (y + h) * z);
    ctx.lineTo(px - b * 0.3 * z, py - y * z);
    ctx.closePath();
    ctx.fill();
  }
  // Kugeln und Lichter
  const farben = ['#ff4b4b', '#ffd23f', '#3fb0ff', '#ff8ad8'];
  for (let i = 0; i < 18; i++) {
    const lage = lagen[i % 4];
    const f = ((i * 0.37) % 1) - 0.5;
    const lx = px + f * lage[0] * 1.5 * z * 0.9;
    const ly = py - (lage[1] + 0.6 + ((i * 0.53) % 1) * lage[2] * 0.4) * z;
    const an = Math.sin(t * 2.5 + i * 2.1) > -0.4;
    ctx.fillStyle = an ? farben[i % 4] : 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.arc(lx, ly, Math.max(1.2, 0.45 * z), 0, Math.PI * 2);
    ctx.fill();
  }
  // Stern
  ctx.save();
  ctx.translate(px, py - 21.5 * z);
  ctx.rotate(Math.sin(t) * 0.08);
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = (i % 2 ? 0.9 : 2.1) * z;
    const w = (i / 10) * Math.PI * 2 - Math.PI / 2;
    ctx.lineTo(Math.cos(w) * r, Math.sin(w) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
