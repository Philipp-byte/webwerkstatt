// Die Spielwelt Heilbronn: lädt public/heilbronn/karte.json (aus OpenStreetMap gebaut, siehe
// scripts/heilbronn/karte-bauen.py), rechnet alles in Meter um und baut daraus
//  – ein Raster für schnelle Abfragen (Zeichnen, Kollision),
//  – die Kollision (Gebäude und Neckar sperren, Brücken tragen),
//  – das Wegenetz aus allen Straßen und Wegen mit A*-Wegsuche.
// Koordinaten: x nach Osten, y nach Süden, in Metern ab der Nordwestecke des Ausschnitts.

const ZELLE = 40; // Rastergröße in Metern

export const STRASSEN = [
  // [Breite m, Fahrbahnfarbe, Randfarbe, Name]
  [15, '#b9b3aa', '#8f887f', 'Hauptstraße'],
  [13, '#c1bbb2', '#958e85', 'Straße'],
  [11, '#c9c3ba', '#9c958c', 'Straße'],
  [8.5, '#d3cdc4', '#a59e95', 'Wohnstraße'],
  [7, '#e6dccb', '#b8ad9b', 'Spielstraße'],
  [5, '#d8d2c9', '#aaa39a', 'Zufahrt'],
  [8, '#efe6d6', '#cbbfa9', 'Fußgängerzone'],
  [3, '#f3ecdf', '#cfc4b1', 'Fußweg'],
  [2.6, '#e8b8a8', '#c99886', 'Radweg'],
  [3.2, '#e3dccf', '#a99f8f', 'Treppe'],
  [3.4, '#d9ccb2', '#b5a688', 'Feldweg'],
];

let weltPromise = null;

export function ladeWelt(adresse = null) {
  if (!weltPromise) {
    weltPromise = fetch(adresse || new URL('heilbronn/karte.json', document.baseURI))
      .then((r) => {
        if (!r.ok) throw new Error('Karte fehlt');
        return r.json();
      })
      .then(baueWelt);
  }
  return weltPromise;
}

function bbox(c) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < c.length; i += 2) {
    if (c[i] < x0) x0 = c[i];
    if (c[i] > x1) x1 = c[i];
    if (c[i + 1] < y0) y0 = c[i + 1];
    if (c[i + 1] > y1) y1 = c[i + 1];
  }
  return [x0, y0, x1, y1];
}

function zuMetern(arr, e) {
  const out = new Float32Array(arr.length);
  for (let i = 0; i < arr.length; i++) out[i] = arr[i] * e;
  return out;
}

export function punktInPoly(x, y, c) {
  let drin = false;
  for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) {
    const xi = c[i], yi = c[i + 1], xj = c[j], yj = c[j + 1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) drin = !drin;
  }
  return drin;
}

function abstandZuStrecke(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const l2 = dx * dx + dy * dy || 1e-9;
  let t = ((px - x1) * dx + (py - y1) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  const qx = x1 + t * dx, qy = y1 + t * dy;
  return Math.hypot(px - qx, py - qy);
}

// Deterministischer Zufall
export function zufall(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

class Raster {
  constructor(breite, hoehe) {
    this.nx = Math.ceil(breite / ZELLE) + 4;
    this.ny = Math.ceil(hoehe / ZELLE) + 4;
    this.zellen = new Map();
  }
  key(cx, cy) {
    return cx * 10000 + cy;
  }
  add(bb, id) {
    const cx0 = Math.floor(bb[0] / ZELLE), cy0 = Math.floor(bb[1] / ZELLE), cx1 = Math.floor(bb[2] / ZELLE), cy1 = Math.floor(bb[3] / ZELLE);
    for (let cx = cx0; cx <= cx1; cx++)
      for (let cy = cy0; cy <= cy1; cy++) {
        const k = this.key(cx, cy);
        let l = this.zellen.get(k);
        if (!l) this.zellen.set(k, (l = []));
        l.push(id);
      }
  }
  // Alle IDs im Rechteck (ohne Doppelte)
  abfrage(x0, y0, x1, y1, ziel = new Set()) {
    const cx0 = Math.floor(x0 / ZELLE), cy0 = Math.floor(y0 / ZELLE), cx1 = Math.floor(x1 / ZELLE), cy1 = Math.floor(y1 / ZELLE);
    for (let cx = cx0; cx <= cx1; cx++)
      for (let cy = cy0; cy <= cy1; cy++) {
        const l = this.zellen.get(this.key(cx, cy));
        if (l) for (const id of l) ziel.add(id);
      }
    return ziel;
  }
  punkt(x, y) {
    return this.zellen.get(this.key(Math.floor(x / ZELLE), Math.floor(y / ZELLE))) || [];
  }
}

function baueWelt(roh) {
  const e = roh.meta.einheit;
  const W = { meta: roh.meta, breite: roh.meta.breite, hoehe: roh.meta.hoehe };

  // Gebäude
  W.gebaeude = roh.gebaeude.map(([art, h, c], i) => {
    const m = zuMetern(c, e);
    return { id: i, art, h, c: m, bb: bbox(m) };
  });
  // Straßen
  W.strassen = roh.strassen.map(([klasse, flags, c], i) => {
    const m = zuMetern(c, e);
    return { id: i, klasse, flags, c: m, bb: bbox(m), roh: c };
  });
  W.flaechen = roh.flaechen.map(([art, c], i) => {
    const m = zuMetern(c, e);
    return { id: i, art, c: m, bb: bbox(m) };
  });
  W.wasser = roh.wasser.map((ringe, i) => {
    const r = ringe.map((c) => zuMetern(c, e));
    const bb = bbox(r.reduce((a, b) => a.concat(Array.from(b)), []));
    return { id: i, ringe: r, bb };
  });
  W.gleise = roh.gleise.map(([art, c], i) => {
    const m = zuMetern(c, e);
    return { id: i, art, c: m, bb: bbox(m) };
  });
  W.orte = Object.fromEntries(Object.entries(roh.orte).map(([n, [x, y, art]]) => [n, { x: x * e, y: y * e, art }]));

  // Bäume: aus OSM plus gestreut in Parks und Wäldern
  const baeume = [];
  for (let i = 0; i < roh.baeume.length; i += 2) baeume.push(roh.baeume[i] * e, roh.baeume[i + 1] * e);
  W.flaechen.forEach((f, n) => {
    const dicht = f.art === 'wald' ? 9 : f.art === 'park' || f.art === 'friedhof' ? 15 : f.art === 'wiese' ? 30 : 0;
    if (!dicht) return;
    const [x0, y0, x1, y1] = f.bb;
    if ((x1 - x0) * (y1 - y0) > 400000) return;
    for (let x = x0 + dicht / 2; x < x1; x += dicht)
      for (let y = y0 + dicht / 2; y < y1; y += dicht) {
        const jx = x + (zufall(n * 7.1 + x * 0.37 + y) - 0.5) * dicht * 0.8;
        const jy = y + (zufall(n * 3.3 + y * 0.41 + x) - 0.5) * dicht * 0.8;
        if (zufall(jx * 1.7 + jy) < 0.35) continue;
        if (punktInPoly(jx, jy, f.c)) baeume.push(jx, jy);
      }
  });
  W.baeume = new Float32Array(baeume);

  // Raster
  const mk = () => new Raster(W.breite, W.hoehe);
  W.r = { gebaeude: mk(), strassen: mk(), flaechen: mk(), wasser: mk(), gleise: mk(), baeume: mk(), bruecken: mk() };
  W.gebaeude.forEach((g) => W.r.gebaeude.add(g.bb, g.id));
  W.strassen.forEach((s) => {
    W.r.strassen.add(s.bb, s.id);
    if (s.flags & 1) W.r.bruecken.add([s.bb[0] - 6, s.bb[1] - 6, s.bb[2] + 6, s.bb[3] + 6], s.id);
  });
  W.flaechen.forEach((f) => W.r.flaechen.add(f.bb, f.id));
  W.wasser.forEach((w) => W.r.wasser.add(w.bb, w.id));
  W.gleise.forEach((g) => W.r.gleise.add(g.bb, g.id));
  for (let i = 0; i < W.baeume.length; i += 2) W.r.baeume.add([W.baeume[i], W.baeume[i + 1], W.baeume[i], W.baeume[i + 1]], i / 2);

  baueWegenetz(W);
  return W;
}

/* ------------------------------------------------------------------ Kollision */

// Garagen, Dächer (Bahnsteigdächer) und Unterführungen sperren nicht
const SPERRT = (g) => g.art !== 7;

export function gebaeudeBei(W, x, y) {
  for (const id of W.r.gebaeude.punkt(x, y)) {
    const g = W.gebaeude[id];
    if (!SPERRT(g)) continue;
    if (x < g.bb[0] || x > g.bb[2] || y < g.bb[1] || y > g.bb[3]) continue;
    if (punktInPoly(x, y, g.c)) return g;
  }
  return null;
}

export function imWasser(W, x, y) {
  for (const id of W.r.wasser.punkt(x, y)) {
    const w = W.wasser[id];
    if (x < w.bb[0] || x > w.bb[2] || y < w.bb[1] || y > w.bb[3]) continue;
    let drin = false;
    for (const ring of w.ringe) if (punktInPoly(x, y, ring)) drin = !drin;
    if (drin) return true;
  }
  return false;
}

export function aufBruecke(W, x, y) {
  for (const id of W.r.bruecken.punkt(x, y)) {
    const s = W.strassen[id];
    const halb = STRASSEN[s.klasse][0] / 2 + 1.2;
    const c = s.c;
    for (let i = 0; i < c.length - 2; i += 2) if (abstandZuStrecke(x, y, c[i], c[i + 1], c[i + 2], c[i + 3]) < halb) return true;
  }
  return false;
}

export function gesperrt(W, x, y) {
  if (x < 0 || y < 0 || x > W.breite || y > W.hoehe) return true;
  if (gebaeudeBei(W, x, y)) return true;
  if (imWasser(W, x, y) && !aufBruecke(W, x, y)) return true;
  return false;
}

// Nächster begehbarer Punkt (Spirale), z. B. für Stationen und Tipp-Ziele
export function freierPunkt(W, x, y, maxR = 40) {
  if (!gesperrt(W, x, y)) return [x, y];
  for (let r = 1.5; r <= maxR; r += 1.5) {
    const n = Math.max(8, Math.round(r * 2));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (!gesperrt(W, px, py)) return [px, py];
    }
  }
  return [x, y];
}

// Ist die gerade Linie frei? (Abtastung alle 1 m)
export function sichtfrei(W, x1, y1, x2, y2) {
  const d = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.ceil(d);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (gesperrt(W, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) return false;
  }
  return true;
}

/* ------------------------------------------------------------------ Wegenetz */

function baueWegenetz(W) {
  const e = W.meta.einheit;
  const index = new Map();
  const xs = [], ys = [], nachbarn = [];
  const knoten = (rx, ry) => {
    const k = rx * 100000 + ry;
    let i = index.get(k);
    if (i === undefined) {
      i = xs.length;
      index.set(k, i);
      xs.push(rx * e);
      ys.push(ry * e);
      nachbarn.push([]);
    }
    return i;
  };
  for (const s of W.strassen) {
    if (s.flags & 2) continue; // Tunnel
    const c = s.roh;
    let vorher = knoten(c[0], c[1]);
    for (let i = 2; i < c.length; i += 2) {
      const n = knoten(c[i], c[i + 1]);
      if (n !== vorher) {
        const d = Math.hypot(xs[n] - xs[vorher], ys[n] - ys[vorher]);
        // Fußwege leicht bevorzugen, Hauptstraßen leicht meiden (Gehwege sind ja da, aber laut)
        const f = s.flags & 4 ? 0.9 : s.klasse <= 1 ? 1.15 : 1;
        nachbarn[vorher].push(n, d * f);
        nachbarn[n].push(vorher, d * f);
      }
      vorher = n;
    }
  }
  W.netz = { xs: Float32Array.from(xs), ys: Float32Array.from(ys), nachbarn, raster: new Raster(W.breite, W.hoehe) };
  for (let i = 0; i < xs.length; i++) W.netz.raster.add([xs[i], ys[i], xs[i], ys[i]], i);
}

export function naechsterKnoten(W, x, y, nurFrei = false) {
  const N = W.netz;
  let best = -1, bd = Infinity;
  for (let r = 1; r <= 6 && best < 0; r++) {
    const kandidaten = N.raster.abfrage(x - ZELLE * r, y - ZELLE * r, x + ZELLE * r, y + ZELLE * r);
    for (const i of kandidaten) {
      if (!N.nachbarn[i].length) continue;
      const d = Math.hypot(N.xs[i] - x, N.ys[i] - y);
      if (d < bd && (!nurFrei || sichtfrei(W, x, y, N.xs[i], N.ys[i]))) {
        bd = d;
        best = i;
      }
    }
  }
  return best;
}

class Heap {
  constructor() {
    this.a = [];
  }
  push(k, p) {
    const a = this.a;
    a.push([p, k]);
    let i = a.length - 1;
    while (i > 0) {
      const j = (i - 1) >> 1;
      if (a[j][0] <= a[i][0]) break;
      [a[i], a[j]] = [a[j], a[i]];
      i = j;
    }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top[1];
  }
  get leer() {
    return !this.a.length;
  }
}

// A* zwischen zwei Knoten; liefert [[x, y], …] oder null
export function wegSuchen(W, start, ziel) {
  const N = W.netz;
  if (start < 0 || ziel < 0) return null;
  const g = new Map([[start, 0]]);
  const von = new Map();
  const h = (i) => Math.hypot(N.xs[i] - N.xs[ziel], N.ys[i] - N.ys[ziel]) * 0.9;
  const heap = new Heap();
  heap.push(start, h(start));
  const fertig = new Set();
  let schritte = 0;
  while (!heap.leer && schritte++ < 60000) {
    const i = heap.pop();
    if (i === ziel) break;
    if (fertig.has(i)) continue;
    fertig.add(i);
    const nb = N.nachbarn[i];
    const gi = g.get(i);
    for (let k = 0; k < nb.length; k += 2) {
      const n = nb[k];
      const ng = gi + nb[k + 1];
      if (ng < (g.get(n) ?? Infinity)) {
        g.set(n, ng);
        von.set(n, i);
        heap.push(n, ng + h(n));
      }
    }
  }
  if (!g.has(ziel)) return null;
  const pfad = [];
  for (let i = ziel; i !== undefined; i = von.get(i)) {
    pfad.push([N.xs[i], N.ys[i]]);
    if (i === start) break;
  }
  return pfad.reverse();
}

// Weg von einem beliebigen Punkt zu einem beliebigen Punkt (über das Netz)
export function wegVonNach(W, x1, y1, x2, y2) {
  if (Math.hypot(x2 - x1, y2 - y1) < 60 && sichtfrei(W, x1, y1, x2, y2)) return [[x1, y1], [x2, y2]];
  const a = naechsterKnoten(W, x1, y1, true);
  const b = naechsterKnoten(W, x2, y2);
  const mitte = wegSuchen(W, a >= 0 ? a : naechsterKnoten(W, x1, y1), b);
  if (!mitte) return null;
  return [[x1, y1], ...mitte, [x2, y2]];
}

export function weglaenge(pfad) {
  let l = 0;
  for (let i = 1; i < pfad.length; i++) l += Math.hypot(pfad[i][0] - pfad[i - 1][0], pfad[i][1] - pfad[i - 1][1]);
  return l;
}
