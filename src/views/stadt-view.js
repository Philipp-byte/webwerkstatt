// Die Stadt: Mit der eigenen Figur durch Heilbronn laufen – vom Hauptbahnhof zur
// Johann-Jakob-Widmann-Schule. Achtzehn Stationen (heilbronn.json), an jeder ein Gespinst,
// eine Szene, ein echtes Foto und der Weg durch das Kapitel (Lektionen, Hinterhalte, Duell).
//
// Steuerung: WASD/Pfeile (Umschalt = rennen), Tippen/Klicken = hinlaufen, E/Enter = Station,
// M = Stadtplan, +/− oder Mausrad = Zoom.

import { ladeWelt, gesperrt, freierPunkt, wegVonNach, naechsterKnoten, sichtfrei, punktInPoly, zufall, weglaenge, gebaeudeBei } from '../stadt/welt.js';
import { KachelCache, baueUebersicht } from '../stadt/render.js';
import { zeichneWahrzeichen, HOEHE, wahrzeichenBuehne } from '../stadt/wahrzeichen.js';
import { drawAvatar, avatarPortrait, NPC, passant, BELOHNUNGEN } from '../stadt/avatar.js';
import { entdeckungenAus } from '../stadt/entdeckungen.js';
import { loadHeilbronn, loadAlleKapitel, alleOrte, loadFiguren, poolFuer } from '../content.js';
import { getState, getAvatar, getStadt, setStadtPos, setStadtFlag, belohnungErhalten, istLehrkraft, setEinleitungGesehen, addStadtSchritte, setStadtKnoten, knotenLoesen, vergibXp, frageGestellt, zaehle, entdecken, meilensteinePruefen } from '../store.js';
import { renderStep } from '../engine/steps.js';
import { antwort as leitnerAntwort, faellig } from '../gamification/leitner.js';
import { stimmeFuer, blaseEinhaengen } from '../engine/figuren.js';
import { verarbeiteXp, meldeMeilensteine } from './lesson-view.js';
import { kapitelFrei, kapitelStand } from '../progress.js';
import { wegFuer } from '../engine/weg.js';
import { sigilSvg, farbeVon } from '../engine/sigil.js';
import { escapeHtml } from '../engine/markdown.js';
import { sound } from '../gamification/sound.js';
import { toast } from '../gamification/celebrate.js';

const ZOOM_MIN = 1.2;
const ZOOM_MAX = 8;
const FIGUR = 0.15; // Figurengröße je Pixel/Meter
const TEMPO = 5.2; // m/s
const RENNEN = 9.5;
const STATION_RADIUS = 16;
const STUFEN = [1.2, 2, 3.2, 5, 8]; // Gerätepixel je Meter, in denen Kacheln gerendert werden

let fotosCache = null;
let manifestCache = null;
async function ladeManifest() {
  if (!manifestCache) manifestCache = fetch(new URL('figuren/manifest.json', document.baseURI)).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return manifestCache;
}
async function ladeFotos() {
  if (!fotosCache) fotosCache = fetch(new URL('heilbronn/fotos.json', document.baseURI)).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return fotosCache;
}

function sigilBild(id) {
  const html = sigilSvg(id, { groesse: 64 });
  let svg = html.match(/<svg[\s\S]*<\/svg>/)[0].replace(/currentColor/g, farbeVon(id));
  svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" ');
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return img;
}

function bild(url) {
  const img = new Image();
  img.src = new URL(url, document.baseURI).href;
  return img;
}

export async function renderStadt(app) {
  if (!getAvatar()) {
    location.replace('#/figur');
    return null;
  }
  app.innerHTML = '<p class="laden">Heilbronn lädt …</p>';
  const [W, hn, kapitel, orte, figurenDaten, fotos, manifest] = await Promise.all([ladeWelt(), loadHeilbronn(), loadAlleKapitel(), alleOrte(), loadFiguren(), ladeFotos(), ladeManifest()]);
  const FIG = figurenDaten.figuren;
  const E = W.meta.einheit;
  document.body.classList.add('stadt-aktiv');

  /* ------------------------------------------------------------ Stationen */
  const stationen = hn.stationen.map((st, i) => {
    const [px, py] = freierPunkt(W, st.pos[0] * E, st.pos[1] * E);
    const k = kapitel.find((x) => x.id === st.chapter);
    const ort = orte.find((o) => o.chapter === st.chapter);
    // Das Wahrzeichen steht an der Südfront seines Gebäudes (wie ein Gebäude in Schrägansicht)
    let wx = st.wahrzeichen[0] * E, wy = st.wahrzeichen[1] * E;
    const geb = gebaeudeBei(W, wx, wy);
    if (geb && geb.bb[3] - wy < 60) wy = geb.bb[3] + 1;
    return { ...st, i, px, py, wx, wy, kapitel: k, ort, gespinst: ort?.gespinst };
  });
  function status(st) {
    const s = getState();
    if (s.boss[st.chapter]?.passed) return 'befreit';
    if (kapitelFrei(st.i, kapitel)) return stationen.findIndex((x) => !getState().boss[x.chapter]?.passed) === st.i ? 'aktuell' : 'offen';
    return 'gesperrt';
  }
  const aktuelle = () => stationen.find((st) => status(st) === 'aktuell') || null;

  /* ------------------------------------------------------------ Robbys Tipps */
  function robbyTipp() {
    const a = aktuelle();
    const tipps = [];
    if (a) {
      const d = leit ? weglaenge(leit) : Math.hypot(a.px - spieler.x, a.py - spieler.y);
      if (d < 20) tipps.push(`Wir sind da! Drück E (oder tipp auf die Station), dann geht’s los.`);
      else tipps.push(`Folge der goldenen Spur – noch etwa ${Math.round(d / 10) * 10} m bis ${a.name}.`);
      const offen = (getStadt().knoten?.[a.id] || []).filter((k) => !k.geloest).length;
      if (offen) tipps.push(`Auf dem Weg liegen noch ${offen === 1 ? 'ein Knoten' : `${offen} Knoten`} von Seidra. Lauf drüber, dann lösen wir sie!`);
    } else tipps.push('Alle Stationen leuchten. Lust, noch ein paar Orte zu entdecken?');
    let nah = null, nd = 70;
    for (const e of entdeckungen) {
      if (istEntdeckt(e)) continue;
      const d = Math.hypot(e.tx - spieler.x, e.ty - spieler.y);
      if (d < nd) {
        nd = d;
        nah = e;
      }
    }
    if (nah) {
      const w = Math.atan2(nah.ty - spieler.y, nah.tx - spieler.x);
      const richtung = ['Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten', 'Norden', 'Nordosten'][(Math.round(w / (Math.PI / 4)) + 8) % 8];
      tipps.push(`Mein Sensor piept: Richtung ${richtung} gibt’s was zu entdecken. Siehst du das Fragezeichen?`);
    }
    const neu = getStadt().belohnungen.length;
    if (neu) tipps.push('Schon die Garderobe (👕) ausprobiert? Deine Belohnungen warten dort.');
    tipps.push('Sprich Leute in der Stadt an – manche wissen echt was über Heilbronn.');
    return tipps[robbyTippNr++ % tipps.length];
  }

  /* ------------------------------------------------------------ Entdeckungen */
  const entdeckungen = entdeckungenAus(W);
  // Liegt der Ort in einem Gebäude (Museum, Bühne), zählt der nächste begehbare Punkt davor
  for (const e of entdeckungen) [e.tx, e.ty] = freierPunkt(W, e.x, e.y, 40);
  const istEntdeckt = (e) => !!getStadt().entdeckt?.[e.name];
  const anzahlEntdeckt = () => entdeckungen.filter(istEntdeckt).length;
  let entdeckSperre = 0;
  function entdecke(e) {
    if (!entdecken(e.name)) return;
    const n = anzahlEntdeckt();
    vergibXp(5, { key: `entdeckt:${e.name}` });
    sound.xp?.();
    toast({ titel: `Entdeckt: ${e.name}`, text: `${e.artName} · ${e.text} (+5 XP · ${n} / ${entdeckungen.length})`, icon: e.icon, art: 'ok', dauer: 4500 });
    meldeMeilensteine(meilensteinePruefen({ ereignis: 'entdeckt' }));
  }

  /* ------------------------------------------------------------ DOM */
  app.innerHTML = `
    <div class="stadt" id="stadt">
      <canvas class="stadt-canvas" id="cv" tabindex="0" aria-label="Heilbronn – Spielkarte. Laufen mit Pfeiltasten oder Tippen."></canvas>
      <div class="hud-ziel" id="ziel"></div>
      <div class="hud-knoepfe">
        <button class="hud-knopf" type="button" id="k-karte" title="Stadtplan (M)">🗺️</button>
        <a class="hud-knopf" href="#/figur" title="Figur und Outfit">👕</a>
        <a class="hud-knopf" href="#/projekt" title="Deine FUNKEN-Website">🌐</a>
        <button class="hud-knopf" type="button" id="k-plus" title="Näher (+)">＋</button>
        <button class="hud-knopf" type="button" id="k-minus" title="Weiter weg (−)">－</button>
      </div>
      <canvas class="hud-mini" id="mini" width="180" height="180" title="Stadtplan öffnen"></canvas>
      <button class="hud-aktion" type="button" id="aktion" hidden></button>
      <div class="hud-dialog" id="dialog" hidden></div>
      <div class="stadt-panel" id="panel" hidden></div>
      <div class="stadt-plan" id="plan" hidden></div>
      <div class="hud-hilfe" id="hilfe">WASD/Pfeile laufen · Tippen = hinlaufen · E = Station · M = Stadtplan</div>
      <div class="hud-quelle">Karte © OpenStreetMap-Mitwirkende</div>
    </div>`;
  const wurzel = app.querySelector('#stadt');
  const cv = app.querySelector('#cv');
  const ctx = cv.getContext('2d');
  const mini = app.querySelector('#mini');
  const mctx = mini.getContext('2d');
  const elZiel = app.querySelector('#ziel');
  const elAktion = app.querySelector('#aktion');
  const elDialog = app.querySelector('#dialog');
  const elPanel = app.querySelector('#panel');
  const elPlan = app.querySelector('#plan');

  /* ------------------------------------------------------------ Zustand */
  const st0 = getStadt();
  const start = st0.pos || [hn.start[0] * E, hn.start[1] * E];
  const [sx0, sy0] = freierPunkt(W, start[0], start[1]);
  const spieler = { x: sx0, y: sy0, dir: 'vorne', frame: -1, phase: 0, laeuft: false };
  const robby = { x: sx0 + 3, y: sy0 - 2, bild: bild('figuren/robby/hallo-winken.png') };
  const kamera = { x: sx0, y: sy0, zoom: window.innerWidth < 700 ? 3.4 : 4 };
  let pfad = null; // Tipp-Ziel
  let tippZiel = null;
  let leit = null; // Leitlinie zur aktuellen Station
  let leitVon = null;
  let leitZeit = 0;
  const tasten = new Set();
  let dialogAktiv = false;
  let panelOffen = false;
  let t = 0;
  let laufend = true;
  let letzteSpeicherung = 0;
  let schritteSeitSpeichern = 0;
  let naheStation = null;
  let knotenOffen = false;
  let knotenSperre = 0;
  let stillZeit = 0;
  let robbyNaechster = 25;
  let robbyLetzter = 0;
  let robbyTippNr = 0;

  const cache = new KachelCache(W, 70);
  const uebersicht = baueUebersicht(W, 640);
  const sigille = {};
  for (const id of ['luecke', 'knoten', 'krakel', 'zerr', 'schwindel', 'blass', 'streu', 'quetsch', 'starr', 'seidra', 'funke']) sigille[id] = sigilBild(id);
  const portraits = {};
  const portrait = (wer) => {
    if (portraits[wer]) return portraits[wer];
    if (NPC[wer]) portraits[wer] = `<img src="${avatarPortrait(NPC[wer], 72)}" alt="">`;
    else if (wer === 'robby') portraits[wer] = `<img src="${new URL('figuren/robby/hallo-winken.png', document.baseURI).href}" alt="">`;
    else if (wer === 'ich') portraits[wer] = `<img src="${avatarPortrait(getAvatar(), 72)}" alt="">`;
    else if (wer === 'erzaehler') portraits[wer] = '<span class="dialog-erzaehler">🕯️</span>';
    else portraits[wer] = sigilSvg(wer, { groesse: 64 });
    return portraits[wer];
  };

  // Glitzerpunkte auf dem Neckar
  const glitzer = [];
  for (const wa of W.wasser) {
    const [x0, y0, x1, y1] = wa.bb;
    if ((x1 - x0) * (y1 - y0) > 3e6) continue;
    for (let x = x0; x < x1; x += 11)
      for (let y = y0; y < y1; y += 11) {
        const jx = x + zufall(x * 3 + y) * 9, jy = y + zufall(y * 7 + x) * 9;
        let drin = false;
        for (const r of wa.ringe) if (punktInPoly(jx, jy, r)) drin = !drin;
        if (drin) glitzer.push(jx, jy, zufall(jx + jy) * 6.28);
      }
  }

  /* ------------------------------------------------------------ Passanten und Stadtbahnen */
  const N = W.netz;
  const passanten = [];
  // Was Passanten sagen, wenn man sie antippt oder an ihnen vorbeiläuft
  const SPRUECHE = [
    'Grüß Gott! Schönes Wetter heute, oder?',
    'Die S4 kommt heute wieder pünktlich. Fast.',
    'Hast du schon das Käthchenhaus gesehen? Der Erker ist der Hammer.',
    'Mein Lieblingsplatz? Am Neckar, wenn die Sonne untergeht.',
    'Oben auf der Kilianskirche sitzt ein Männle. Schau mal hoch!',
    'Schau dir mal die Kunstuhr am Rathaus an – da bewegt sich was.',
    'Weißt du, wo es hier WLAN gibt?',
    'Meine Website lädt seit zehn Minuten. Ich glaub, ein Bild ist zu groß.',
    '404 – meinen Schlüssel finde ich auch nicht.',
    'Alt-Text ist kein Text von früher. Der ist für alle, die das Bild nicht sehen.',
    'Ich hab mein CSS mit !important repariert. Jetzt ist alles kaputt.',
    'Komisch, seit heute flackern die Anzeigetafeln.',
    'Hast du auch diese lila Fäden gesehen? Gruselig.',
    'Ich geh noch schnell zum Neckar, Enten gucken.',
    'Viel Glück an der Schule!',
    'Eine Spinnenkönigin? Pff. Gibt’s doch gar nicht.',
    'Heilbronn hat mehr Brunnen, als man denkt. Zähl mal mit!',
    'Flexbox? Ist das nicht so ein Turnprogramm?',
    'Ein Link ohne Ziel ist wie eine Brücke ins Nichts.',
    'Mein Neffe macht irgendwas mit Websites. Mit Netzen. Oder so.',
    'Am Wochenende ist hier Markt – frischer geht’s nicht.',
    'Kennst du den Götzenturm? Götz von Berlichingen, genau der.',
  ];
  const SPRUECHE_FREI = [
    'Die Lichter an den Stationen sind wieder an – warst du das?',
    'Ich hab gehört, jemand löst Seidras Knoten. Respekt!',
    'Seit gestern laden die Seiten wieder richtig. Endlich!',
  ];
  let spruchNr = Math.floor(Math.random() * SPRUECHE.length);
  let plauderSperre = 0;
  function sprich(p) {
    const frei = stationen.filter((st) => status(st) === 'befreit').length;
    const liste = frei >= 3 && spruchNr % 3 === 0 ? SPRUECHE_FREI : SPRUECHE;
    p.sagt = liste[spruchNr++ % liste.length];
    p.sagtBis = t + 4;
    sound.plapper?.();
  }
  function neuerPassant(nah) {
    for (let v = 0; v < 30; v++) {
      const a = zufall(t * 13 + v + passanten.length * 7) * Math.PI * 2;
      const r = nah ? 20 + zufall(v * 3.1 + t) * 110 : 110 + zufall(v * 5.3 + t) * 70;
      const k = naechsterKnoten(W, spieler.x + Math.cos(a) * r, spieler.y + Math.sin(a) * r);
      if (k < 0 || !N.nachbarn[k].length) continue;
      return { x: N.xs[k], y: N.ys[k], von: k, nach: k, cfg: passant(Math.floor(zufall(k + t) * 9999)), tempo: 1.1 + zufall(k) * 0.6, phase: zufall(k * 3) * 4, dir: 'vorne' };
    }
    return null;
  }
  for (let i = 0; i < 34; i++) {
    const p = neuerPassant(true);
    if (p) passanten.push(p);
  }
  function passantWeiter(p) {
    const nb = N.nachbarn[p.nach];
    if (!nb.length) return;
    let wahl = nb[Math.floor(zufall(p.nach * 1.7 + t) * (nb.length / 2)) * 2];
    if (wahl === p.von && nb.length > 2) wahl = nb[((nb.indexOf(wahl) + 2) % nb.length)];
    p.von = p.nach;
    p.nach = wahl;
  }

  // Stadtbahn: Gleisgraph aus den Straßenbahngleisen
  const tram = { xs: [], ys: [], nb: [] };
  {
    const idx = new Map();
    const knoten = (x, y) => {
      const k = Math.round(x * 2) * 100000 + Math.round(y * 2);
      let i = idx.get(k);
      if (i === undefined) {
        i = tram.xs.length;
        idx.set(k, i);
        tram.xs.push(x);
        tram.ys.push(y);
        tram.nb.push([]);
      }
      return i;
    };
    for (const g of W.gleise) {
      if (g.art !== 1) continue;
      let v = knoten(g.c[0], g.c[1]);
      for (let i = 2; i < g.c.length; i += 2) {
        const n = knoten(g.c[i], g.c[i + 1]);
        if (n !== v) {
          tram.nb[v].push(n);
          tram.nb[n].push(v);
        }
        v = n;
      }
    }
  }
  const bahnen = [];
  if (tram.xs.length > 10) {
    for (let b = 0; b < 4; b++) {
      const k = Math.floor(zufall(b * 9.7 + 1) * tram.xs.length);
      bahnen.push({ von: k, nach: tram.nb[k][0] ?? k, x: tram.xs[k], y: tram.ys[k], spur: [], halt: 0 });
    }
  }
  function bahnWeiter(b) {
    const nb = tram.nb[b.nach].filter((n) => n !== b.von);
    const liste = nb.length ? nb : tram.nb[b.nach];
    b.von = b.nach;
    b.nach = liste[Math.floor(zufall(b.von * 2.3 + t) * liste.length)] ?? b.von;
  }

  /* ------------------------------------------------------------ Größe */
  let dpr = 1;
  function groesse() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = wurzel.getBoundingClientRect();
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    cv.style.width = `${r.width}px`;
    cv.style.height = `${r.height}px`;
  }
  groesse();
  const ro = new ResizeObserver(groesse);
  ro.observe(wurzel);

  const welt2bild = (x, y) => [(x - kamera.x) * kamera.zoom * dpr + cv.width / 2, (y - kamera.y) * kamera.zoom * dpr + cv.height / 2];
  const bild2welt = (px, py) => [(px * dpr - cv.width / 2) / (kamera.zoom * dpr) + kamera.x, (py * dpr - cv.height / 2) / (kamera.zoom * dpr) + kamera.y];

  /* ------------------------------------------------------------ Eingabe */
  const tasteRunter = (e) => {
    if (dialogAktiv) {
      if ([' ', 'Enter', 'e', 'E', 'Escape'].includes(e.key)) {
        e.preventDefault();
        dialogWeiter();
      }
      return;
    }
    if (panelOffen || !elPlan.hidden) {
      if (e.key === 'Escape') {
        panelZu();
        planZu();
      }
      return;
    }
    if (e.target.closest?.('input, textarea')) return;
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', 'shift'].includes(k)) {
      tasten.add(k);
      if (k !== 'shift') {
        pfad = null;
        tippZiel = null;
      }
      e.preventDefault();
    }
    if ((k === 'e' || k === 'enter') && naheStation) {
      e.preventDefault();
      stationBetreten(naheStation);
    }
    if (k === 'm') planAuf();
    if (k === '+' || k === '=') zoom(1.2);
    if (k === '-') zoom(1 / 1.2);
  };
  const tasteHoch = (e) => tasten.delete(e.key.toLowerCase());
  window.addEventListener('keydown', tasteRunter);
  window.addEventListener('keyup', tasteHoch);
  window.addEventListener('blur', () => tasten.clear());

  function zoom(f) {
    kamera.zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, kamera.zoom * f));
  }
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12);
  }, { passive: false });
  app.querySelector('#k-plus').addEventListener('click', () => zoom(1.25));
  app.querySelector('#k-minus').addEventListener('click', () => zoom(1 / 1.25));
  app.querySelector('#k-karte').addEventListener('click', planAuf);
  mini.addEventListener('click', planAuf);

  // Tippen/Klicken: hinlaufen (oder Station antippen)
  let zeigerStart = null;
  // Zwei Finger: zoomen (Pinch)
  const finger = new Map();
  let pinchAbstand = 0;
  const fingerAbstand = () => {
    const [p, q] = [...finger.values()];
    return Math.hypot(p.x - q.x, p.y - q.y);
  };
  cv.addEventListener('pointerdown', (e) => {
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      cv.setPointerCapture(e.pointerId); // pointerup kommt auch außerhalb des Canvas an
    } catch {
      /* egal */
    }
    if (finger.size === 2) {
      pinchAbstand = fingerAbstand();
      zeigerStart = null;
      return;
    }
    zeigerStart = finger.size === 1 ? { x: e.clientX, y: e.clientY, zeit: performance.now() } : null;
    cv.focus();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!finger.has(e.pointerId)) return;
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (finger.size === 2 && pinchAbstand > 0) {
      const d = fingerAbstand();
      if (d > 0) zoom(d / pinchAbstand);
      pinchAbstand = d;
    }
  });
  const fingerWeg = (e) => {
    finger.delete(e.pointerId);
    if (finger.size < 2) pinchAbstand = 0;
  };
  cv.addEventListener('pointercancel', fingerWeg);
  cv.addEventListener('pointerup', (e) => {
    fingerWeg(e);
    if (!zeigerStart || dialogAktiv) return;
    const bew = Math.hypot(e.clientX - zeigerStart.x, e.clientY - zeigerStart.y);
    zeigerStart = null;
    if (bew > 12) return;
    const r = cv.getBoundingClientRect();
    const [wx, wy] = bild2welt(e.clientX - r.left, e.clientY - r.top);
    // Passant angetippt? Dann sagt die Person etwas
    for (const p of passanten) {
      if (Math.abs(p.x - wx) < 3 && wy < p.y + 1.5 && wy > p.y - 11) {
        if (Math.hypot(p.x - spieler.x, p.y - spieler.y) < 90) {
          sprich(p);
          return;
        }
      }
    }
    // Station angetippt?
    for (const st of stationen) {
      if (Math.hypot(st.px - wx, st.py - wy) < 14 || Math.hypot(st.wx - wx, st.wy - 10 - wy) < 18) {
        if (Math.hypot(st.px - spieler.x, st.py - spieler.y) < STATION_RADIUS) {
          stationBetreten(st);
          return;
        }
        laufeZu(st.px, st.py);
        return;
      }
    }
    laufeZu(wx, wy);
  });

  // Nur im Entwicklungsserver: Zugriff für Tests
  if (import.meta.env?.DEV) window.__stadt = { passanten, welt2bild, spieler, kamera, robby, get dpr() { return dpr; }, get t() { return t; } };

  function laufeZu(x, y) {
    const [zx, zy] = freierPunkt(W, x, y, 25);
    const p = wegVonNach(W, spieler.x, spieler.y, zx, zy);
    if (!p) return;
    pfad = p.slice(1);
    tippZiel = [zx, zy];
  }

  /* ------------------------------------------------------------ Dialoge */
  let dialogZeilen = [];
  let dialogIndex = 0;
  let dialogFertig = null;
  let tipp = null;
  function dialog(zeilen) {
    return new Promise((resolve) => {
      dialogZeilen = zeilen.filter(Boolean);
      dialogIndex = 0;
      dialogFertig = resolve;
      dialogAktiv = true;
      tasten.clear();
      elDialog.hidden = false;
      zeigeZeile();
    });
  }
  function zeigeZeile() {
    const z = dialogZeilen[dialogIndex];
    if (!z) return dialogEnde();
    const f = FIG[z.wer];
    const name = z.wer === 'erzaehler' ? 'Heilbronn' : z.wer === 'ich' ? getState().name || 'Du' : f?.name || z.wer;
    const titel = z.wer === 'erzaehler' ? '' : f?.titel || '';
    const gespinst = f?.rolle === 'gespinst';
    elDialog.className = `hud-dialog ${gespinst ? 'dialog-spott' : z.wer === 'erzaehler' ? 'dialog-erzaehler-zeile' : 'dialog-lob'}`;
    elDialog.innerHTML = `<div class="dialog-bild">${portrait(z.wer)}</div>
      <div class="dialog-text"><div class="dialog-wer" style="color:${f?.farbe || '#ffc53d'}">${escapeHtml(name)}${titel ? ` <small>· ${escapeHtml(titel)}</small>` : ''}</div><p id="dialog-p"></p></div>
      <button class="dialog-weiter" type="button" id="dialog-weiter" aria-label="Weiter">${dialogIndex === dialogZeilen.length - 1 ? '✓' : '›'}</button>`;
    const p = elDialog.querySelector('#dialog-p');
    const text = z.text;
    let n = 0;
    clearInterval(tipp);
    tipp = setInterval(() => {
      n += 2;
      p.textContent = text.slice(0, n);
      if (n >= text.length) {
        clearInterval(tipp);
        tipp = null;
      }
    }, 22);
    elDialog.querySelector('#dialog-weiter').addEventListener('click', dialogWeiter);
    elDialog.onclick = (e) => {
      if (e.target.id !== 'dialog-weiter') dialogWeiter();
    };
    if (gespinst) sound.falsch?.();
    else sound.klick?.();
  }
  function dialogWeiter() {
    if (tipp) {
      clearInterval(tipp);
      tipp = null;
      const p = elDialog.querySelector('#dialog-p');
      if (p) p.textContent = dialogZeilen[dialogIndex].text;
      return;
    }
    dialogIndex++;
    if (dialogIndex >= dialogZeilen.length) dialogEnde();
    else zeigeZeile();
  }
  function dialogEnde() {
    clearInterval(tipp);
    tipp = null;
    dialogAktiv = false;
    elDialog.hidden = true;
    elDialog.innerHTML = '';
    const f = dialogFertig;
    dialogFertig = null;
    f?.();
  }

  /* ------------------------------------------------------------ Station */
  async function stationBetreten(st) {
    if (dialogAktiv || panelOffen) return;
    const stat = status(st);
    if (stat === 'gesperrt') {
      const vor = stationen[st.i - 1];
      toast({ titel: 'Das Netz ist zu dicht', text: `Erst ${vor ? `Station ${vor.nr} · ${vor.name}` : 'die vorherige Station'} befreien.`, icon: '🕸️', art: 'fehler' });
      return;
    }
    if (stat !== 'befreit' && !getStadt().ankunft[st.id]) {
      await dialog(st.ankunft);
      setStadtFlag('ankunft', st.id);
      setEinleitungGesehen(st.chapter);
    }
    zeigePanel(st);
  }

  async function zeigePanel(st) {
    panelOffen = true;
    tasten.clear();
    const stat = status(st);
    const foto = fotos[st.id];
    // Ohne Foto: gezeichnetes Bild der Station (Grafik-Pipeline), wenn vorhanden
    const zustand = stat === 'befreit' ? 'frei' : 'netz';
    const gezeichnet = !foto && manifest.orte?.[st.chapter]?.includes(zustand) ? new URL(`orte/${st.chapter}/${zustand}.webp`, document.baseURI).href : null;
    const g = FIG[st.gespinst];
    let wegHtml = '';
    let naechsteHref = null;
    if (st.kapitel && stat !== 'gesperrt') {
      const { eintraege, naechste } = await wegFuer(st.kapitel, st.ort, { kapitelIstFrei: true });
      naechsteHref = naechste?.href || null;
      wegHtml = `<ol class="panel-weg">${eintraege
        .map((e) => {
          const icon = e.status === 'erledigt' ? '✓' : e.status === 'gesperrt' ? '🔒' : e.art === 'duell' ? '⚔️' : e.art === 'hinterhalt' || e.art === 'sturm' ? e.icon || '⚡' : e.nr || '•';
          const inhalt = `<span class="pw-icon">${icon}</span><span class="pw-text"><strong>${escapeHtml(e.titel)}</strong><small>${escapeHtml(e.untertitel || '')}</small></span>`;
          return `<li class="pw-${e.status} pw-${e.art}">${e.status === 'gesperrt' ? `<span class="pw-zeile">${inhalt}</span>` : `<a class="pw-zeile" href="${e.href}">${inhalt}</a>`}</li>`;
        })
        .join('')}</ol>`;
    }
    const stand = st.kapitel ? kapitelStand(st.kapitel) : null;
    const belohnung = BELOHNUNGEN[st.belohnung];
    const hat = getStadt().belohnungen.includes(st.belohnung);
    elPanel.innerHTML = `
      <div class="panel-karte" role="dialog" aria-label="Station ${st.nr}: ${escapeHtml(st.name)}">
        <button class="panel-zu" type="button" id="panel-zu" aria-label="Schließen">✕</button>
        <div class="panel-foto">${foto ? `<img src="${new URL(`heilbronn/fotos/${foto.datei}`, document.baseURI).href}" alt="${escapeHtml(st.name)}"><span class="panel-nachweis">Foto: ${escapeHtml(foto.autor)} · ${escapeHtml(foto.lizenz)} · ${foto.quelle ? `<a href="${escapeHtml(foto.quelle)}" target="_blank" rel="noopener">Wikimedia Commons</a>` : 'Wikimedia Commons'}</span>` : `${gezeichnet ? `<img src="${gezeichnet}" alt="${escapeHtml(st.name)}">` : `<canvas class="panel-buehne" aria-label="${escapeHtml(st.name)} (Zeichnung)"></canvas>`}`}
          <span class="panel-nr">Station ${st.nr} / ${stationen.length}</span></div>
        <div class="panel-inhalt">
          <div class="panel-kopf"><div><span class="chip" style="--f:${st.ort?.regionFarbe || '#9b8cff'}">${escapeHtml(st.ort?.regionName || '')} · ${escapeHtml(st.art)}</span><h2>${escapeHtml(st.name)}</h2></div>
            <span class="panel-status panel-${stat}">${stat === 'befreit' ? '✨ befreit' : stat === 'gesperrt' ? '🕸️ unter dem Netz' : `${sigilSvg(st.gespinst, { groesse: 28 })} ${escapeHtml(g?.name || '')} hält den Ort`}</span></div>
          <div class="panel-fakt"><strong>Wusstest du?</strong> ${escapeHtml(st.fakt)}</div>
          ${st.kapitel ? `<div class="panel-kapitel"><span>📘 ${escapeHtml(st.kapitel.title || st.kapitel.titel || '')}</span>${stand ? `<span>${stand.erledigt} / ${stand.gesamt} Lektionen</span>` : ''}</div>` : ''}
          ${stat === 'befreit' && st.ort?.regel ? `<div class="panel-regel"><strong>Regel des Ortes</strong><p>${escapeHtml(st.ort.regel)}</p></div>` : ''}
          ${wegHtml}
          <div class="panel-knoepfe">
            ${naechsteHref ? `<a class="btn btn-primaer btn-gross" href="${naechsteHref}">Weiter lernen ›</a>` : ''}
            <a class="btn btn-sekundaer" href="#/ort/${st.chapter}">Alles zur Station</a>
            ${stat !== 'befreit' ? `<button class="btn btn-geist" type="button" id="panel-szene">🎭 Szene nochmal</button>` : ''}
          </div>
          ${belohnung ? `<div class="panel-belohnung ${hat ? 'hat' : ''}">🎁 ${hat ? 'Erhalten' : 'Belohnung beim Befreien'}: <strong>${escapeHtml(belohnung.name)}</strong>${hat ? ' – <a href="#/figur">anziehen</a>' : ''}</div>` : ''}
        </div>
      </div>`;
    elPanel.hidden = false;
    const buehne = elPanel.querySelector('.panel-buehne');
    if (buehne) wahrzeichenBuehne(buehne, st.id, { befreit: stat === 'befreit', t: performance.now() / 1000 });
    elPanel.querySelector('#panel-zu').addEventListener('click', panelZu);
    elPanel.addEventListener('click', (e) => e.target === elPanel && panelZu());
    elPanel.querySelector('#panel-szene')?.addEventListener('click', async () => {
      panelZu();
      await dialog(st.ankunft);
      zeigePanel(st);
    });
    setStadtPos(spieler.x, spieler.y, { sofort: true });
  }
  function panelZu() {
    elPanel.hidden = true;
    elPanel.innerHTML = '';
    panelOffen = false;
    cv.focus();
  }

  /* ------------------------------------------------------------ Stadtplan */
  function planAuf() {
    if (dialogAktiv) return;
    tasten.clear();
    const s = getState();
    const zm = 1 / (W.breite / 640);
    elPlan.innerHTML = `<div class="plan-karte">
      <div class="plan-kopf"><h2>🗺️ Stadtplan Heilbronn</h2><span class="chip plan-entdeckt">🔍 ${anzahlEntdeckt()} / ${entdeckungen.length} entdeckt</span><button class="panel-zu" type="button" id="plan-zu" aria-label="Schließen">✕</button></div>
      <div class="plan-flaeche"><canvas id="plan-cv" width="${uebersicht.canvas.width}" height="${uebersicht.canvas.height}"></canvas>
        ${stationen.map((st) => {
          const stat = status(st);
          return `<button type="button" class="plan-punkt plan-${stat}" data-i="${st.i}" style="left:${(st.px * zm * 100) / 640}%;top:${(st.py * zm * 100) / uebersicht.canvas.height}%" title="${st.nr} · ${escapeHtml(st.name)}">${st.nr}</button>`;
        }).join('')}
        <span class="plan-ich" style="left:${(spieler.x * zm * 100) / 640}%;top:${(spieler.y * zm * 100) / uebersicht.canvas.height}%"></span>
      </div>
      <p class="plan-hinweis">Befreite Stationen sind Schnellreise-Punkte: antippen und hinspringen. Gold = befreit, orange = jetzt dran, lila = unter dem Netz.</p>
      <ol class="plan-liste">${stationen.map((st) => {
        const stat = status(st);
        return `<li class="plan-${stat}"><button type="button" data-i="${st.i}"><b>${st.nr}</b> ${escapeHtml(st.name)} <small>${stat === 'befreit' ? '✨' : stat === 'aktuell' ? '◀ jetzt' : stat === 'gesperrt' ? '🕸️' : ''}</small></button></li>`;
      }).join('')}</ol>
    </div>`;
    const pc = elPlan.querySelector('#plan-cv');
    const pctx = pc.getContext('2d');
    pctx.drawImage(uebersicht.canvas, 0, 0);
    // Route der Stationen
    pctx.strokeStyle = 'rgba(226,60,255,0.55)';
    pctx.setLineDash([6, 6]);
    pctx.lineWidth = 2;
    pctx.beginPath();
    stationen.forEach((st, i) => (i ? pctx.lineTo(st.px * zm, st.py * zm) : pctx.moveTo(st.px * zm, st.py * zm)));
    pctx.stroke();
    pctx.setLineDash([]);
    // Entdeckungen: gefunden = gold, offen = kleiner blauer Punkt
    for (const e of entdeckungen) {
      const da = istEntdeckt(e);
      pctx.fillStyle = da ? '#ffc53d' : 'rgba(63,176,255,0.75)';
      pctx.beginPath();
      pctx.arc(e.x * zm, e.y * zm, da ? 4.5 : 3, 0, Math.PI * 2);
      pctx.fill();
    }
    elPlan.hidden = false;
    elPlan.querySelector('#plan-zu').addEventListener('click', planZu);
    elPlan.addEventListener('click', (e) => e.target === elPlan && planZu());
    elPlan.querySelectorAll('[data-i]').forEach((b) =>
      b.addEventListener('click', () => {
        const st = stationen[+b.dataset.i];
        const stat = status(st);
        if (stat === 'befreit' || istLehrkraft() || st.i === 0) {
          spieler.x = st.px;
          spieler.y = st.py + 4;
          [spieler.x, spieler.y] = freierPunkt(W, spieler.x, spieler.y);
          kamera.x = spieler.x;
          kamera.y = spieler.y;
          robby.x = spieler.x + 3;
          robby.y = spieler.y;
          pfad = null;
          leit = null;
          sound.klick?.();
          planZu();
          toast({ titel: `Schnellreise: ${st.name}`, text: 'Mit der Stadtbahn ist alles nah.', icon: '🚋', art: 'ok' });
        } else {
          planZu();
          laufeZu(st.px, st.py);
          toast({ titel: `Unterwegs zu ${st.name}`, text: stat === 'gesperrt' ? 'Noch unter dem Netz – schau sie dir an, betreten geht erst später.' : 'Folge der goldenen Spur.', icon: '🚶', art: 'ok' });
        }
      })
    );
    void s;
  }
  function planZu() {
    elPlan.hidden = true;
    elPlan.innerHTML = '';
    cv.focus();
  }

  /* ------------------------------------------------------------ Netzknoten unterwegs */
  // Auf dem Weg zur nächsten Station liegen bis zu drei Knoten aus Seidras Netz. Wer
  // drüberläuft, löst eine kurze Aufgabe aus dem, was schon gelernt ist (Wiederholung).
  function legeKnoten(st, pfadListe) {
    const lang = weglaenge(pfadListe);
    if (lang < 140) return setStadtKnoten(st.id, []);
    const anteile = lang > 450 ? [0.3, 0.55, 0.8] : lang > 260 ? [0.4, 0.75] : [0.55];
    const liste = anteile.map((f) => {
      let rest = lang * f;
      for (let i = 1; i < pfadListe.length; i++) {
        const [x0, y0] = pfadListe[i - 1], [x1, y1] = pfadListe[i];
        const d = Math.hypot(x1 - x0, y1 - y0);
        if (rest <= d) {
          const t = d ? rest / d : 0;
          return { x: Math.round((x0 + (x1 - x0) * t) * 10) / 10, y: Math.round((y0 + (y1 - y0) * t) * 10) / 10, geloest: false };
        }
        rest -= d;
      }
      return null;
    }).filter(Boolean);
    setStadtKnoten(st.id, liste);
  }

  async function knotenAufgabe(st, index) {
    if (knotenOffen || t < knotenSperre) return;
    knotenOffen = true;
    tasten.clear();
    pfad = null;
    const s = getState();
    const ids = kapitel.filter((k) => s.boss[k.id]?.passed || k.lessons.some((l) => s.lessons[`${k.id}/${l}`]?.done)).map((k) => k.id);
    const pool = (await poolFuer(ids.length ? ids : [kapitel[0].id])).filter((f) => ['quiz', 'fill', 'bug'].includes(f.type));
    const dringend = new Set(faellig(s));
    const kandidaten = pool.filter((f) => !s.recentQuestions.includes(f.id));
    const vorne = kandidaten.filter((f) => dringend.has(f.konzept));
    const auswahl = (vorne.length ? vorne : kandidaten.length ? kandidaten : pool);
    const a = auswahl[Math.floor(Math.random() * auswahl.length)];
    if (!a) {
      knotenLoesen(st.id, index);
      knotenOffen = false;
      return;
    }
    const stimme = await stimmeFuer(st.chapter);
    const g = FIG[st.gespinst];
    elPanel.innerHTML = `<div class="panel-karte knoten-karte" role="dialog" aria-label="Netzknoten">
      <div class="knoten-kopf">${sigilSvg(st.gespinst, { groesse: 48 })}<div><span class="chip">Netzknoten · auf dem Weg zu ${escapeHtml(st.name)}</span><h2>${escapeHtml(g?.name || 'Ein Gespinst')} versperrt den Weg</h2></div>
        <button class="btn btn-geist btn-klein" type="button" id="knoten-spaeter">Später</button></div>
      <div class="karte schritt knoten-aufgabe" id="knoten-aufgabe"></div>
    </div>`;
    elPanel.hidden = false;
    panelOffen = true;
    const karte = elPanel.querySelector('#knoten-aufgabe');
    let versucht = false;
    let fehler = 0;
    const schliessen = () => {
      panelZu();
      knotenOffen = false;
      knotenSperre = t + 2.5;
    };
    elPanel.querySelector('#knoten-spaeter').addEventListener('click', () => {
      // ein Stück zurücktreten, damit der Knoten nicht sofort wieder auslöst
      schliessen();
    });
    renderStep(karte, a, {
      hints: false,
      allowSolution: false,
      solved: () => {
        frageGestellt(a.id);
        if (a.konzept) leitnerAntwort(getState(), a.konzept, !versucht);
        if (!versucht) zaehle('soundcheckCorrect');
        knotenLoesen(st.id, index);
        const erg = vergibXp(versucht ? 5 : 15, { key: `knoten:${st.id}:${index}` });
        verarbeiteXp(erg, karte);
        sound.richtig?.();
        const lob = stimme.erfolg();
        if (lob) blaseEinhaengen(karte, lob.id, lob.text, { art: 'lob', pose: lob.pose, klein: true });
        setTimeout(() => {
          schliessen();
          const rest = (getStadt().knoten?.[st.id] || []).filter((k) => !k.geloest).length;
          toast({ titel: 'Knoten gelöst!', text: rest ? `Noch ${rest} auf dem Weg zu ${st.name}.` : `Der Weg zu ${st.name} ist frei.`, icon: '🧵', art: 'ok' });
        }, 1400);
      },
      wrong: () => {
        versucht = true;
        fehler++;
        zaehle('wrong');
        sound.falsch?.();
        const spott = stimme.fehler(fehler);
        if (spott) blaseEinhaengen(karte, spott.id, spott.text, { art: 'spott', klein: true });
      },
    });
  }

  /* ------------------------------------------------------------ Ziel-Anzeige */
  let zielText = '';
  function zeigeZiel() {
    const a = aktuelle();
    let html;
    if (!a) html = `<span class="ziel-chip">Geschafft</span><strong>Heilbronn leuchtet!</strong><small>Alle 18 Stationen befreit. Deine Website ist online.</small>`;
    else {
      const d = leit ? weglaenge(leit) : Math.hypot(a.px - spieler.x, a.py - spieler.y);
      html = `<span class="ziel-chip">Station ${a.nr} / ${stationen.length}</span><strong>${escapeHtml(a.name)}</strong><small>${sigilSvg(a.gespinst, { groesse: 18 })} ${escapeHtml(FIG[a.gespinst]?.name || '')} · ${d < 20 ? 'du bist da' : `${Math.round(d / 10) * 10} m`}</small>`;
    }
    if (html !== zielText) {
      elZiel.innerHTML = html;
      zielText = html;
    }
  }

  /* ------------------------------------------------------------ Update */
  function update(dt) {
    t += dt;
    elAktion.style.visibility = dialogAktiv || panelOffen ? 'hidden' : '';
    let vx = 0, vy = 0;
    if (!dialogAktiv && !panelOffen && elPlan.hidden) {
      if (tasten.has('arrowleft') || tasten.has('a')) vx -= 1;
      if (tasten.has('arrowright') || tasten.has('d')) vx += 1;
      if (tasten.has('arrowup') || tasten.has('w')) vy -= 1;
      if (tasten.has('arrowdown') || tasten.has('s')) vy += 1;
      if (!vx && !vy && pfad?.length) {
        const [zx, zy] = pfad[0];
        const dx = zx - spieler.x, dy = zy - spieler.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.8) pfad.shift();
        else {
          vx = dx / d;
          vy = dy / d;
        }
        if (!pfad.length) {
          pfad = null;
          tippZiel = null;
        }
      }
    }
    const len = Math.hypot(vx, vy);
    spieler.laeuft = len > 0;
    if (len > 0) {
      const v = (tasten.has('shift') || (pfad && pfad.length > 6) ? RENNEN : TEMPO) * dt;
      vx = (vx / len) * v;
      vy = (vy / len) * v;
      const ax = spieler.x, ay = spieler.y;
      if (!gesperrt(W, spieler.x + vx, spieler.y)) spieler.x += vx;
      if (!gesperrt(W, spieler.x, spieler.y + vy)) spieler.y += vy;
      const bewegt = Math.hypot(spieler.x - ax, spieler.y - ay);
      if (bewegt < 0.001 && pfad) pfad.shift();
      schritteSeitSpeichern += bewegt;
      if (Math.abs(vx) > Math.abs(vy)) spieler.dir = vx < 0 ? 'links' : 'rechts';
      else spieler.dir = vy < 0 ? 'hinten' : 'vorne';
      spieler.phase += dt * (v / dt > TEMPO + 1 ? 13 : 9);
      spieler.frame = Math.floor(spieler.phase) % 4;
    } else spieler.frame = -1;

    // Robby schwebt hinterher
    const rx = spieler.x + (spieler.dir === 'links' ? 5 : -5), ry = spieler.y - 2;
    robby.x += (rx - robby.x) * Math.min(1, dt * 3);
    robby.y += (ry - robby.y) * Math.min(1, dt * 3);

    // Robby gibt ab und zu einen Tipp (nach 20 s Stillstand oder alle 90 s)
    stillZeit = spieler.laeuft ? 0 : stillZeit + dt;
    if (!dialogAktiv && !panelOffen && elPlan.hidden && t > robbyNaechster && (stillZeit > 20 || t - robbyLetzter > 90)) {
      const tipp = robbyTipp();
      if (tipp) {
        robby.sagt = tipp;
        robby.sagtBis = t + 6;
        robbyLetzter = t;
      }
      robbyNaechster = t + 30;
      stillZeit = 0;
    }

    // Kamera
    kamera.x += (spieler.x - kamera.x) * Math.min(1, dt * 6);
    kamera.y += (spieler.y - kamera.y) * Math.min(1, dt * 6);

    // Station in der Nähe?
    let nah = null;
    for (const st of stationen) if (Math.hypot(st.px - spieler.x, st.py - spieler.y) < STATION_RADIUS) nah = st;
    if (nah !== naheStation || (nah && elAktion.hidden && !dialogAktiv)) {
      naheStation = nah;
      if (nah && !dialogAktiv) {
        const stat = status(nah);
        elAktion.innerHTML = stat === 'gesperrt' ? `🕸️ ${escapeHtml(nah.name)} – noch unter dem Netz` : `<kbd>E</kbd> ${stat === 'befreit' ? '✨' : '⚔️'} ${escapeHtml(nah.name)} betreten`;
        elAktion.hidden = false;
        elAktion.classList.toggle('gesperrt', stat === 'gesperrt');
        if (stat === 'aktuell') sound.xp?.();
      } else elAktion.hidden = true;
    }

    // Leitlinie zur aktuellen Station
    const a = aktuelle();
    leitZeit -= dt;
    if (a && (leitZeit <= 0 || !leit) && (!leitVon || Math.hypot(leitVon[0] - spieler.x, leitVon[1] - spieler.y) > 10 || !leit)) {
      leitZeit = 1.2;
      leitVon = [spieler.x, spieler.y];
      leit = Math.hypot(a.px - spieler.x, a.py - spieler.y) < 12 ? null : wegVonNach(W, spieler.x, spieler.y, a.px, a.py);
      if (leit && a.i > 0 && !getStadt().knoten?.[a.id]) legeKnoten(a, leit);
    }
    // Netzknoten berühren
    if (!dialogAktiv && !panelOffen && !knotenOffen && a) {
      const liste = getStadt().knoten?.[a.id] || [];
      liste.forEach((k, i) => {
        if (!k.geloest && Math.hypot(k.x - spieler.x, k.y - spieler.y) < 4.5) knotenAufgabe(a, i);
      });
    }

    // Entdeckungen in der Nähe
    if (t > entdeckSperre && !dialogAktiv && !panelOffen && !knotenOffen) {
      entdeckSperre = t + 0.3;
      for (const e of entdeckungen) {
        if (Math.abs(e.tx - spieler.x) < 11 && Math.abs(e.ty - spieler.y) < 11 && Math.hypot(e.tx - spieler.x, e.ty - spieler.y) < 11 && !istEntdeckt(e)) {
          entdecke(e);
          break;
        }
      }
    }

    // Passanten
    for (const p of passanten) {
      // Wer gerade redet, bleibt stehen und schaut dich an
      if (p.sagtBis > t) {
        p.dir = Math.abs(spieler.x - p.x) > Math.abs(spieler.y - p.y) ? (spieler.x < p.x ? 'links' : 'rechts') : spieler.y < p.y ? 'hinten' : 'vorne';
        continue;
      }
      // Ab und zu sagt jemand im Vorbeigehen etwas
      if (t > plauderSperre && !dialogAktiv && !panelOffen && Math.hypot(p.x - spieler.x, p.y - spieler.y) < 3.5) {
        plauderSperre = t + 12;
        if (zufall(t * 7.3) < 0.5) sprich(p);
      }
      const zx = N.xs[p.nach], zy = N.ys[p.nach];
      const dx = zx - p.x, dy = zy - p.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.5) passantWeiter(p);
      else {
        const v = Math.min(d, p.tempo * dt);
        p.x += (dx / d) * v;
        p.y += (dy / d) * v;
        p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'links' : 'rechts') : dy < 0 ? 'hinten' : 'vorne';
        p.phase += dt * 7;
      }
      if (Math.hypot(p.x - spieler.x, p.y - spieler.y) > 200) Object.assign(p, neuerPassant(false) || p);
    }
    // Stadtbahnen
    for (const b of bahnen) {
      if (b.halt > 0) {
        b.halt -= dt;
        continue;
      }
      const zx = tram.xs[b.nach], zy = tram.ys[b.nach];
      const dx = zx - b.x, dy = zy - b.y;
      const d = Math.hypot(dx, dy);
      // Klingeln, wenn die Bahn nah an dir vorbeifährt
      if (!(b.bimmel > t) && Math.hypot(b.x - spieler.x, b.y - spieler.y) < 30) {
        b.bimmel = t + 25;
        sound.bimmel?.();
      }
      if (d < 0.6) {
        bahnWeiter(b);
        if (zufall(b.nach + t) < 0.004) b.halt = 4;
      } else {
        const v = Math.min(d, 8.5 * dt);
        b.x += (dx / d) * v;
        b.y += (dy / d) * v;
      }
      const l = b.spur[b.spur.length - 1];
      if (!l || Math.hypot(l[0] - b.x, l[1] - b.y) > 1.5) {
        b.spur.push([b.x, b.y]);
        if (b.spur.length > 22) b.spur.shift();
      }
    }

    // Speichern
    if (t - letzteSpeicherung > 10 && schritteSeitSpeichern > 2) {
      letzteSpeicherung = t;
      addStadtSchritte(schritteSeitSpeichern);
      schritteSeitSpeichern = 0;
      setStadtPos(spieler.x, spieler.y);
    }
    zeigeZiel();
  }

  /* ------------------------------------------------------------ Zeichnen */
  function zeichne() {
    const z = kamera.zoom * dpr;
    const breite = cv.width, hoehe = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#e7e0d2';
    ctx.fillRect(0, 0, breite, hoehe);

    // Kacheln
    const stufe = STUFEN.find((s) => s >= z * 0.9) || STUFEN[STUFEN.length - 1];
    const T = KachelCache.TILE;
    const m = T / stufe; // Meter je Kachel
    const skal = z / stufe;
    const x0 = kamera.x - breite / 2 / z, y0 = kamera.y - hoehe / 2 / z;
    const x1 = kamera.x + breite / 2 / z, y1 = kamera.y + hoehe / 2 / z;
    let neu = 0;
    for (let tx = Math.floor(x0 / m); tx <= Math.floor(x1 / m); tx++)
      for (let ty = Math.floor(y0 / m); ty <= Math.floor(y1 / m); ty++) {
        let k = cache.hole(tx, ty, stufe);
        if (!k && neu < 3) {
          k = cache.baue(tx, ty, stufe);
          neu++;
        }
        const [px, py] = welt2bild(tx * m, ty * m);
        if (k) ctx.drawImage(k, Math.floor(px), Math.floor(py), Math.ceil(T * skal) + 1, Math.ceil(T * skal) + 1);
        else {
          // grobe Vorschau aus der Übersicht, bis die Kachel fertig ist
          const uz = uebersicht.z;
          ctx.drawImage(uebersicht.canvas, tx * m * uz, ty * m * uz, m * uz, m * uz, Math.floor(px), Math.floor(py), Math.ceil(T * skal) + 1, Math.ceil(T * skal) + 1);
        }
      }

    // Glitzern auf dem Neckar
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < glitzer.length; i += 3) {
      const gx = glitzer[i], gy = glitzer[i + 1];
      if (gx < x0 - 5 || gx > x1 + 5 || gy < y0 - 5 || gy > y1 + 5) continue;
      const a = 0.5 + 0.5 * Math.sin(t * 1.7 + glitzer[i + 2]);
      if (a < 0.55) continue;
      const [px, py] = welt2bild(gx + Math.sin(t * 0.3 + glitzer[i + 2]) * 1.5, gy);
      ctx.globalAlpha = (a - 0.55) * 1.6;
      ctx.fillRect(px - 2.5 * z * 0.5, py, 5 * z * 0.5, Math.max(1, 0.35 * z));
    }
    ctx.globalAlpha = 1;

    // Stadtbahnen (von oben, als Schlange entlang der Spur)
    for (const b of bahnen) {
      if (b.spur.length < 2) continue;
      if (b.x < x0 - 60 || b.x > x1 + 60 || b.y < y0 - 60 || b.y > y1 + 60) continue;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const linie = (breiteM, farbe) => {
        ctx.beginPath();
        b.spur.forEach(([sx, sy], i) => {
          const [px, py] = welt2bild(sx, sy);
          if (i) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        });
        const [px, py] = welt2bild(b.x, b.y);
        ctx.lineTo(px, py);
        ctx.strokeStyle = farbe;
        ctx.lineWidth = breiteM * z;
        ctx.stroke();
      };
      linie(3.3, 'rgba(30,20,40,0.35)');
      linie(2.7, '#f4f1ea');
      linie(1.1, '#e8a317');
      linie(0.35, '#c0392b');
    }

    // Leitlinie
    if (leit && leit.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      leit.forEach(([lx, ly], i) => {
        const [px, py] = welt2bild(lx, ly);
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      });
      ctx.strokeStyle = 'rgba(255,197,61,0.35)';
      ctx.lineWidth = 3.2 * z;
      ctx.stroke();
      ctx.setLineDash([1.4 * z, 2.2 * z]);
      ctx.lineDashOffset = -t * 8 * z;
      ctx.strokeStyle = '#ffb703';
      ctx.lineWidth = 1.2 * z;
      ctx.stroke();
      ctx.restore();
    }
    if (tippZiel) {
      const [px, py] = welt2bild(tippZiel[0], tippZiel[1]);
      ctx.strokeStyle = '#ff6b35';
      ctx.lineWidth = 2 * dpr;
      ctx.beginPath();
      ctx.ellipse(px, py, (2 + Math.sin(t * 6) * 0.4) * z, 1.2 * z, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const a0 = aktuelle();
    // Stationsböden
    for (const st of stationen) {
      const [px, py] = welt2bild(st.px, st.py);
      if (px < -200 || py < -200 || px > breite + 200 || py > hoehe + 200) continue;
      const stat = status(st);
      ctx.save();
      if (stat === 'aktuell') {
        const p = (t * 0.8) % 1;
        ctx.strokeStyle = `rgba(255,107,53,${1 - p})`;
        ctx.lineWidth = 2.5 * dpr;
        ctx.beginPath();
        ctx.ellipse(px, py, (5 + p * 12) * z, (3 + p * 7) * z, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = stat === 'befreit' ? 'rgba(255,197,61,0.55)' : stat === 'aktuell' ? 'rgba(255,107,53,0.45)' : 'rgba(155,140,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(px, py, 5 * z, 3 * z, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = stat === 'befreit' ? '#ffc53d' : stat === 'aktuell' ? '#ff6b35' : '#9b8cff';
      ctx.lineWidth = 1.5 * dpr;
      ctx.stroke();
      ctx.restore();
    }

    // Netzknoten auf dem Weg
    if (a0) {
      for (const k of getStadt().knoten?.[a0.id] || []) {
        if (k.geloest || k.x < x0 - 10 || k.x > x1 + 10 || k.y < y0 - 10 || k.y > y1 + 10) continue;
        const [px, py] = welt2bild(k.x, k.y);
        const p = 0.5 + 0.5 * Math.sin(t * 3 + k.x);
        ctx.save();
        ctx.fillStyle = `rgba(226,60,255,${0.18 + 0.12 * p})`;
        ctx.beginPath();
        ctx.ellipse(px, py, 5 * z, 3 * z, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e23cff';
        ctx.lineWidth = Math.max(1, 0.18 * z);
        for (let s2 = 0; s2 < 8; s2++) {
          const w = (s2 / 8) * Math.PI * 2 + t * 0.4;
          ctx.beginPath();
          ctx.moveTo(px, py - 2 * z);
          ctx.lineTo(px + Math.cos(w) * 5 * z, py - 2 * z + Math.sin(w) * 3 * z);
          ctx.stroke();
        }
        const img = sigille.knoten;
        const gr = Math.max(18 * dpr, 4.5 * z);
        if (img.complete) ctx.drawImage(img, px - gr / 2, py - gr - 1.5 * z - p * 0.6 * z, gr, gr);
        ctx.restore();
      }
    }

    // Entdeckungen: gefundene mit Symbol und Namen, unentdeckte als leuchtendes Fragezeichen
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const e of entdeckungen) {
      if (e.x < x0 - 10 || e.x > x1 + 10 || e.y < y0 - 10 || e.y > y1 + 10) continue;
      const [px, py] = welt2bild(e.x, e.y);
      const r = Math.max(11 * dpr, 3 * z);
      const da = istEntdeckt(e);
      const hub = da ? 0 : Math.sin(t * 2.4 + e.x) * 0.5 * z;
      ctx.fillStyle = 'rgba(30,20,50,0.25)';
      ctx.beginPath();
      ctx.ellipse(px, py, r * 0.8, r * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = da ? '#fff8e6' : `rgba(63,176,255,${0.75 + 0.2 * Math.sin(t * 3 + e.y)})`;
      ctx.strokeStyle = da ? '#ffc53d' : '#ffffff';
      ctx.lineWidth = Math.max(1.5 * dpr, 0.3 * z);
      ctx.beginPath();
      ctx.arc(px, py - r * 1.4 + hub, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `${da ? r * 1.15 : r * 1.25}px ${da ? 'sans-serif' : 'Unbounded Variable, sans-serif'}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(da ? e.icon : '?', px, py - r * 1.35 + hub);
      if (da && z > 2.6 * dpr) {
        ctx.font = `600 ${Math.max(10 * dpr, 1.9 * z)}px Atkinson Hyperlegible, sans-serif`;
        const w = ctx.measureText(e.name).width;
        ctx.fillStyle = 'rgba(15,12,31,0.72)';
        ctx.fillRect(px - w / 2 - 4 * dpr, py + r * 0.2, w + 8 * dpr, Math.max(14 * dpr, 2.6 * z));
        ctx.fillStyle = '#fff';
        ctx.fillText(e.name, px, py + r * 0.2 + Math.max(7 * dpr, 1.3 * z));
      }
    }
    ctx.restore();

    // Tiefensortierte Dinge: Wahrzeichen, Figuren
    const dinge = [];
    for (const st of stationen) {
      if (st.wx < x0 - 80 || st.wx > x1 + 80 || st.wy < y0 - 20 || st.wy > y1 + 90) continue;
      dinge.push({ y: st.wy, zeichne: () => zeichneStation(st, z) });
    }
    for (const p of passanten) {
      if (p.x < x0 - 5 || p.x > x1 + 5 || p.y < y0 - 5 || p.y > y1 + 10) continue;
      dinge.push({ y: p.y, zeichne: () => {
        const [px, py] = welt2bild(p.x, p.y);
        drawAvatar(ctx, p.cfg, { x: px, y: py, s: FIGUR * 0.92 * z, dir: p.dir, frame: p.sagtBis > t ? -1 : Math.floor(p.phase) % 4 });
        if (p.sagtBis > t) blasen.push([px, py - 70 * FIGUR * 0.92 * z, p.sagt, Math.min(1, (p.sagtBis - t) * 2)]);
      } });
    }
    // Verbündete an der aktuellen Station und an der Schule
    const a = aktuelle();
    const helfer = [];
    if (a) {
      const wer = a.ankunft.find((z) => NPC[z.wer])?.wer;
      if (wer) helfer.push([wer, a.px + 6, a.py - 1]);
    }
    const schule = stationen[stationen.length - 1];
    for (const [wer, dx] of [['sam', -10], ['ayla', 0], ['jonas', 10]]) if (!helfer.some((h) => h[0] === wer)) helfer.push([wer, schule.px + dx, schule.py + 5]);
    let naechsterHelfer = null, nd = 25;
    for (const [wer, hx, hy] of helfer) {
      const d = Math.hypot(spieler.x - hx, spieler.y - hy);
      if (d < nd) {
        nd = d;
        naechsterHelfer = wer;
      }
    }
    for (const [wer, hx, hy] of helfer) {
      if (hx < x0 - 5 || hx > x1 + 5 || hy < y0 - 5 || hy > y1 + 10) continue;
      dinge.push({ y: hy, zeichne: () => {
        const [px, py] = welt2bild(hx, hy);
        const blick = spieler.x < hx - 2 ? 'links' : spieler.x > hx + 2 ? 'rechts' : 'vorne';
        drawAvatar(ctx, NPC[wer], { x: px, y: py, s: FIGUR * z, dir: blick, frame: -1 });
        if (wer === naechsterHelfer) {
          ctx.font = `700 ${11 * dpr}px 'Atkinson Hyperlegible', sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(15,12,31,0.75)';
          const w = ctx.measureText(FIG[wer].name).width + 10 * dpr;
          ctx.fillRect(px - w / 2, py - 72 * FIGUR * z - 16 * dpr, w, 15 * dpr);
          ctx.fillStyle = FIG[wer].farbe;
          ctx.fillText(FIG[wer].name, px, py - 72 * FIGUR * z - 5 * dpr);
        }
      } });
    }
    dinge.push({ y: spieler.y, zeichne: () => {
      const [px, py] = welt2bild(spieler.x, spieler.y);
      drawAvatar(ctx, getAvatar(), { x: px, y: py, s: FIGUR * 1.05 * z, dir: spieler.dir, frame: spieler.frame });
    } });
    dinge.push({ y: robby.y, zeichne: () => {
      if (!robby.bild.complete || !robby.bild.naturalWidth) return;
      const [px, py] = welt2bild(robby.x, robby.y);
      const h = 5.2 * z;
      const w = (h * robby.bild.naturalWidth) / robby.bild.naturalHeight;
      const schweben = Math.sin(t * 3) * 0.4 * z;
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(px, py, w * 0.35, w * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.drawImage(robby.bild, px - w / 2, py - h - 3.5 * z + schweben, w, h);
      if (robby.sagtBis > t) blasen.push([px, py - h - 3.5 * z + schweben, robby.sagt, Math.min(1, (robby.sagtBis - t) * 2)]);
    } });
    const blasen = [];
    dinge.sort((p, q) => p.y - q.y);
    for (const d of dinge) d.zeichne();
    for (const [bx, by, text, alpha] of blasen) sprechblase(bx, by, text, alpha);

    // Abendlicht-Vignette
    const g = ctx.createRadialGradient(breite / 2, hoehe / 2, Math.min(breite, hoehe) * 0.35, breite / 2, hoehe / 2, Math.max(breite, hoehe) * 0.75);
    g.addColorStop(0, 'rgba(40,20,80,0)');
    g.addColorStop(1, 'rgba(40,20,80,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, breite, hoehe);

    // Pfeil zum Ziel, wenn es nicht im Bild ist
    if (a) {
      const [px, py] = welt2bild(a.px, a.py);
      const rand = 40 * dpr;
      if (px < rand || py < rand || px > breite - rand || py > hoehe - rand) {
        const w = Math.atan2(py - hoehe / 2, px - breite / 2);
        const r = Math.min(breite, hoehe) / 2 - 50 * dpr;
        const ax = breite / 2 + Math.cos(w) * r, ay = hoehe / 2 + Math.sin(w) * r;
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(w);
        ctx.fillStyle = '#ff6b35';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2 * dpr;
        ctx.beginPath();
        ctx.moveTo(18 * dpr, 0);
        ctx.lineTo(-10 * dpr, -12 * dpr);
        ctx.lineTo(-4 * dpr, 0);
        ctx.lineTo(-10 * dpr, 12 * dpr);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
    zeichneMini();
  }

  // Sprechblase über einer Figur (Bildkoordinaten, Spitze zeigt nach unten auf by)
  function sprechblase(bx, by, text, alpha = 1) {
    const fs = 12.5 * dpr;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `600 ${fs}px 'Atkinson Hyperlegible', sans-serif`;
    const maxB = 190 * dpr;
    const zeilen = [];
    let zeile = '';
    for (const wort of text.split(' ')) {
      const probe = zeile ? `${zeile} ${wort}` : wort;
      if (ctx.measureText(probe).width > maxB && zeile) {
        zeilen.push(zeile);
        zeile = wort;
      } else zeile = probe;
    }
    if (zeile) zeilen.push(zeile);
    const b = Math.max(...zeilen.map((z2) => ctx.measureText(z2).width)) + 20 * dpr;
    const h = zeilen.length * fs * 1.3 + 14 * dpr;
    const x = Math.max(6 * dpr, Math.min(cv.width - b - 6 * dpr, bx - b / 2));
    const y = by - h - 10 * dpr;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(15,12,31,0.85)';
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath();
    ctx.roundRect(x, y, b, h, 10 * dpr);
    ctx.moveTo(bx - 7 * dpr, y + h);
    ctx.lineTo(bx, y + h + 9 * dpr);
    ctx.lineTo(bx + 7 * dpr, y + h);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(bx - 6 * dpr, y + h - 2.5 * dpr, 12 * dpr, 3 * dpr);
    ctx.fillStyle = '#1a1630';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    zeilen.forEach((z2, i) => ctx.fillText(z2, x + 10 * dpr, y + 7 * dpr + i * fs * 1.3));
    ctx.restore();
  }

  function zeichneStation(st, z) {
    const stat = status(st);
    const [px, py] = welt2bild(st.wx, st.wy);
    const mz = z * 0.8;
    zeichneWahrzeichen(ctx, st.id, px, py, mz, { t, grau: stat === 'gesperrt' });
    const hoch = (HOEHE[st.id] || 25) * mz;
    // Schattennetz über besetzten Orten
    if (stat !== 'befreit') {
      ctx.save();
      ctx.globalAlpha = stat === 'aktuell' ? 0.85 : 0.5;
      ctx.strokeStyle = '#e23cff';
      ctx.lineWidth = Math.max(1, 0.12 * z);
      const cx = px, cy = py - hoch * 0.55, r = hoch * 0.75;
      for (let k = 0; k < 10; k++) {
        const w = (k / 10) * Math.PI * 2 + Math.sin(t * 0.3) * 0.05;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(w) * r, cy + Math.sin(w) * r * 0.8);
        ctx.stroke();
      }
      for (let ring = 1; ring <= 3; ring++) {
        ctx.beginPath();
        for (let k = 0; k <= 10; k++) {
          const w = (k / 10) * Math.PI * 2;
          const rr = (r * ring) / 3.2;
          const qx = cx + Math.cos(w) * rr, qy = cy + Math.sin(w) * rr * 0.8;
          if (k) ctx.lineTo(qx, qy);
          else ctx.moveTo(qx, qy);
        }
        ctx.stroke();
      }
      ctx.restore();
      // Gespinst schwebt darüber
      const img = sigille[st.gespinst];
      if (img?.complete && stat === 'aktuell') {
        const gr = Math.max(26 * dpr, 7 * z);
        const schw = Math.sin(t * 2.2 + st.i) * 0.8 * z;
        ctx.save();
        ctx.shadowColor = '#e23cff';
        ctx.shadowBlur = 18 * dpr;
        ctx.drawImage(img, px - gr / 2, py - hoch - gr - 2 * z + schw, gr, gr);
        ctx.restore();
      }
    } else {
      // Funke über befreiten Orten
      const img = sigille.funke;
      if (img?.complete) {
        const gr = Math.max(16 * dpr, 4 * z);
        ctx.globalAlpha = 0.9;
        ctx.drawImage(img, px - gr / 2, py - hoch - gr - z, gr, gr);
        ctx.globalAlpha = 1;
      }
    }
    // Beschriftung
    if (kamera.zoom > 1.3 || stat === 'aktuell') {
      ctx.save();
      ctx.font = `700 ${12 * dpr}px 'Unbounded Variable', sans-serif`;
      ctx.textAlign = 'center';
      const text = `${st.nr} · ${st.name}`;
      const w = ctx.measureText(text).width + 14 * dpr;
      const ly = py + 4 * dpr + 3 * z;
      ctx.fillStyle = stat === 'befreit' ? 'rgba(26,18,0,0.82)' : stat === 'aktuell' ? 'rgba(80,25,5,0.85)' : 'rgba(30,20,60,0.8)';
      ctx.beginPath();
      ctx.roundRect(px - w / 2, ly, w, 20 * dpr, 10 * dpr);
      ctx.fill();
      ctx.fillStyle = stat === 'befreit' ? '#ffc53d' : stat === 'aktuell' ? '#ffb38a' : '#c9bfff';
      ctx.fillText(text, px, ly + 14 * dpr);
      ctx.restore();
    }
  }

  function zeichneMini() {
    const g = 180;
    const uz = uebersicht.z;
    const ausschnitt = 900; // Meter
    const sk = g / ausschnitt;
    mctx.save();
    mctx.clearRect(0, 0, g, g);
    mctx.beginPath();
    mctx.arc(g / 2, g / 2, g / 2 - 2, 0, Math.PI * 2);
    mctx.clip();
    mctx.fillStyle = '#e7e0d2';
    mctx.fillRect(0, 0, g, g);
    const sx = (spieler.x - ausschnitt / 2) * uz, sy = (spieler.y - ausschnitt / 2) * uz;
    mctx.drawImage(uebersicht.canvas, sx, sy, ausschnitt * uz, ausschnitt * uz, 0, 0, g, g);
    const m2 = (x, y) => [(x - spieler.x) * sk + g / 2, (y - spieler.y) * sk + g / 2];
    if (leit) {
      mctx.strokeStyle = '#ffb703';
      mctx.lineWidth = 2.5;
      mctx.beginPath();
      leit.forEach(([lx, ly], i) => {
        const [px, py] = m2(lx, ly);
        if (i) mctx.lineTo(px, py);
        else mctx.moveTo(px, py);
      });
      mctx.stroke();
    }
    for (const st of stationen) {
      const [px, py] = m2(st.px, st.py);
      const stat = status(st);
      mctx.fillStyle = stat === 'befreit' ? '#ffc53d' : stat === 'aktuell' ? '#ff6b35' : '#9b8cff';
      mctx.beginPath();
      mctx.arc(px, py, stat === 'aktuell' ? 5 : 3.5, 0, Math.PI * 2);
      mctx.fill();
      mctx.strokeStyle = '#231c3a';
      mctx.lineWidth = 1;
      mctx.stroke();
    }
    mctx.fillStyle = '#e23cff';
    mctx.strokeStyle = '#fff';
    mctx.lineWidth = 2;
    mctx.beginPath();
    mctx.arc(g / 2, g / 2, 5, 0, Math.PI * 2);
    mctx.fill();
    mctx.stroke();
    mctx.restore();
    mctx.strokeStyle = 'rgba(255,255,255,0.8)';
    mctx.lineWidth = 3;
    mctx.beginPath();
    mctx.arc(g / 2, g / 2, g / 2 - 2, 0, Math.PI * 2);
    mctx.stroke();
  }

  /* ------------------------------------------------------------ Schleife */
  let vorher = performance.now();
  function schleife(jetzt) {
    if (!laufend) return;
    const dt = Math.min(0.05, (jetzt - vorher) / 1000);
    vorher = jetzt;
    update(dt);
    zeichne();
    requestAnimationFrame(schleife);
  }
  requestAnimationFrame(schleife);
  cv.focus();
  setTimeout(() => app.querySelector('#hilfe')?.classList.add('weg'), 7000);

  /* ------------------------------------------------------------ Story beim Betreten */
  (async () => {
    const st = getStadt();
    if (!st.prolog) {
      await dialog(hn.prolog);
      setStadtFlag('prolog', null, true);
    }
    // Neu befreite Stationen feiern (z. B. direkt nach dem Duell)
    for (const s of stationen) {
      if (status(s) === 'befreit' && !getStadt().befreit[s.id]) {
        setStadtFlag('befreit', s.id);
        const neu = belohnungErhalten(s.belohnung);
        const b = BELOHNUNGEN[s.belohnung];
        const naechste = stationen[s.i + 1];
        await dialog([s.befreit, ...(naechste ? [] : [])]);
        if (neu && b) {
          sound.fanfare?.();
          toast({ titel: `Neu für deine Figur: ${b.name}`, text: 'In der Garderobe (👕) anziehen.', icon: '🎁', art: 'ok' });
        }
        if (s.i === stationen.length - 1 && !getStadt().finale) {
          await dialog(hn.finale);
          setStadtFlag('finale', null, true);
        }
      }
    }
  })();

  return {
    destroy() {
      laufend = false;
      ro.disconnect();
      window.removeEventListener('keydown', tasteRunter);
      window.removeEventListener('keyup', tasteHoch);
      clearInterval(tipp);
      setStadtPos(spieler.x, spieler.y, { sofort: true });
      document.body.classList.remove('stadt-aktiv');
      void sichtfrei;
    },
  };
}
