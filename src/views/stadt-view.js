// Die Stadt: Mit der eigenen Figur durch Heilbronn laufen – vom Hauptbahnhof zur
// Johann-Jakob-Widmann-Schule. Achtzehn Stationen (heilbronn.json), an jeder ein Bug von Glitch,
// eine Szene, ein echtes Foto und der Weg durch das Kapitel (Lektionen, Hinterhalte, Duell).
//
// Steuerung: WASD/Pfeile (wer die Taste hält, wird schneller; Umschalt = sofort rennen),
// R = E-Roller an/aus, Tippen/Klicken = hinlaufen, E/Enter = Station, M = Stadtplan,
// +/− oder Mausrad = Zoom.

import { ladeWelt, gesperrt, imWasser, aufBruecke, freierPunkt, wegVonNach, naechsterKnoten, sichtfrei, punktInPoly, zufall, weglaenge, gebaeudeBei } from '../stadt/welt.js';
import { KachelCache, baueUebersicht } from '../stadt/render.js';
import { zeichneWahrzeichen, HOEHE, wahrzeichenBuehne } from '../stadt/wahrzeichen.js';
import { drawAvatar, avatarPortrait, NPC, passant, BELOHNUNGEN } from '../stadt/avatar.js';
import { entdeckungenAus } from '../stadt/entdeckungen.js';
import { ladeOrte, baueOrte, GRUPPEN } from '../stadt/orte.js';
import { baueLeben } from '../stadt/leben.js';
import { baueLicht } from '../stadt/licht.js';
import { baueSchiffe, zeichneBoot, wasserBei, landBei, anderesUfer } from '../stadt/wasser.js';
import { charakterFuer, MUSIK, FUNDSACHEN, woText, WETTER_SPRUECHE, SCHNEEBALL } from '../stadt/leute.js';
import { baueWetter, weihnachtsmarkt, zeichneBude, zeichneBaum, istAdvent } from '../stadt/wetter.js';
import { HUNDE, zeichneHund, zeichneKatze } from '../stadt/tiere.js';
import { baueHalte, zeichneHaltestelle, zeichneBahn, REGIO, zeichneAutomat } from '../stadt/bahn.js';
import { muenzenFliegen, lohnzettel, AUTOMAT_BILD, KONTROLLEUR_BILD, bild as bildBM, BUERGERMEISTER } from '../gamification/geld.js';
import { loadHeilbronn, loadAlleKapitel, alleOrte, loadFiguren, poolFuer } from '../content.js';
import { getState, getAvatar, getStadt, setStadtPos, setStadtFlag, belohnungErhalten, istLehrkraft, setEinleitungGesehen, addStadtSchritte, setStadtKnoten, knotenLoesen, vergibXp, frageGestellt, zaehle, entdecken, meilensteinePruefen, stadtSammeln, verdiene, euro, kaufeFahrkarte, entwerte, erwischt, tageskarteGilt, PREISE, geldBriefGelesen } from '../store.js';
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
const ZOOM_MAX = 11;
// Figurengröße je Pixel/Meter: eine Figur ist rund 6,8 m hoch – comichaft groß, aber kleiner als ein Auto lang ist
const FIGUR = 0.095;
const TEMPO = 9; // m/s, Gehen (bewusst flott – die Stadt ist 2,5 km groß)
const RENNEN = 17; // Rennen: Umschalt, lange Tipp-Wege oder nach einer Sekunde Taste halten
const ROLLER = 28; // E-Roller (Taste R oder 🛴)
const BOOT = 15; // Motorboot auf dem Neckar (Taste B am Ufer)
const ANLAUF = 1.1; // Sekunden, bis Gehen in Rennen übergeht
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
  const [W, hn, kapitel, orte, figurenDaten, fotos, manifest, poiRoh] = await Promise.all([ladeWelt(), loadHeilbronn(), loadAlleKapitel(), alleOrte(), loadFiguren(), ladeFotos(), ladeManifest(), ladeOrte()]);
  const echteOrte = baueOrte(W, poiRoh); // Schilder an Gebäuden und Straßennamen (OpenStreetMap)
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
      if (offen) tipps.push(`Auf dem Weg flackern noch ${offen === 1 ? 'eine Störstelle' : `${offen} Störstellen`} von Glitch. Lauf drüber, dann reparieren wir sie!`);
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
    const restPakete = pakete.filter((p) => !paketDa(p)).length;
    if (restPakete) tipps.push(`Glitch hat Datenpakete verstreut – die leuchtenden Würfel. Noch ${restPakete} liegen in der Stadt. Einsammeln!`);
    if (echteOrte) tipps.push(`Jeder echte Ort, an dem du vorbeiläufst, kommt ins Orte-Album (im Stadtplan). Schon ${anzahlOrte()} von ${echteOrte.punkte.length}!`);
    if (!roller) tipps.push('Zu weit zu Fuß? Drück R (oder den Roller-Knopf rechts) – mit dem E-Roller bist du ruckzuck da.');
    tipps.push('Sprich Leute in der Stadt an – manche wissen echt was über Heilbronn.');
    let hNah = null, hd = 250;
    for (const h of halte) {
      const d = Math.hypot(h.sx - spieler.x, h.sy - spieler.y);
      if (d < hd) {
        hd = d;
        hNah = h;
      }
    }
    if (hNah && !bahnFahrt) tipps.push(`Die Haltestelle „${hNah.name}“ ist ganz nah (grünes H). Wenn dort eine Stadtbahn hält: E drücken und mitfahren!`);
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
        <button class="hud-knopf" type="button" id="k-roller" title="E-Roller an/aus (R)" aria-label="E-Roller an oder aus" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 4h3l1 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 17h12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="6" cy="18.5" r="2.4" fill="currentColor"/><circle cx="19" cy="18.5" r="2.4" fill="currentColor"/></svg></button>
        <button class="hud-knopf" type="button" id="k-schnee" title="Schneeball werfen (Q)" aria-label="Schneeball werfen" hidden>❄️</button>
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
      <div class="automat-fenster" id="automat" hidden></div>
      <div class="kontrolle" id="kontrolle" hidden></div>
      <div class="buergermeister-brief" id="brief" hidden></div>
      <div class="hud-hilfe" id="hilfe">WASD/Pfeile laufen (halten = schneller) · R = E-Roller · B = Boot · E = Station/Reden/Einsteigen · Q = Schneeball (bei Schnee) · M = Stadtplan</div>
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
  const elAutomat = app.querySelector('#automat');
  const elKontrolle = app.querySelector('#kontrolle');
  const elBrief = app.querySelector('#brief');

  /* ------------------------------------------------------------ Zustand */
  const st0 = getStadt();
  // Erster Start: Du steigst am Bahnsteig aus dem Regionalzug und läufst erst zum Bahnhofsvorplatz
  const ankunftModus = !st0.prolog && !!hn.ankunft;
  const start = ankunftModus ? [hn.ankunft.pos[0] * E, hn.ankunft.pos[1] * E] : st0.pos || [hn.start[0] * E, hn.start[1] * E];
  const [sx0, sy0] = freierPunkt(W, start[0], start[1]);
  const spieler = { x: sx0, y: sy0, dir: 'vorne', frame: -1, phase: 0, laeuft: false };
  const robby = { x: sx0 + 3, y: sy0 - 2, bild: bild('figuren/robby/hallo-winken.png') };
  const kamera = { x: sx0, y: sy0, zoom: window.innerWidth < 700 ? 4.6 : 5.4 };
  let pfad = null; // Tipp-Ziel
  let tippZiel = null;
  let leit = null; // Leitlinie zur aktuellen Station
  let leitVon = null;
  let leitZeit = 0;
  const tasten = new Set();
  let dialogAktiv = false;
  let vorplatzErreicht = null; // erster Start: wartet, bis du am Bahnhofsvorplatz bist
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
  let roller = !!getStadt().roller; // E-Roller an?
  let haltZeit = 0; // wie lange schon in Bewegung (für den Anlauf)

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
    'Hast du das Bildrauschen auf den Anzeigetafeln gesehen? Gruselig.',
    'Ich geh noch schnell zum Neckar, Enten gucken.',
    'Viel Glück an der Schule!',
    'Eine KI, die alles kaputt macht? Pff. Wahrscheinlich nur ein Update.',
    'Heilbronn hat mehr Brunnen, als man denkt. Zähl mal mit!',
    'Flexbox? Ist das nicht so ein Turnprogramm?',
    'Ein Link ohne Ziel ist wie eine Brücke ins Nichts.',
    'Mein Neffe macht irgendwas mit Websites. Mit Code. Oder so.',
    'Probier mal einen E-Roller – die stehen hier überall rum.',
    'Mein Handy zeigt nur noch Pixelbrei. Hast du das auch?',
    'Am Wochenende ist hier Markt – frischer geht’s nicht.',
    'Kennst du den Götzenturm? Götz von Berlichingen, genau der.',
  ];
  const SPRUECHE_FREI = [
    'Die Lichter an den Stationen sind wieder an – warst du das?',
    'Ich hab gehört, jemand repariert, was Glitch kaputt gemacht hat. Respekt!',
    'Seit gestern laden die Seiten wieder richtig. Endlich!',
  ];
  let spruchNr = Math.floor(Math.random() * SPRUECHE.length);
  let plauderSperre = 0;
  const waehle = (liste) => liste[Math.floor(Math.random() * liste.length)];
  // Im Vorbeigehen: ein Gruß im Ton der Person oder etwas über die Stadt
  function sprich(p) {
    const frei = stationen.filter((st) => status(st) === 'befreit').length;
    const ch = p.char;
    if (nassBis > t && ch?.nass) p.sagt = waehle(ch.nass);
    else if (wetter.lage.staerke > 0.5 && spruchNr % 3 === 1) p.sagt = waehle(WETTER_SPRUECHE[wetter.lage.art]);
    else if (markt && spruchNr % 5 === 2) p.sagt = waehle(WETTER_SPRUECHE.advent);
    else if (ch && spruchNr % 2 === 0) p.sagt = waehle(ch.gruss);
    else {
      const liste = frei >= 3 && spruchNr % 3 === 0 ? SPRUECHE_FREI : SPRUECHE;
      p.sagt = liste[spruchNr % liste.length];
    }
    spruchNr++;
    p.sagtBis = t + 4;
    p.emote = ch?.emoji || null;
    p.huepf = t;
    sound.plapper?.();
  }
  // Richtiges Gespräch (E, Antippen, Knopf): kleine Szene aus mehreren Sätzen, Satz für Satz
  const TSCHUESS = { grummel: 'Na dann. Hmpf.', schwaebisch: 'Ade, gell! Ond schaff was!', stress: 'Muss los! Tschüss!', kind: 'Tschüüüss! 👋', oma: 'Pass auf dich auf, Kind!' };
  function rede(p) {
    const ch = p.char;
    if (!ch) return sprich(p);
    if (auftrag && auftrag.geber === p) return auftrag.gefunden ? auftragFertig() : auftragErinnern();
    if (p.bitte && !auftrag) return auftragAnnehmen(p);
    if (!p.gespraech || t - p.gespraech.zuletzt > 10) {
      const szene = ch.gespraeche[p.gespraechNr++ % ch.gespraeche.length];
      p.gespraech = { zeilen: nassBis > t && ch.nass ? [waehle(ch.nass), ...szene] : szene, i: 0, zuletzt: t };
    }
    const g = p.gespraech;
    if (g.i >= g.zeilen.length) {
      p.sagt = TSCHUESS[ch.id] || 'Tschüss! 👋';
      p.gespraech = null;
    } else {
      p.sagt = g.zeilen[g.i++];
      g.zuletzt = t;
    }
    p.sagtBis = t + Math.max(3.5, p.sagt.length / 13);
    p.emote = ch.emoji;
    p.huepf = t;
    sound.plapper?.();
  }
  const sagSatz = (p, text, dauer = Math.max(3.5, text.length / 13), emote = p.char?.emoji) => {
    p.sagt = text;
    p.sagtBis = t + dauer;
    p.emote = emote;
    p.huepf = t;
    sound.plapper?.();
  };
  function woFuer(p, x, y) {
    let text = woText(x - p.x, y - p.y);
    return text;
  }
  // „{wo}“ einsetzen, am Satzanfang groß
  function mitWo(vorlage, wo) {
    return vorlage.replace(/(^|[.!?…]\s+)?\{wo\}/g, (m, vor) => (vor !== undefined ? vor + wo[0].toUpperCase() + wo.slice(1) : wo));
  }
  function auftragAnnehmen(p) {
    const ding = p.bitte;
    let ort = null;
    for (let v = 0; v < 40 && !ort; v++) {
      const w = zufall(t * 3.3 + v * 1.7) * Math.PI * 2, r = 55 + zufall(v * 2.9 + t) * 85;
      const [x, y] = freierPunkt(W, p.x + Math.cos(w) * r, p.y + Math.sin(w) * r, 20);
      const d = Math.hypot(x - p.x, y - p.y);
      if (d > 40 && d < 170 && !imWasser(W, x, y) && !gebaeudeBei(W, x, y) && !marktBlock(x, y)) ort = [x, y];
    }
    if (!ort) {
      p.bitte = null;
      p.wartet = false;
      return sprich(p);
    }
    auftrag = { geber: p, ding, x: ort[0], y: ort[1], gefunden: false, katze: null };
    sagSatz(p, mitWo(ding.bitte, woFuer(p, ort[0], ort[1])), 8, '🥺');
    sound.bimmel?.();
    toast({ titel: `Auftrag: ${ding.name} finden`, text: `${p.name} braucht deine Hilfe. Der Pfeil und die Minikarte zeigen dir die Richtung.`, icon: ding.emoji, art: 'ok', dauer: 5000 });
  }
  function auftragErinnern() {
    const a = auftrag;
    sagSatz(a.geber, `${a.ding.katze ? 'Mimi ist noch nicht zurück …' : 'Noch nichts gefunden?'} Schau mal ${woFuer(a.geber, a.x, a.y)}!`, 4, '🥺');
  }
  function auftragFertig() {
    const a = auftrag;
    const p = a.geber;
    sagSatz(p, a.ding.danke, 6, '🥰');
    zaehle('auftraege');
    const n = getState().stats.auftraege || 1;
    const erg = vergibXp(15, { key: `auftrag:${n}` });
    sound.fanfare?.();
    funkenBei(p.x, p.y, ['#ffc53d', '#ff6b35', '#ff8ad8', '#ffffff']);
    popup(p.x, p.y, `+${erg.xp || 15} XP`, '#ffc53d');
    for (let i = 0; i < 3; i++) popup(p.x + (i - 1) * 1.5, p.y, '❤️', '#ff6b8a');
    if (a.katze) {
      // Mimi läuft zu ihrem Menschen zurück
      p.katze = { x: a.katze.x, y: a.katze.y, lauf: 0, bis: t + 30 };
    }
    p.bitte = null;
    p.wartet = false;
    auftrag = null;
    bitteSperre = t + 50;
    meldeMeilensteine(meilensteinePruefen({ ereignis: 'auftrag' }));
  }
  function streicheln(p) {
    const h = p.hund;
    h.freude = t;
    sound.wuff?.();
    zaehle('streicheln');
    for (let i = 0; i < 2; i++) popup(h.x + (i - 0.5) * 1.2, h.y, '❤️', '#ff6b8a');
    if (p.sagtBis < t) sagSatz(p, waehle([`${h.name} mag dich!`, `Das ist ${h.name}. Streicheln findet ${h.name} super.`, 'Vorsicht, gleich gibt’s einen Schlabberkuss! 😄', `${h.name} wedelt – das heißt: mehr!`]), 3, '😊');
    meldeMeilensteine(meilensteinePruefen({ ereignis: 'streicheln' }));
  }
  let passantNr = 0;
  let spawnNr = 0;
  function neuerPassant(nah) {
    for (let v = 0; v < 30; v++) {
      // eigene Zufallszahl je Neuling (sonst entstehen nach einer Schnellreise lauter Klone am selben Fleck)
      const nr = ++spawnNr * 7.31;
      const a = zufall(t * 13 + v + nr) * Math.PI * 2;
      const r = nah ? 20 + zufall(v * 3.1 + t + nr) * 110 : 110 + zufall(v * 5.3 + t + nr) * 70;
      const k = naechsterKnoten(W, spieler.x + Math.cos(a) * r, spieler.y + Math.sin(a) * r);
      if (k < 0 || !N.nachbarn[k].length) continue;
      const saat = Math.floor(zufall(k + t + nr) * 9999);
      const ch = charakterFuer(saat);
      const hund = zufall(saat * 1.31) < 0.22 && ch.char.id !== 'stress' ? { ...HUNDE[Math.floor(zufall(saat * 2.17) * HUNDE.length)], x: N.xs[k] - 4.4, y: N.ys[k], lauf: 0, laeuft: false, rechts: true, freude: -9, bellSperre: 0 } : null;
      return { hund, bitte: null, wartet: false, katze: null, id: ++passantNr, x: N.xs[k], y: N.ys[k], von: k, nach: k, cfg: passant(saat), ...ch, tempo: (1.1 + zufall(k) * 0.6) * ch.char.tempo, phase: zufall(k * 3) * 4, dir: 'vorne', sagtBis: -9, gespraech: null, emote: null, huepf: -9, rempelSperre: 0 };
    }
    return null;
  }
  for (let i = 0; i < 34; i++) {
    const p = neuerPassant(true);
    if (p) passanten.push(p);
  }
  // Straßenmusik: zwei feste Musiker an belebten Plätzen (bewegen sich nicht, spielen immer)
  for (const [nr, instr, name] of [[9, '🎸', 'Jules'], [10, '🎻', 'Vera']]) {
    const st = stationen.find((x) => x.nr === nr) || stationen[nr - 1];
    if (!st) continue;
    const [mx, my] = freierPunkt(W, st.wx + 14, st.wy + 10, 30);
    passanten.push({ id: ++passantNr, x: mx, y: my, von: -1, nach: -1, cfg: passant(nr * 777 + 3), char: MUSIK, name, gespraechNr: nr, instr, fest: true, tempo: 0, phase: 0, dir: 'vorne', sagtBis: -9, gespraech: null, emote: null, huepf: -9, rempelSperre: 0 });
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
    for (let b = 0; b < 5; b++) {
      const k = Math.floor(zufall(b * 9.7 + 1) * tram.xs.length);
      bahnen.push({ nr: b, von: k, nach: tram.nb[k][0] ?? k, x: tram.xs[k], y: tram.ys[k], spur: [], halt: 0, haltBei: null, letzterHalt: null });
    }
  }
  // Abstand zum nächsten Stadtbahngleis (für Buden u. a., die nicht auf den Schienen stehen sollen)
  function gleisAbstand(x, y) {
    let best = Infinity;
    for (let a = 0; a < tram.xs.length; a++) {
      const ax = tram.xs[a], ay = tram.ys[a];
      if (Math.abs(ax - x) > 300 || Math.abs(ay - y) > 300) continue;
      for (const b of tram.nb[a]) {
        const lx = tram.xs[b] - ax, ly = tram.ys[b] - ay, l2 = lx * lx + ly * ly || 1;
        const k = Math.max(0, Math.min(1, ((x - ax) * lx + (y - ay) * ly) / l2));
        best = Math.min(best, Math.hypot(ax + lx * k - x, ay + ly * k - y));
      }
    }
    return best;
  }
  // Echte Haltestellen (OSM) auf dem Gleis; dort halten die Bahnen, man kann ein- und aussteigen
  const halte = tram.xs.length > 10 ? baueHalte(W, tram) : [];
  let bahnFahrt = null; // { b, ab } solange du mitfährst
  function bahnWeiter(b) {
    // Weichen: nur Gleise nehmen, die ungefähr geradeaus weiterführen (keine Haarnadelkurven)
    const ax = tram.xs[b.nach] - tram.xs[b.von], ay = tram.ys[b.nach] - tram.ys[b.von];
    const al = Math.hypot(ax, ay) || 1;
    const nb = tram.nb[b.nach].filter((n) => n !== b.von);
    const gerade = nb.filter((n) => {
      const cx = tram.xs[n] - tram.xs[b.nach], cy = tram.ys[n] - tram.ys[b.nach];
      return (ax * cx + ay * cy) / (al * (Math.hypot(cx, cy) || 1)) > 0.5;
    });
    const liste = gerade.length ? gerade : nb.length ? nb : tram.nb[b.nach];
    b.von = b.nach;
    b.nach = liste[Math.floor(zufall(b.von * 2.3 + t) * liste.length)] ?? b.von;
  }

  /* ------------------------------------------------------------ Autos, Enten, Tauben, Wolken */
  const leben = baueLeben(W, { sound });
  const licht = baueLicht(W); // Tageszeit nach echter Uhr, Laternen
  let zeit = licht.tageszeit();
  let zeitPruefen = 0;

  /* ------------------------------------------------------------ Wetter, Jahreszeit, Weihnachtsmarkt */
  const wetter = baueWetter();
  const spuren = []; // Fußspuren im Schnee { x, y, ab, seite }
  let spurWeg = 0;
  // Im Advent: Buden und ein großer Baum auf dem Marktplatz vor dem Rathaus
  const markt = (() => {
    if (!istAdvent()) return null;
    const st = stationen.find((x) => x.nr === 9) || stationen[8];
    if (!st) return null;
    const [mx, my] = freierPunkt(W, st.wx - 6, st.wy + 34, 40);
    const m = weihnachtsmarkt(mx, my);
    // Buden auf freie Plätze rund um den Baum verteilen (nicht in Häuser, Wasser oder auf die Schienen)
    const frei = (x, y) => !gebaeudeBei(W, x, y) && !gebaeudeBei(W, x - 4, y) && !gebaeudeBei(W, x + 4, y) && !imWasser(W, x, y) && !gebaeudeBei(W, x, y - 5) && gleisAbstand(x, y) > 6;
    const plaetze = [];
    for (const dy of [-12, 12, 0, -24, 24])
      for (const dx of [-11, 11, -22, 22, -33, 33, -44, 44]) {
        const x = mx + dx, y = my + dy;
        if (frei(x, y) && plaetze.every(([px, py]) => Math.abs(px - x) > 10 || Math.abs(py - y) > 9)) plaetze.push([x, y]);
      }
    plaetze.sort((a, b) => Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(b[0] - mx, b[1] - my));
    m.buden = m.buden.slice(0, plaetze.length).map((b, i) => ({ ...b, x: plaetze[i][0], y: plaetze[i][1] }));
    return m;
  })();
  const marktBlock = (x, y) => !!markt && (Math.hypot(x - markt.baum.x, y - markt.baum.y) < 3 || markt.buden.some((b) => Math.abs(x - b.x) < 4.2 && y > b.y - 1.8 && y < b.y + 0.6));

  /* ------------------------------------------------------------ Nebenaufträge: Leute haben etwas verloren */
  let auftrag = null; // { geber, ding, x, y, gefunden, katze }
  let bitteSperre = 25;

  /* ------------------------------------------------------------ Schneebälle (nur bei Schnee) */
  const baelle = []; // { x0, y0, x1, y1, ab, dauer, ziel, hund, vomSpieler }
  let wurfSperre = 0;
  const schneeLiegt = () => wetter.lage.art === 'schnee' && wetter.lage.staerke > 0.4;
  const RICHTUNG = { links: [-1, 0], rechts: [1, 0], hinten: [0, -1], vorne: [0, 1] };
  function schneeball() {
    if (!schneeLiegt() || boot || unter || t < wurfSperre || dialogAktiv || panelOffen) return;
    wurfSperre = t + 0.55;
    // Ziel: die nächste Person (oder der nächste Hund) in Wurfweite, sonst geradeaus
    let ziel = null, hund = null, zd = 13;
    for (const p of passanten) {
      const d = Math.hypot(p.x - spieler.x, p.y - spieler.y);
      if (d > 1.5 && d < zd) {
        zd = d;
        ziel = p;
        hund = null;
      }
      if (p.hund) {
        const dh = Math.hypot(p.hund.x - spieler.x, p.hund.y - spieler.y);
        if (dh > 1.5 && dh < zd) {
          zd = dh;
          ziel = p;
          hund = p.hund;
        }
      }
    }
    const [rx, ry] = RICHTUNG[spieler.dir] || [0, 1];
    const x1 = hund ? hund.x : ziel ? ziel.x : spieler.x + rx * 10, y1 = hund ? hund.y : ziel ? ziel.y : spieler.y + ry * 10;
    if (ziel || hund) spieler.dir = Math.abs(x1 - spieler.x) > Math.abs(y1 - spieler.y) ? (x1 < spieler.x ? 'links' : 'rechts') : y1 < spieler.y ? 'hinten' : 'vorne';
    const d = Math.hypot(x1 - spieler.x, y1 - spieler.y);
    baelle.push({ x0: spieler.x, y0: spieler.y, x1, y1, ab: t, dauer: 0.25 + d * 0.035, ziel, hund, vomSpieler: true });
    wurf = t;
    sound.wusch?.();
  }
  let wurf = -9; // Zeitpunkt des letzten Wurfs (Armschwung)
  function schneeballLandet(b) {
    funkenBei(b.x1, b.y1, ['#ffffff', '#eef5ff', '#cfe3ff']);
    sound.schnee?.();
    if (!b.vomSpieler) {
      // Gegenwurf trifft dich
      if (Math.hypot(b.x1 - spieler.x, b.y1 - spieler.y) < 2.5) {
        auftauchen = t;
        popup(spieler.x, spieler.y, '❄️ Treffer!', '#cfe3ff');
        if (zufall(t * 3.7) < 0.4) {
          robby.sagt = waehle(['Du hast Schnee im Kragen! 😂', 'Gegenangriff! Wirf zurück – Taste Q!', 'Treffer versenkt! Für die anderen.']);
          robby.sagtBis = t + 3.5;
        }
      }
      return;
    }
    const p = b.ziel;
    if (b.hund) {
      b.hund.freude = t;
      sound.wuff?.();
      popup(b.hund.x, b.hund.y, 'Wuff! 🐾', '#ffffff');
      zaehle('schneeball');
    } else if (p && Math.hypot(p.x - b.x1, p.y - b.y1) < 3) {
      const r = SCHNEEBALL[p.char?.id] || SCHNEEBALL.nett;
      sagSatz(p, waehle(r.text), 3, r.zurueck ? '😆' : '💢');
      zaehle('schneeball');
      if (p.bitte && !auftrag) {
        p.bitte = null;
        p.wartet = false;
      }
      if (zufall(t * 5.1 + p.id) < r.zurueck) baelle.push({ x0: p.x, y0: p.y, x1: spieler.x, y1: spieler.y, ab: t + 0.6, dauer: 0.55, ziel: null, vomSpieler: false });
    }
    meldeMeilensteine(meilensteinePruefen({ ereignis: 'schneeball' }));
  }

  /* ------------------------------------------------------------ Wasser: Boot, Schiffe, Untergehen */
  // Zwei Ausflugsschiffe auf dem Neckar (Start bei den Stationen am Wasser)
  const schiffe = baueSchiffe(W, [3, 11, 5].map((i) => [stationen[i].px, stationen[i].py]), { sound });
  let boot = false;
  let bootW = 0;
  let bootZiel = null;
  let landDruck = 0;
  let unter = null; // { ab, x, y } solange die Figur untergeht
  let auftauchen = -9; // Zeitpunkt des Wiederauftauchens (Schütteln, Tropfen)
  let nassBis = -9;
  let wasserNah = null;
  let wasserPruefen = 0;
  const wellen = []; // Ringe auf dem Wasser: { x, y, ab, gross }
  const staub = []; // Staubwölkchen und Schaum: { x, y, ab, farbe, r }
  let staubZeit = 0;
  let idle = 0;
  const RETTUNG = [
    'Blubb! Zum Glück hab ich dich rausgefischt. 🎣',
    'Der Neckar ist kein Gehweg! Nimm lieber das Boot – Taste B am Ufer.',
    'Nass bis auf die Socken … Nächstes Mal: Boot!',
    'Robby-Rettungsdienst, stets zu Diensten! 🛟',
    'Ich hab dich ans Ufer gezogen. Du schuldest mir ein Öl-Eis.',
  ];
  function spritzer(x, y, n = 16) {
    for (let i = 0; i < n; i++) {
      const w = (i / n) * Math.PI * 2;
      const v = 3 + zufall(i + t) * 5;
      funken.push({ x, y, h: 1, vx: Math.cos(w) * v, vy: Math.sin(w) * v * 0.6, vh: 8 + zufall(i * 2.7 + t) * 10, farbe: i % 3 ? '#9fd8ff' : '#ffffff', bis: t + 1 });
    }
    wellen.push({ x, y, ab: t, gross: 1 }, { x, y, ab: t + 0.25, gross: 0.7 });
  }
  function untergehen() {
    if (unter) return;
    unter = { ab: t, x: spieler.x, y: spieler.y };
    pfad = null;
    tippZiel = null;
    tasten.clear();
    if (roller) {
      roller = false;
      setStadtFlag('roller', null, false);
      elRoller.setAttribute('aria-pressed', 'false');
      elRoller.classList.remove('an');
    }
    sound.platsch?.();
    setTimeout(() => sound.blubb?.(), 600);
    spritzer(spieler.x, spieler.y, 22);
    zaehle('baden');
  }
  function auftauchenAnderswo() {
    const ziel = anderesUfer(W, unter.x, unter.y, t) || freierPunkt(W, unter.x, unter.y, 90);
    [spieler.x, spieler.y] = ziel;
    robby.x = spieler.x + 4;
    robby.y = spieler.y - 2;
    unter = null;
    auftauchen = t;
    nassBis = t + 30;
    spieler.dir = 'vorne';
    sound.platsch?.();
    spritzer(spieler.x, spieler.y, 10);
    robby.sagt = RETTUNG[Math.floor(zufall(t) * RETTUNG.length)];
    robby.sagtBis = t + 5;
    meldeMeilensteine(meilensteinePruefen({ ereignis: 'baden' }));
  }
  /* ------------------------------------------------------------ Stadtbahn fahren */
  function bahnEinsteigen(b) {
    if (bahnFahrt || boot || unter) return;
    if (roller) {
      roller = false;
      setStadtFlag('roller', null, false);
      elRoller.setAttribute('aria-pressed', 'false');
      elRoller.classList.remove('an');
    }
    const karte = entwerte(); // 'tag', 'einzel' oder null (ohne Fahrkarte)
    // Kontrolle: nicht bei jeder Fahrt, aber oft – ohne Fahrkarte noch etwas öfter
    const kontrolleAb = zufall(t * 3.7 + b.nr) < (karte ? 0.45 : 0.65) ? t + 5 + zufall(t * 1.3) * 5 : null;
    bahnFahrt = { b, ab: t, karte, kontrolleAb };
    b.halt = Math.min(Math.max(b.halt, 1.5), 2.5); // Türen schließen sich gleich
    pfad = null;
    tippZiel = null;
    leit = null;
    tasten.clear();
    sound.bimmel?.();
    zaehle('bahnfahrten');
    const erg = vergibXp(5, { key: 'erste-bahnfahrt' });
    if (erg) verarbeiteXp(erg);
    if (karte === 'einzel') sound.stempel?.();
    toast(
      karte
        ? { titel: karte === 'tag' ? 'Tageskarte gilt 📅' : 'Einzelfahrt entwertet 🎫', text: `Gute Fahrt ab ${b.haltBei || 'hier'}! An der nächsten Haltestelle kannst du mit E aussteigen.`, icon: '🚋', art: 'ok', dauer: 3600 }
        : { titel: 'Ohne Fahrkarte eingestiegen! 😬', text: 'Wenn kontrolliert wird, fliegst du an der nächsten Haltestelle raus. Fahrkarten gibt’s am Automaten neben dem grünen H.', icon: '⚠️', art: 'fehler', dauer: 4200 },
    );
    meldeMeilensteine(meilensteinePruefen({ ereignis: 'bahn' }));
  }
  function bahnAussteigen(still = false) {
    if (!bahnFahrt) return;
    const b = bahnFahrt.b;
    const h = halte.find((h) => h.name === b.haltBei);
    const [ax, ay] = h ? [h.sx, h.sy + 1.5] : [b.x + 3, b.y + 3];
    [spieler.x, spieler.y] = freierPunkt(W, ax, ay, 25);
    robby.x = spieler.x + 3;
    robby.y = spieler.y - 1;
    spieler.dir = 'vorne';
    bahnFahrt = null;
    kontrolleWeg(still ? 1600 : 0);
    if (still) return;
    sound.klick?.();
    if (b.haltBei) toast({ titel: b.haltBei, text: 'Ausgestiegen. Danke, dass du mit der Stadtbahn gefahren bist!', icon: '🚏', art: 'ok', dauer: 2600 });
  }
  /* ------------------------------------------------------------ Fahrkarten: Automat, Kontrolle, Rauswurf */
  let automatOffen = false;
  let rauswurf = null; // { ab, x0, y0, gelandet }
  const automatPos = (h) => [h.sx + 2.8, h.sy + 0.4];
  function automatInfo() {
    const g = getState().geld;
    if (tageskarteGilt()) return '📅 Deine Tageskarte gilt heute – fahr, so oft du willst.';
    if (g.einzel) return `🎫 Du hast ${g.einzel} Einzelfahrt${g.einzel > 1 ? 'en' : ''}. Sie wird beim Einsteigen entwertet.`;
    return '⚠️ Du hast keine Fahrkarte. Wer ohne fährt, fliegt bei der Kontrolle raus.';
  }
  function automatZeichnen(h) {
    const g = getState().geld;
    elAutomat.innerHTML = `<div class="automat-karte" role="dialog" aria-label="Fahrkartenautomat">
      <button class="automat-zu" type="button" aria-label="Schließen">✕</button>
      <div class="automat-bild"><img src="${AUTOMAT_BILD}" alt="" width="150" height="240"><div class="automat-ticket" id="aut-ticket"><b>HEILBRONN</b><span>🚋 Stadtbahn</span></div></div>
      <div class="automat-rechts">
        <div class="automat-kopf">🚏 Haltestelle ${escapeHtml(h.name)}</div>
        <h3>Fahrkarte kaufen</h3>
        <div class="automat-guthaben"><span>Dein Guthaben</span><b>${euro(g.cent)}</b></div>
        <div class="automat-wahl">
          <button type="button" data-art="einzel" ${g.cent < PREISE.einzel ? 'disabled' : ''}><span class="aw-name">🎫 Einzelfahrt</span><b>${euro(PREISE.einzel)}</b><small>eine Fahrt, bis du aussteigst</small></button>
          <button type="button" data-art="tag" ${g.cent < PREISE.tag || tageskarteGilt() ? 'disabled' : ''}><span class="aw-name">📅 Tageskarte</span><b>${euro(PREISE.tag)}</b><small>heute beliebig oft</small></button>
        </div>
        <p class="automat-info">${automatInfo()}</p>
        ${g.cent < PREISE.einzel ? `<p class="automat-tipp"><img src="${bildBM('sorge')}" alt="" width="52" height="52"><span>Zu wenig Geld? ${escapeHtml(BUERGERMEISTER.kurz)} bezahlt jede Aufgabe: Lektionen, Störstellen, Hinterhalte und Duelle. <b>Fehlerfrei gibt’s mehr!</b></span></p>` : ''}
      </div>
    </div>`;
    elAutomat.querySelector('.automat-zu').addEventListener('click', automatZu);
    elAutomat.querySelectorAll('[data-art]').forEach((k) => k.addEventListener('click', () => fahrkarteKaufen(k.dataset.art, h)));
  }
  function automatAuf(h) {
    automatOffen = true;
    tasten.clear();
    pfad = null;
    tippZiel = null;
    elAutomat.hidden = false;
    automatZeichnen(h);
    sound.klick?.();
  }
  function automatZu() {
    automatOffen = false;
    elAutomat.hidden = true;
    elAutomat.innerHTML = '';
  }
  function fahrkarteKaufen(art, h) {
    if (!kaufeFahrkarte(art)) {
      sound.falsch?.();
      return;
    }
    sound.drucker?.();
    elAutomat.querySelectorAll('[data-art]').forEach((k) => (k.disabled = true));
    const tk = elAutomat.querySelector('#aut-ticket');
    tk.classList.add('druckt');
    setTimeout(() => {
      if (!automatOffen) return;
      automatZeichnen(h);
      sound.stempel?.();
      toast({ titel: art === 'tag' ? 'Tageskarte gekauft 📅' : 'Einzelfahrt gekauft 🎫', text: `−${euro(PREISE[art])} · ${art === 'tag' ? 'Gilt heute für alle Fahrten.' : 'Wird beim Einsteigen entwertet.'}`, icon: '🎫', art: 'ok', dauer: 2600 });
    }, 1500);
  }
  function kontrolleWeg(ms = 0) {
    setTimeout(() => {
      if (bahnFahrt?.kontrolle && !bahnFahrt.kontrolleFertig) return;
      elKontrolle.classList.remove('rein');
      setTimeout(() => {
        if (!elKontrolle.classList.contains('rein')) elKontrolle.hidden = true;
      }, 400);
    }, ms);
  }
  function kontrolleStart() {
    const f = bahnFahrt;
    f.kontrolle = true;
    sound.pfiff?.();
    zaehle('kontrollen');
    elKontrolle.className = 'kontrolle';
    elKontrolle.hidden = false;
    elKontrolle.innerHTML = `<img src="${KONTROLLEUR_BILD}" alt="Kontrolleur" width="120" height="120"><div class="kontrolle-text"><b>Fahrkartenkontrolle!</b><span>Die Fahrscheine, bitte.</span><span class="kontrolle-scan"></span></div>`;
    void elKontrolle.offsetWidth;
    elKontrolle.classList.add('rein');
    setTimeout(() => {
      if (bahnFahrt !== f) return;
      f.kontrolleFertig = true;
      const text = elKontrolle.querySelector('.kontrolle-text');
      if (f.karte) {
        elKontrolle.classList.add('ok');
        text.innerHTML = `<b>✅ Alles in Ordnung.</b><span>${f.karte === 'tag' ? 'Tageskarte' : 'Einzelfahrt'} – danke und gute Weiterfahrt!</span>`;
        sound.richtig?.();
        setTimeout(() => {
          if (bahnFahrt === f) kontrolleWeg();
        }, 2600);
      } else {
        const strafe = erwischt();
        f.raus = true;
        elKontrolle.classList.add('erwischt');
        text.innerHTML = `<b>🚨 Ohne Fahrschein?!</b><span>An der nächsten Haltestelle ist für dich Schluss.${strafe ? ` Strafe: ${euro(strafe)}.` : ''}</span>`;
        sound.alarm?.();
      }
    }, 1900);
  }
  function rauswerfen() {
    const b = bahnFahrt.b;
    const x0 = b.x, y0 = b.y;
    b.verbot = t + 20; // in diese Bahn lässt dich der Kontrolleur so schnell nicht wieder rein
    bahnAussteigen(true);
    rauswurf = { ab: t, x0, y0, gelandet: false };
    sound.wusch?.();
    toast({ titel: 'Rausgeflogen! 😵', text: 'Ohne Fahrkarte darfst du nicht mitfahren. Fahrkarten gibt’s am Automaten neben dem grünen H – das Geld verdienst du mit Aufgaben.', icon: '🚨', art: 'fehler', dauer: 5000 });
    robby.sagt = 'Autsch! Beim nächsten Mal ziehen wir vorher eine Fahrkarte, ja?';
    robby.sagtBis = t + 6;
  }
  // Brief vom Bürgermeister (einmal): erklärt Lohn, Startgeld und Fahrkarten
  function briefZeigen() {
    elBrief.hidden = false;
    elBrief.innerHTML = `<div class="brief-karte" role="dialog" aria-label="Brief vom Bürgermeister">
      ${lohnzettel({ titel: 'Post vom Rathaus', stimmung: 'freude', summe: 0, satz: `Willkommen in Heilbronn! Die Stadt beauftragt dich, Glitchs Störungen zu reparieren. Jede Aufgabe bezahle ich dir: fehlerfrei gibt’s eine Prämie, Fehler und Tipps kosten etwas. Als Startgeld bekommst du ${euro(300)} – genug für eine Fahrkarte. Wer ohne Fahrkarte Stadtbahn fährt, fliegt bei der Kontrolle raus!` })}
      <ul class="brief-preise"><li>🏁 Lektion: 3 € <b>+2 € fehlerfrei</b>, −0,50 € je Fehler</li><li>🔧 Störstelle: 1 € (mit Fehler 0,50 €)</li><li>⚔️ Station befreit: 10 € <b>+5 € fehlerfrei</b></li><li>🎫 Einzelfahrt ${euro(PREISE.einzel)} · Tageskarte ${euro(PREISE.tag)}</li></ul>
      <button class="btn btn-primaer" type="button" id="brief-ok">Alles klar, los geht’s!</button>
    </div>`;
    elBrief.querySelector('.lohn-summe')?.remove();
    elBrief.querySelector('#brief-ok').addEventListener('click', () => {
      geldBriefGelesen();
      elBrief.hidden = true;
      elBrief.innerHTML = '';
      sound.klick?.();
    });
  }

  function bahnInDerNaehe() {
    for (const b of bahnen) {
      if (!(b.halt > 0.8) || !b.haltBei || b.verbot > t) continue;
      for (const [sx, sy] of b.spur) if (Math.abs(sx - spieler.x) < 6 && Math.abs(sy - spieler.y) < 6 && Math.hypot(sx - spieler.x, sy - spieler.y) < 6) return b;
      if (Math.hypot(b.x - spieler.x, b.y - spieler.y) < 6) return b;
    }
    return null;
  }

  function einsteigen() {
    if (boot || unter || bahnFahrt) return;
    const w = wasserBei(W, spieler.x, spieler.y, 9);
    if (!w) {
      toast({ titel: 'Hier ist kein Wasser', text: 'Ein Boot gibt’s am Neckarufer – geh nah ans Wasser und drück B.', icon: '⛵', art: 'ok', dauer: 2600 });
      return;
    }
    // ein Stück aufs Wasser hinaus
    const dx = w[0] - spieler.x, dy = w[1] - spieler.y, d = Math.hypot(dx, dy) || 1;
    let bx = w[0], by = w[1];
    for (let k = 1; k <= 4; k++) {
      const nx = w[0] + (dx / d) * k, ny = w[1] + (dy / d) * k;
      if (!imWasser(W, nx, ny)) break;
      bx = nx;
      by = ny;
    }
    if (roller) {
      roller = false;
      setStadtFlag('roller', null, false);
      elRoller.setAttribute('aria-pressed', 'false');
      elRoller.classList.remove('an');
    }
    boot = true;
    bootW = Math.atan2(dy, dx);
    bootZiel = null;
    pfad = null;
    tippZiel = null;
    spieler.x = bx;
    spieler.y = by;
    sound.motor?.();
    spritzer(bx, by, 8);
    toast({ titel: 'Leinen los! ⛵', text: 'Mit WASD/Pfeilen oder Tippen übers Wasser fahren. Am Ufer: B oder einfach ans Land steuern.', icon: '⛵', art: 'ok', dauer: 3800 });
  }
  function aussteigen() {
    if (!boot) return;
    const l = landBei(W, spieler.x, spieler.y, 12);
    if (!l) {
      toast({ titel: 'Kein Ufer in Sicht', text: 'Fahr näher ans Land, dann kannst du aussteigen.', icon: '⚓', art: 'ok', dauer: 2200 });
      return;
    }
    boot = false;
    bootZiel = null;
    tippZiel = null;
    spritzer(spieler.x, spieler.y, 6);
    [spieler.x, spieler.y] = l;
    sound.klick?.();
  }

  /* ------------------------------------------------------------ Aktionsknopf (Station, Reden, Boot) */
  let aktion = null;
  let redePartner = null;
  function setzeAktion(neu) {
    if ((neu?.key || null) === (aktion?.key || null) && !(neu && elAktion.hidden)) return;
    aktion = neu;
    if (!neu) {
      elAktion.hidden = true;
      return;
    }
    elAktion.innerHTML = neu.html;
    elAktion.hidden = false;
    elAktion.classList.toggle('gesperrt', !!neu.gesperrt);
    if (neu.klang) sound.xp?.();
  }

  /* ------------------------------------------------------------ Datenpakete */
  // Glitch hat Datenpakete über die Stadt verstreut: etwa eins je 170 × 170 m, immer auf einem Weg.
  const pakete = [];
  {
    const ZE = 170;
    const zellen = new Map();
    for (let i = 0; i < N.xs.length; i++) {
      const x = N.xs[i], y = N.ys[i];
      const gx = Math.floor(x / ZE), gy = Math.floor(y / ZE);
      const k = gx * 1000 + gy;
      const mx = (gx + 0.3 + zufall(k * 1.37) * 0.4) * ZE, my = (gy + 0.3 + zufall(k * 2.11 + 5) * 0.4) * ZE;
      const d = Math.hypot(x - mx, y - my);
      const alt = zellen.get(k);
      if (!alt || d < alt.d) zellen.set(k, { d, x, y });
    }
    for (const { x, y, d } of zellen.values()) {
      if (d > ZE * 0.45 || gesperrt(W, x, y)) continue;
      pakete.push({ x, y, key: `${Math.round(x)}:${Math.round(y)}`, phase: zufall(x + y) * 6.28 });
    }
  }
  const paketDa = (p) => !!getStadt().pakete?.[p.key];
  const anzahlPakete = () => pakete.filter(paketDa).length;

  /* ------------------------------------------------------------ Orte-Album */
  const anzahlOrte = () => (echteOrte ? echteOrte.punkte.filter((p) => getStadt().orte?.[p.key]).length : 0);
  const ortBesucht = (p) => !!getStadt().orte?.[p.key];
  let stempelSperre = 0;

  /* ------------------------------------------------------------ Kleine Effekte */
  const funken = []; // { x, y, h, vx, vy, vh, farbe, bis }
  const popups = []; // { x, y, text, farbe, ab }
  function funkenBei(x, y, farben, n = 14) {
    for (let i = 0; i < n; i++) {
      const w = (i / n) * Math.PI * 2 + zufall(t + i) * 0.5;
      const v = 4 + zufall(i * 3.3 + t) * 6;
      funken.push({ x, y, h: 2, vx: Math.cos(w) * v, vy: Math.sin(w) * v * 0.6, vh: 6 + zufall(i + t * 2) * 8, farbe: farben[i % farben.length], bis: t + 0.9 });
    }
  }
  function popup(x, y, text, farbe) {
    // gleichzeitig erscheinende Popups stapeln sich
    const stapel = popups.filter((p) => t - p.ab < 0.5).length;
    popups.push({ x, y, text, farbe, ab: t, stapel });
    if (popups.length > 12) popups.shift();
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
    if (automatOffen || !elBrief.hidden) {
      if (e.key === 'Escape' && automatOffen) automatZu();
      return;
    }
    if (dialogAktiv) {
      if ([' ', 'Enter', 'e', 'E', 'Escape'].includes(e.key)) {
        e.preventDefault();
        dialogWeiter();
      } else if (/^(Arrow|[wasdWASD]$)/.test(e.key)) {
        e.preventDefault();
        dialogStupsen();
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
    if ((k === 'e' || k === 'enter') && aktion?.tun && aktion.taste === 'e') {
      e.preventDefault();
      aktion.tun();
    }
    if (k === 'b' && !bahnFahrt) {
      if (boot) aussteigen();
      else einsteigen();
    }
    if (k === 'm') planAuf();
    if (k === 'q') schneeball();
    if (k === 'r') rollerUmschalten();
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
  const elRoller = app.querySelector('#k-roller');
  function rollerUmschalten() {
    roller = !roller;
    setStadtFlag('roller', null, roller);
    elRoller.setAttribute('aria-pressed', String(roller));
    elRoller.classList.toggle('an', roller);
    sound.klick?.();
    toast({ titel: roller ? 'E-Roller an' : 'Zu Fuß unterwegs', text: roller ? 'Dreimal so schnell. Taste R oder Roller-Knopf zum Absteigen.' : 'Taste halten = schneller, Umschalt = rennen.', icon: roller ? '⚡' : '🚶', art: 'ok', dauer: 2200 });
  }
  elRoller.setAttribute('aria-pressed', String(roller));
  elRoller.classList.toggle('an', roller);
  elRoller.addEventListener('click', () => {
    rollerUmschalten();
    cv.focus();
  });
  mini.addEventListener('click', planAuf);
  const elSchnee = app.querySelector('#k-schnee');
  elSchnee.addEventListener('click', () => {
    schneeball();
    cv.focus();
  });
  elAktion.addEventListener('click', () => {
    aktion?.tun?.();
    cv.focus();
  });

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
          rede(p);
          return;
        }
      }
    }
    // In der Stadtbahn: Tippen bewegt dich nicht (Aussteigen geht über den Knopf)
    if (bahnFahrt) return;
    // Im Boot: zum angetippten Punkt fahren (am Ufer wird ausgestiegen)
    if (boot) {
      bootZiel = [wx, wy];
      tippZiel = [wx, wy];
      return;
    }
    // Schild an einem Gebäude angetippt? Dann zeigen, was dort wirklich ist, und hinlaufen
    const schild = echteOrte?.treffer((e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr);
    if (schild) {
      toast({ titel: schild.name || schild.art.name, text: `${schild.art.name} · ein echter Ort in Heilbronn`, icon: schild.art.icon, art: 'ok', dauer: 3200 });
      sound.klick?.();
      laufeZu(schild.x, schild.y + 3);
      return;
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
  if (import.meta.env?.DEV) window.__stadt = { W, passanten, entdeckungen, wetter, schneeball, baelle, get markt() { return markt; }, get auftrag() { return auftrag; }, set bitteSperre(v) { bitteSperre = v; }, schiffe, get boot() { return boot; }, get unter() { return unter; }, bahnen, halte, get bahnFahrt() { return bahnFahrt; }, bahnEinsteigen, bahnAussteigen, kontrolleStart, automatAuf, get rauswurf() { return rauswurf; }, get aktion() { return aktion; }, einsteigen, aussteigen, rede, leben, licht, pakete, stationen, welt2bild, spieler, kamera, robby, get dpr() { return dpr; }, get t() { return t; } };

  function laufeZu(x, y) {
    const [zx, zy] = freierPunkt(W, x, y, 25);
    const p = wegVonNach(W, spieler.x, spieler.y, zx, zy);
    if (!p) return;
    pfad = p.slice(1);
    tippZiel = [zx, zy];
  }

  /* ------------------------------------------------------------ Ankunftszug */
  let zug = null;
  if (ankunftModus && hn.ankunft.zug?.length > 1) {
    const weg = hn.ankunft.zug.map(([x, y]) => [x * E, y * E]);
    const laengen = [0];
    for (let i = 1; i < weg.length; i++) laengen.push(laengen[i - 1] + Math.hypot(weg[i][0] - weg[i - 1][0], weg[i][1] - weg[i - 1][1]));
    zug = { weg, laengen, s: (hn.ankunft.zugSpitze || 0.8) * laengen[laengen.length - 1], v: 0, ab: 6, LAENGE: 68, pfiff: false };
  }
  function zugPunkt(s) {
    const { weg, laengen } = zug;
    const n = weg.length;
    if (s <= 0) return weg[0];
    if (s >= laengen[n - 1]) {
      // hinter dem Kartenende geradeaus weiter
      const [ax, ay] = weg[n - 2], [bx, by] = weg[n - 1];
      const l = Math.hypot(bx - ax, by - ay) || 1, ueber = s - laengen[n - 1];
      return [bx + ((bx - ax) / l) * ueber, by + ((by - ay) / l) * ueber];
    }
    let i = 1;
    while (laengen[i] < s) i++;
    const k = (s - laengen[i - 1]) / (laengen[i] - laengen[i - 1] || 1);
    return [weg[i - 1][0] + (weg[i][0] - weg[i - 1][0]) * k, weg[i - 1][1] + (weg[i][1] - weg[i - 1][1]) * k];
  }
  function zugBewegen(dt) {
    if (!zug || t < zug.ab) return;
    if (!zug.pfiff) {
      zug.pfiff = true;
      sound.pfiff?.();
    }
    zug.v = Math.min(22, zug.v + 1.6 * dt);
    zug.s += zug.v * dt;
    if (zug.s - zug.LAENGE > zug.laengen[zug.laengen.length - 1] + 80) zug = null;
  }
  function zugZeichnen(z) {
    if (!zug) return;
    const ende = zug.laengen[zug.laengen.length - 1];
    const punkte = [];
    for (let s = zug.s - zug.LAENGE; s <= zug.s + 0.01; s += 2) punkte.push(welt2bild(...zugPunkt(s)));
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, 1 - (zug.s - zug.LAENGE - ende) / 80));
    zeichneBahn(ctx, punkte, z, { nacht: zeit.dunkel, t, halt: t < zug.ab, farben: REGIO, wagen: 23 });
    ctx.restore();
  }

  /* ------------------------------------------------------------ Dialoge */
  let dialogZeilen = [];
  let dialogIndex = 0;
  let dialogFertig = null;
  let tipp = null;
  let untertitelUhr = null;
  let untertitelAktiv = false;
  // Erzählzeilen, die nicht blockieren: Man kann dabei laufen, sie blättern von selbst weiter
  function untertitel(zeilen) {
    let i = 0;
    untertitelAktiv = true;
    const naechste = () => {
      clearTimeout(untertitelUhr);
      if (!untertitelAktiv || dialogAktiv) return;
      const z = zeilen[i++];
      if (!z) {
        untertitelAktiv = false;
        elDialog.hidden = true;
        elDialog.innerHTML = '';
        return;
      }
      elDialog.hidden = false;
      elDialog.className = 'hud-dialog dialog-erzaehler-zeile dialog-frei';
      elDialog.innerHTML = `<div class="dialog-bild">${portrait(z.wer)}</div>
      <div class="dialog-text"><div class="dialog-wer" style="color:#ffc53d">${z.wer === 'robby' ? 'Robby' : 'Heilbronn'}</div><p>${escapeHtml(z.text)}</p>${z.hinweis ? `<small class="dialog-hinweis">${z.hinweis}</small>` : ''}</div>`;
      elDialog.onclick = naechste;
      untertitelUhr = setTimeout(naechste, Math.max(4500, z.text.length * 65));
    };
    naechste();
  }
  function untertitelWeg() {
    untertitelAktiv = false;
    clearTimeout(untertitelUhr);
  }
  let stupsZeit = 0;
  function dialogStupsen() {
    const knopf = elDialog.querySelector('#dialog-weiter');
    if (!knopf) return;
    knopf.classList.remove('stups');
    void knopf.offsetWidth;
    knopf.classList.add('stups');
    if (performance.now() - stupsZeit > 6000) {
      stupsZeit = performance.now();
      toast({ titel: 'Erst weiterlesen', text: 'Leertaste, Enter oder E – oder antippen. Danach kannst du wieder laufen.', icon: '💬' });
    }
  }
  function dialog(zeilen) {
    untertitelWeg();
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
      toast({ titel: 'Hier ist noch alles offline', text: `Erst ${vor ? `Station ${vor.nr} · ${vor.name}` : 'die vorherige Station'} wieder online bringen.`, icon: '📡', art: 'fehler' });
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
            <span class="panel-status panel-${stat}">${stat === 'befreit' ? '✨ befreit' : stat === 'gesperrt' ? '📡 offline' : `${sigilSvg(st.gespinst, { groesse: 28 })} ${escapeHtml(g?.name || '')} hält den Ort`}</span></div>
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
      <div class="plan-kopf"><h2>🗺️ Stadtplan Heilbronn</h2><span class="plan-chips"><span class="chip plan-entdeckt">🔍 ${anzahlEntdeckt()} / ${entdeckungen.length} entdeckt</span><span class="chip">💠 ${anzahlPakete()} / ${pakete.length} Datenpakete</span>${echteOrte ? `<span class="chip">📒 ${anzahlOrte()} / ${echteOrte.punkte.length} Orte</span>` : ''}</span><button class="panel-zu" type="button" id="plan-zu" aria-label="Schließen">✕</button></div>
      <div class="plan-flaeche"><canvas id="plan-cv" width="${uebersicht.canvas.width}" height="${uebersicht.canvas.height}"></canvas>
        ${stationen.map((st) => {
          const stat = status(st);
          return `<button type="button" class="plan-punkt plan-${stat}" data-i="${st.i}" style="left:${(st.px * zm * 100) / 640}%;top:${(st.py * zm * 100) / uebersicht.canvas.height}%" title="${st.nr} · ${escapeHtml(st.name)}">${st.nr}</button>`;
        }).join('')}
        <span class="plan-ich" style="left:${(spieler.x * zm * 100) / 640}%;top:${(spieler.y * zm * 100) / uebersicht.canvas.height}%"></span>
      </div>
      <p class="plan-hinweis">Schnellreise mit der Stadtbahn (kostet eine Fahrkarte, Tageskarte gilt): Befreite Stationen und die Station, die jetzt dran ist, antippen und hinspringen. Gold = befreit, orange = jetzt dran, lila = noch offline.</p>
      ${albumHtml()}
      <ol class="plan-liste">${stationen.map((st) => {
        const stat = status(st);
        return `<li class="plan-${stat}"><button type="button" data-i="${st.i}"><b>${st.nr}</b> ${escapeHtml(st.name)} <small>${stat === 'befreit' ? '✨' : stat === 'aktuell' ? '◀ jetzt' : stat === 'gesperrt' ? '📡' : ''}</small></button></li>`;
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
        if (stat !== 'gesperrt' || istLehrkraft()) {
          // Schnellreise = Stadtbahn: Tageskarte, Einzelfahrt oder am Automaten eine ziehen
          let karte = istLehrkraft() ? 'lehrkraft' : entwerte();
          if (!karte && kaufeFahrkarte('einzel')) karte = entwerte() && 'gekauft';
          if (!karte) {
            planZu();
            sound.falsch?.();
            toast({ titel: 'Keine Fahrkarte 🎫', text: `Für die Schnellreise brauchst du eine Fahrkarte (${euro(PREISE.einzel)}), aber dein Guthaben reicht nicht. Erledige Aufgaben – der Bürgermeister bezahlt dich!`, icon: '🚫', art: 'fehler', dauer: 4600 });
            return;
          }
          automatZu();
          bahnFahrt = null;
          boot = false;
          unter = null;
          bahnFahrt = null;
          bootZiel = null;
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
          toast({ titel: `Schnellreise: ${st.name}`, text: karte === 'tag' ? 'Mit deiner Tageskarte – gute Fahrt!' : karte === 'gekauft' ? `Fahrkarte am Automaten gezogen (−${euro(PREISE.einzel)}) und entwertet.` : karte === 'einzel' ? 'Einzelfahrt entwertet. Mit der Stadtbahn ist alles nah.' : 'Mit der Stadtbahn ist alles nah.', icon: '🚋', art: 'ok' });
        } else {
          planZu();
          laufeZu(st.px, st.py);
          toast({ titel: `Unterwegs zu ${st.name}`, text: 'Noch offline – schau sie dir an, betreten geht erst später.', icon: '🚶', art: 'ok' });
        }
      })
    );
    void s;
  }
  // Orte-Album: wie viele echte Orte je Gruppe und Art schon besucht sind
  function albumHtml() {
    if (!echteOrte) return '';
    const jeArt = new Map();
    const jeGruppe = {};
    for (const p of echteOrte.punkte) {
      const a = jeArt.get(p.art) || { gesamt: 0, da: 0 };
      a.gesamt++;
      const g = (jeGruppe[p.art.gruppe] ||= { gesamt: 0, da: 0 });
      g.gesamt++;
      if (ortBesucht(p)) {
        a.da++;
        g.da++;
      }
      jeArt.set(p.art, a);
    }
    const arten = [...jeArt.entries()].sort((x, y) => (GRUPPEN[x[0].gruppe] ? Object.keys(GRUPPEN).indexOf(x[0].gruppe) : 9) - (GRUPPEN[y[0].gruppe] ? Object.keys(GRUPPEN).indexOf(y[0].gruppe) : 9) || y[1].gesamt - x[1].gesamt);
    return `<section class="plan-album"><h3>📒 Orte-Album <small>${anzahlOrte()} von ${echteOrte.punkte.length} echten Orten besucht – lauf einfach vorbei</small></h3>
      <div class="album-gruppen">${Object.entries(GRUPPEN).map(([id, g]) => {
        const z = jeGruppe[id] || { gesamt: 0, da: 0 };
        return `<div class="album-gruppe"><span>${escapeHtml(g.name)}</span><small>${z.da} / ${z.gesamt}</small><div class="balken"><i style="width:${z.gesamt ? (z.da * 100) / z.gesamt : 0}%;background:${g.farbe}"></i></div></div>`;
      }).join('')}</div>
      <div class="album-arten">${arten.map(([art, z]) => `<span class="album-art${z.da ? ' da' : ''}" style="--f:${art.farbe}" title="${escapeHtml(art.name)}: ${z.da} von ${z.gesamt}">${art.icon}<small>${z.da ? z.da : ''}</small></span>`).join('')}</div>
    </section>`;
  }
  function planZu() {
    elPlan.hidden = true;
    elPlan.innerHTML = '';
    cv.focus();
  }

  /* ------------------------------------------------------------ Störstellen unterwegs */
  // Auf dem Weg zur nächsten Station flackern bis zu drei Störstellen von Glitch (intern
  // „Knoten“). Wer drüberläuft, löst eine kurze Aufgabe aus dem, was schon gelernt ist.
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
    elPanel.innerHTML = `<div class="panel-karte knoten-karte" role="dialog" aria-label="Störstelle">
      <div class="knoten-kopf">${sigilSvg(st.gespinst, { groesse: 48 })}<div><span class="chip">⚡ Störstelle · auf dem Weg zu ${escapeHtml(st.name)}</span><h2>Bug ${escapeHtml(g?.name || '')} blockiert den Weg</h2></div>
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
        // Die Stadt zahlt: beim ersten Versuch richtig 1 €, sonst 50 Cent
        const lohn = verdiene(versucht ? 50 : 100, { key: `knoten:${st.id}:${index}`, grund: 'Störstelle repariert' });
        if (lohn) {
          const z = document.createElement('div');
          z.className = 'lohn-mini';
          z.innerHTML = `🏛️ <b>+${euro(lohn)}</b> von der Stadt${versucht ? ' <small>(mit Fehler nur die Hälfte)</small>' : ' <small>– fehlerfrei!</small>'}`;
          karte.appendChild(z);
          setTimeout(() => muenzenFliegen(z, lohn), 200);
        }
        const lob = stimme.erfolg();
        if (lob) blaseEinhaengen(karte, lob.id, lob.text, { art: 'lob', pose: lob.pose, klein: true });
        setTimeout(() => {
          schliessen();
          const rest = (getStadt().knoten?.[st.id] || []).filter((k) => !k.geloest).length;
          toast({ titel: 'Störstelle repariert!', text: rest ? `Noch ${rest} auf dem Weg zu ${st.name}.` : `Der Weg zu ${st.name} ist frei.`, icon: '🔧', art: 'ok' });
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
    if (!dialogAktiv && !panelOffen && elPlan.hidden && !unter && !bahnFahrt && !automatOffen && elBrief.hidden) {
      if (tasten.has('arrowleft') || tasten.has('a')) vx -= 1;
      if (tasten.has('arrowright') || tasten.has('d')) vx += 1;
      if (tasten.has('arrowup') || tasten.has('w')) vy -= 1;
      if (tasten.has('arrowdown') || tasten.has('s')) vy += 1;
      if (boot && !vx && !vy && bootZiel) {
        const dx = bootZiel[0] - spieler.x, dy = bootZiel[1] - spieler.y;
        const d = Math.hypot(dx, dy);
        if (d < 1.5) {
          bootZiel = null;
          tippZiel = null;
        } else {
          vx = dx / d;
          vy = dy / d;
        }
      }
      if (!boot && !vx && !vy && pfad?.length) {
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
    haltZeit = len > 0 ? haltZeit + dt : 0;
    if (len > 0) {
      // Gehen → nach kurzem Anlauf rennen; lange Tipp-Wege und Umschalt sofort schnell; Roller am schnellsten
      const anlauf = Math.min(1, haltZeit / ANLAUF);
      const tempo = boot ? BOOT : roller ? ROLLER : tasten.has('shift') || (pfad && pfad.length > 4) ? RENNEN : TEMPO + (RENNEN - TEMPO) * anlauf * anlauf;
      spieler.tempo = tempo;
      const v = tempo * dt;
      vx = (vx / len) * v;
      vy = (vy / len) * v;
      const ax = spieler.x, ay = spieler.y;
      // Zu Fuß: Häuser sperren, Wasser nicht (wer reinläuft, geht unter). Tipp-Wege meiden Wasser.
      // Im Boot: nur Wasser.
      const imRand = (x, y) => x > 0 && y > 0 && x < W.breite && y < W.hoehe;
      const frei = (x, y) => (boot ? imRand(x, y) && imWasser(W, x, y) : (pfad ? !gesperrt(W, x, y) : imRand(x, y) && !gebaeudeBei(W, x, y)) && !marktBlock(x, y));
      if (frei(spieler.x + vx, spieler.y)) spieler.x += vx;
      if (frei(spieler.x, spieler.y + vy)) spieler.y += vy;
      if (boot) {
        let dw = Math.atan2(vy, vx) - bootW;
        while (dw > Math.PI) dw -= Math.PI * 2;
        while (dw < -Math.PI) dw += Math.PI * 2;
        bootW += dw * Math.min(1, dt * 5);
      }
      const bewegt = Math.hypot(spieler.x - ax, spieler.y - ay);
      // Im Boot gegen das Ufer drücken = aussteigen
      if (boot) {
        landDruck = bewegt < v * 0.2 ? landDruck + dt : 0;
        if (landDruck > 0.45 && landBei(W, spieler.x, spieler.y, 6)) {
          landDruck = 0;
          aussteigen();
        }
      } else if (imWasser(W, spieler.x, spieler.y) && !aufBruecke(W, spieler.x, spieler.y)) untergehen();
      if (bewegt < 0.001 && pfad) pfad.shift();
      schritteSeitSpeichern += bewegt;
      if (Math.abs(vx) > Math.abs(vy)) spieler.dir = vx < 0 ? 'links' : 'rechts';
      else spieler.dir = vy < 0 ? 'hinten' : 'vorne';
      spieler.phase += dt * (roller || boot ? 4 : v / dt > TEMPO + 1 ? 14 : 10);
      spieler.frame = Math.floor(spieler.phase) % 4;
    } else spieler.frame = -1;

    // Robby schwebt hinterher
    const rx = spieler.x + (spieler.dir === 'links' ? 5 : -5), ry = spieler.y - 2;
    robby.x += (rx - robby.x) * Math.min(1, dt * 3);
    robby.y += (ry - robby.y) * Math.min(1, dt * 3);

    // Robby gibt ab und zu einen Tipp (nach 20 s Stillstand oder alle 90 s)
    // Untergehen: nach 1,6 s an einem anderen Ufer wieder auftauchen
    if (unter && t - unter.ab > 1.6) auftauchenAnderswo();
    // Wer lange steht, schaut sich um
    idle = spieler.laeuft || boot || unter ? 0 : idle + dt;
    if (idle > 6 && t - auftauchen > 1) spieler.dir = ['vorne', 'links', 'vorne', 'rechts'][Math.floor((idle - 6) / 1.3) % 4];
    // Staub beim Rennen, Schaum hinter dem Boot, Tropfen, wenn man nass ist
    if (spieler.laeuft && t > staubZeit && (spieler.tempo > TEMPO + 2 || boot)) {
      staubZeit = t + (boot ? 0.05 : 0.08);
      const r = spieler.dir === 'links' ? 1 : spieler.dir === 'rechts' ? -1 : 0;
      const hx = boot ? -Math.cos(bootW) * 5 : r * 1.2, hy = boot ? -Math.sin(bootW) * 5 : spieler.dir === 'vorne' ? -0.6 : 0.6;
      staub.push({ x: spieler.x + hx + (zufall(t * 9) - 0.5) * 1.5, y: spieler.y + hy + (zufall(t * 7) - 0.5) * 1.2, ab: t, farbe: boot ? '#ffffff' : '#d8cdb8', r: boot ? 1.4 : roller ? 0.9 : 1.2 });
      if (staub.length > 60) staub.shift();
    }
    while (staub.length && t - staub[0].ab > 0.7) staub.shift();
    while (wellen.length && t - wellen[0].ab > 1.6) wellen.shift();
    if (nassBis > t && !unter && zufall(t * 31) < dt * 9) funken.push({ x: spieler.x + (zufall(t * 5) - 0.5) * 3, y: spieler.y, h: 4 + zufall(t * 3) * 5, vx: 0, vy: 0, vh: 0, farbe: '#5fb2e6', bis: t + 0.7 });
    schiffe.update(dt, t, spieler);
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
    naheStation = nah;
    if (t > wasserPruefen) {
      wasserPruefen = t + 0.3;
      wasserNah = boot || unter ? null : wasserBei(W, spieler.x, spieler.y, 7);
    }
    redePartner = null;
    let hundNah = null, hundD = 3.5;
    if (!boot && !unter && !bahnFahrt) {
      for (const p of passanten) {
        if (!p.hund) continue;
        const d = Math.hypot(p.hund.x - spieler.x, p.hund.y - spieler.y);
        if (d < hundD) {
          hundD = d;
          hundNah = p;
        }
      }
    }
    if (!boot && !unter && !bahnFahrt && !(spieler.laeuft && (spieler.tempo || 0) > TEMPO + 1)) {
      let nd = 5;
      for (const p of passanten) {
        const d = Math.hypot(p.x - spieler.x, p.y - spieler.y);
        if (d < nd) {
          nd = d;
          redePartner = p;
        }
      }
      // Wer auf dich wartet (Fundstück zurück) oder um Hilfe bittet, hat Vorrang
      for (const p of passanten) {
        if (!(p.bitte || p === auftrag?.geber)) continue;
        if (Math.hypot(p.x - spieler.x, p.y - spieler.y) < 5) redePartner = p;
      }
    }
    const bahnNah = !bahnFahrt && !boot && !unter ? bahnInDerNaehe() : null;
    const automatH = !bahnFahrt && !boot && !unter && !bahnNah ? halte.find((h) => { const [ax, ay] = automatPos(h); return Math.abs(ax - spieler.x) < 4 && Math.abs(ay - spieler.y) < 4; }) : null;
    let neu = null;
    if (dialogAktiv || unter || automatOffen) neu = null;
    // Eine noch gesperrte Station verdeckt nicht das Einsteigen in eine wartende Bahn
    else if (nah && !bahnFahrt && !(bahnNah && status(nah) === 'gesperrt')) {
      const stat = status(nah);
      const st = nah;
      neu = { key: `st${nah.i}${stat}`, taste: 'e', gesperrt: stat === 'gesperrt', klang: stat === 'aktuell', tun: () => stationBetreten(st),
        html: stat === 'gesperrt' ? `📡 ${escapeHtml(nah.name)} – noch offline` : `<kbd>E</kbd> ${stat === 'befreit' ? '✨' : '⚔️'} ${escapeHtml(nah.name)} betreten` };
    } else if (bahnFahrt) {
      const b = bahnFahrt.b;
      neu = bahnFahrt.raus ? { key: 'raus-kontrolle', gesperrt: true, html: '🚨 Der Kontrolleur bringt dich zur Tür …' } : b.halt > 0.6 && b.haltBei && t - bahnFahrt.ab > 3 ? { key: `raus${b.haltBei}`, taste: 'e', tun: bahnAussteigen, html: `<kbd>E</kbd> 🚏 Aussteigen: ${escapeHtml(b.haltBei)}` } : { key: 'bahnfahrt', gesperrt: true, html: '🚋 Gute Fahrt! Aussteigen an der nächsten Haltestelle' };
    } else if (bahnNah) {
      const b = bahnNah;
      const hatKarte = tageskarteGilt() || getState().geld.einzel > 0;
      neu = { key: `rein${b.nr}${b.haltBei}${hatKarte}`, taste: 'e', tun: () => bahnEinsteigen(b), klang: true, html: hatKarte ? `<kbd>E</kbd> 🚋 Einsteigen (${escapeHtml(b.haltBei)}) · 🎫` : '<kbd>E</kbd> 🚋 Einsteigen – ohne Fahrkarte! 😬' };
    } else if (automatH) {
      const h = automatH;
      neu = { key: `aut${h.name}`, taste: 'e', tun: () => automatAuf(h), html: '<kbd>E</kbd> 🎫 Fahrkarte kaufen' };
    } else if (boot) {
      const land = landBei(W, spieler.x, spieler.y, 9);
      neu = land ? { key: 'aus', taste: 'b', tun: aussteigen, html: '<kbd>B</kbd> ⚓ Aussteigen' } : { key: 'fahrt', gesperrt: true, html: '⛵ Ahoi! Zum Aussteigen ans Ufer fahren' };
    } else if (hundNah && (!redePartner || hundD < Math.hypot(redePartner.x - spieler.x, redePartner.y - spieler.y))) {
      const p = hundNah;
      neu = { key: `h${p.id}`, taste: 'e', tun: () => streicheln(p), html: `<kbd>E</kbd> 🐶 ${escapeHtml(p.hund.name)} streicheln` };
    } else if (redePartner) {
      const p = redePartner;
      const zurueck = auftrag?.geber === p && auftrag.gefunden;
      const hilfe = p.bitte && !auftrag;
      neu = { key: `p${p.id}${zurueck ? 'z' : hilfe ? 'h' : ''}`, taste: 'e', tun: () => rede(p), html: zurueck ? `<kbd>E</kbd> 🎁 ${escapeHtml(auftrag.ding.name)} zurückgeben` : hilfe ? `<kbd>E</kbd> ❗ ${escapeHtml(p.name)} braucht Hilfe` : `<kbd>E</kbd> 💬 Mit ${escapeHtml(p.name)} reden` };
    } else if (wasserNah && !pfad) neu = { key: 'boot', taste: 'b', tun: einsteigen, html: '<kbd>B</kbd> ⛵ Boot nehmen' };
    // Erster Start: Wer nicht weiß, wohin, lässt die Figur per Knopf zum Bahnhofsvorplatz laufen
    if (!neu && vorplatzErreicht && !pfad && !dialogAktiv && stationen[0]) neu = { key: 'vorplatz', taste: 'e', tun: () => laufeZu(stationen[0].px, stationen[0].py), html: '<kbd>E</kbd> 🚶 Zum Bahnhofsvorplatz laufen' };
    setzeAktion(neu);

    zugBewegen(dt);
    if (vorplatzErreicht && stationen[0] && Math.hypot(stationen[0].px - spieler.x, stationen[0].py - spieler.y) < 28) {
      const fertig = vorplatzErreicht;
      vorplatzErreicht = null;
      fertig();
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
    // Störstellen berühren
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
      // Angerempelt? Dann gibt’s eine Antwort im Ton der Person (und sie macht einen Schritt zur Seite)
      const pd = Math.hypot(p.x - spieler.x, p.y - spieler.y);
      if (pd < 2.2 && spieler.laeuft && !boot && (spieler.tempo || 0) > TEMPO + 1 && t > p.rempelSperre && p.char) {
        p.rempelSperre = t + 6;
        p.sagt = waehle(p.char.rempler);
        p.sagtBis = t + 3;
        p.emote = p.char.id === 'grummel' || p.char.id === 'schwaebisch' ? '💢' : '❗';
        p.huepf = t;
        sound.rempler?.();
        const ax = p.x + ((p.x - spieler.x) / (pd || 1)) * 1.6, ay = p.y + ((p.y - spieler.y) / (pd || 1)) * 1.6;
        if (!gesperrt(W, ax, ay)) {
          p.x = ax;
          p.y = ay;
        }
        continue;
      }
      // Ab und zu sagt jemand im Vorbeigehen etwas
      if (t > plauderSperre && !dialogAktiv && !panelOffen && Math.hypot(p.x - spieler.x, p.y - spieler.y) < 3.5) {
        plauderSperre = t + 12;
        if (zufall(t * 7.3) < 0.5) sprich(p);
      }
      if (p.fest) {
        p.phase += dt * 2.2;
        p.dir = 'vorne';
        continue;
      }
      if (p.wartet) {
        // schaut sich suchend um
        p.dir = ['links', 'vorne', 'rechts', 'vorne'][Math.floor(t / 1.3 + p.id) % 4];
        continue;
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
    // Hunde folgen an der Leine, bellen, wenn man vorbeirennt; Mimi läuft heim
    for (const p of passanten) {
      const h = p.hund;
      if (h) {
        const dx = p.x - h.x, dy = p.y - h.y, d = Math.hypot(dx, dy);
        h.laeuft = d > 4.6;
        if (h.laeuft) {
          const v = Math.min(d - 4.4, Math.max(p.tempo * 1.15, (d - 4.4) * 3) * dt);
          h.x += (dx / d) * v;
          h.y += (dy / d) * v;
          h.lauf += dt * 14;
          if (Math.abs(dx) > 0.3) h.rechts = dx > 0;
        }
        const sd = Math.hypot(h.x - spieler.x, h.y - spieler.y);
        if (sd < 5 && spieler.laeuft && (spieler.tempo || 0) > TEMPO + 1 && t > h.bellSperre) {
          h.bellSperre = t + 5;
          h.freude = t - 0.6;
          sound.wuff?.();
          popup(h.x, h.y, 'Wuff!', '#ffffff');
        }
      }
      const kz = p.katze;
      if (kz) {
        const dx = p.x - kz.x, dy = p.y - kz.y, d = Math.hypot(dx, dy);
        if (d > 3.2) {
          kz.x += (dx / d) * Math.min(d - 3, 5 * dt);
          kz.y += (dy / d) * Math.min(d - 3, 5 * dt);
          kz.lauf += dt * 14;
          kz.rechts = dx > 0;
        }
        if (t > kz.bis) p.katze = null;
      }
    }
    // Ab und zu bittet jemand in der Nähe um Hilfe (❗ über dem Kopf)
    if (!auftrag && t > bitteSperre) {
      bitteSperre = t + 6;
      const offen = passanten.find((p) => p.bitte);
      if (offen && Math.hypot(offen.x - spieler.x, offen.y - spieler.y) > 260) {
        offen.bitte = null;
        offen.wartet = false;
      } else if (!offen) {
        const kandidat = passanten.find((p) => !p.fest && p.char && FUNDSACHEN[p.char.id] && !p.hund && p.sagtBis < t && Math.hypot(p.x - spieler.x, p.y - spieler.y) > 15 && Math.hypot(p.x - spieler.x, p.y - spieler.y) < 70);
        if (kandidat) {
          kandidat.bitte = FUNDSACHEN[kandidat.char.id];
          kandidat.wartet = true;
          bitteSperre = t + 30;
        }
      }
    }
    // Auftrag: Fundstück finden, zurückbringen
    if (auftrag) {
      const a = auftrag;
      if (!a.gefunden && !boot && !unter && Math.hypot(a.x - spieler.x, a.y - spieler.y) < 2.6) {
        a.gefunden = true;
        if (a.ding.katze) {
          a.katze = { x: a.x, y: a.y, lauf: 0, rechts: true };
          sound.miau?.();
        } else sound.stempel?.();
        funkenBei(a.x, a.y, ['#ffc53d', '#ffffff', '#9b8cff']);
        popup(a.x, a.y, a.ding.emoji, '#ffffff');
        toast({ titel: `Gefunden: ${a.ding.name}!`, text: a.ding.katze ? `Mimi läuft dir hinterher. Bring sie zu ${a.geber.name} zurück!` : `Bring es zu ${a.geber.name} zurück – der Pfeil zeigt dir den Weg.`, icon: a.ding.emoji, art: 'ok', dauer: 4000 });
      }
      if (a.katze) {
        const k = a.katze, dx = spieler.x + 3.4 - k.x, dy = spieler.y + 1.2 - k.y, d = Math.hypot(dx, dy); // läuft schräg neben dir
        k.laeuft = d > 1.2;
        if (k.laeuft) {
          const v = Math.min(d - 1, Math.max(4, (d - 1) * 2.5) * dt);
          k.x += (dx / d) * v;
          k.y += (dy / d) * v;
          k.lauf += dt * 14;
          if (Math.abs(dx) > 0.2) k.rechts = dx > 0;
        }
        if (d > 25) [k.x, k.y] = [spieler.x - 1.5, spieler.y]; // nach Schnellreise oder Bootsfahrt: hinterherflitzen
      }
    }
    // Stadtbahnen
    for (const b of bahnen) {
      const mit = bahnFahrt?.b === b;
      if (b.halt > 0) {
        b.halt -= dt;
        if (b.halt <= 0) {
          b.abfahrt = t;
          if (mit || Math.hypot(b.x - spieler.x, b.y - spieler.y) < 40) sound.bimmel?.();
        }
        if (mit) [spieler.x, spieler.y] = [b.x, b.y];
        continue;
      }
      const zx = tram.xs[b.nach], zy = tram.ys[b.nach];
      const dx = zx - b.x, dy = zy - b.y;
      const d = Math.hypot(dx, dy);
      // Steht jemand vorne auf dem Gleis? Dann bremsen und klingeln.
      if (!mit && d > 0.01) {
        const fx = b.x + (dx / d) * 6, fy = b.y + (dy / d) * 6;
        if (Math.hypot(fx - spieler.x, fy - spieler.y) < 4.5 && !boot && !unter) {
          b.wartet = (b.wartet || 0) + dt;
          if (!(b.warnBimmel > t)) {
            b.warnBimmel = t + 3.5;
            sound.bimmel?.();
          }
          continue;
        }
      }
      b.wartet = 0;
      // Klingeln, wenn die Bahn nah an dir vorbeifährt
      if (!mit && !(b.bimmel > t) && Math.hypot(b.x - spieler.x, b.y - spieler.y) < 30) {
        b.bimmel = t + 25;
        sound.bimmel?.();
      }
      // An einer echten Haltestelle angekommen? Dann halten (nicht zweimal hintereinander an derselben)
      const h = halte.find((h) => Math.abs(h.x - b.x) < 2.2 && Math.abs(h.y - b.y) < 2.2);
      if (h && h.name !== b.letzterHalt) {
        b.halt = mit ? 9 : 7;
        b.haltBei = h.name;
        b.letzterHalt = h.name;
        if (mit && !bahnFahrt.raus) {
          sound.gong?.();
          toast({ titel: h.name, text: 'Haltestelle – drück E oder tippe auf „Aussteigen“. Sitzen bleiben fährt weiter.', icon: '🚏', art: 'ok', dauer: 3200 });
        }
        continue;
      }
      if (!h) {
        const lh = b.letzterHalt && halte.find((x) => x.name === b.letzterHalt);
        if (lh && Math.hypot(b.x - lh.x, b.y - lh.y) > 40) b.letzterHalt = null;
        b.haltBei = null;
      }
      if (d < 0.6) {
        bahnWeiter(b);
      } else {
        // sanft anfahren und vor Haltestellen bremsen
        const anfahr = Math.min(1, 0.3 + (t - (b.abfahrt || 0)) * 0.35);
        let bremse = 1;
        for (const h of halte) {
          if (h.name === b.letzterHalt) continue;
          const hd = Math.hypot(h.x - b.x, h.y - b.y);
          if (hd < 25 && (h.x - b.x) * dx + (h.y - b.y) * dy > 0) bremse = Math.min(bremse, Math.max(0.25, hd / 25));
        }
        const v = Math.min(d, 8.5 * anfahr * bremse * dt);
        b.x += (dx / d) * v;
        b.y += (dy / d) * v;
      }
      if (mit) [spieler.x, spieler.y] = [b.x, b.y];
      const l = b.spur[b.spur.length - 1];
      if (!l || Math.hypot(l[0] - b.x, l[1] - b.y) > 1.5) {
        b.spur.push([b.x, b.y]);
        if (b.spur.length > 22) b.spur.shift();
      }
    }

    // Fahrkartenkontrolle während der Fahrt; ohne Fahrkarte an der nächsten Haltestelle raus
    if (bahnFahrt && !bahnFahrt.kontrolle && bahnFahrt.kontrolleAb && t > bahnFahrt.kontrolleAb && bahnFahrt.b.halt <= 0) kontrolleStart();
    if (bahnFahrt?.raus && bahnFahrt.b.halt > 0 && bahnFahrt.b.haltBei) rauswerfen();
    if (rauswurf && !rauswurf.gelandet && t - rauswurf.ab >= 0.8) {
      rauswurf.gelandet = true;
      sound.plumps?.();
      for (let i = 0; i < 10; i++) staub.push({ x: spieler.x + (zufall(t * 3 + i) - 0.5) * 5, y: spieler.y + (zufall(t * 7 + i) - 0.5) * 2, ab: t, farbe: '#d8cdb8', r: 1.6 });
    }
    if (rauswurf && t - rauswurf.ab > 4) rauswurf = null;
    // Brief vom Bürgermeister beim ersten Besuch seit dem Geldsystem
    if (!getState().geld.brief && elBrief.hidden && !dialogAktiv && !panelOffen && t > 3 && getStadt().prolog && !untertitelAktiv) briefZeigen();

    // Autos, Enten, Tauben
    leben.update(dt, t, spieler);
    const wl = wetter.update(dt, t);
    const schneeKnopf = !schneeLiegt() || boot;
    if (elSchnee.hidden !== schneeKnopf) elSchnee.hidden = schneeKnopf;
    for (let i = baelle.length - 1; i >= 0; i--) {
      const b = baelle[i];
      // Ziel verfolgen, damit der Ball trifft, auch wenn es weiterläuft
      if (b.vomSpieler && b.ziel && t > b.ab) {
        const zx = b.hund ? b.hund.x : b.ziel.x, zy = b.hund ? b.hund.y : b.ziel.y;
        b.x1 += (zx - b.x1) * Math.min(1, dt * 8);
        b.y1 += (zy - b.y1) * Math.min(1, dt * 8);
      } else if (!b.vomSpieler && t > b.ab) {
        b.x1 += (spieler.x - b.x1) * Math.min(1, dt * 3);
        b.y1 += (spieler.y - b.y1) * Math.min(1, dt * 3);
      }
      if (t - b.ab >= b.dauer) {
        baelle.splice(i, 1);
        schneeballLandet(b);
      }
    }
    if (wl.neu === 'schnee') toast({ titel: 'Es schneit! ❄️', text: 'Flocken über Heilbronn – und deine Fußspuren bleiben im Schnee.', icon: '❄️', art: 'ok', dauer: 4000 });
    if (wl.neu === 'regen') toast({ titel: 'Es fängt an zu regnen', text: 'Die Leute spannen ihre Schirme auf.', icon: '🌧️', art: 'ok', dauer: 3500 });
    if (wl.art === 'schnee' && wl.staerke > 0.4 && !boot && !unter && spieler.laeuft) {
      spurWeg += (spieler.tempo || TEMPO) * dt;
      if (spurWeg > 0.75) {
        spurWeg = 0;
        spuren.push({ x: spieler.x, y: spieler.y, ab: t, seite: spuren.length % 2 ? 1 : -1, dir: spieler.dir });
        if (spuren.length > 90) spuren.shift();
      }
    }
    if (t > zeitPruefen) {
      zeitPruefen = t + 5;
      zeit = licht.tageszeit();
    }

    // Datenpakete einsammeln
    if (!dialogAktiv && !panelOffen && !knotenOffen) {
      for (const p of pakete) {
        if (Math.abs(p.x - spieler.x) > 4.5 || Math.abs(p.y - spieler.y) > 4.5 || paketDa(p)) continue;
        if (!stadtSammeln('pakete', p.key)) continue;
        const n = anzahlPakete();
        vergibXp(2, { key: `paket:${p.key}` });
        sound.paket?.();
        funkenBei(p.x, p.y, ['#2fe6ff', '#9ff4ff', '#ffffff', '#c13cff']);
        popup(p.x, p.y, '+2 XP', '#2fe6ff');
        if (n === 1) toast({ titel: 'Datenpaket gefunden!', text: `Glitch hat ${pakete.length} davon in der Stadt verstreut. Sammle sie ein – jedes bringt 2 XP.`, icon: '💠', art: 'ok', dauer: 5000 });
        else if (n % 10 === 0 || n === pakete.length) toast({ titel: `${n} / ${pakete.length} Datenpakete`, text: n === pakete.length ? 'Alle eingesammelt! Glitch hat nichts mehr zu verstecken.' : 'Weiter so – die Stadt kommt wieder online.', icon: '💠', art: 'ok' });
        meldeMeilensteine(meilensteinePruefen({ ereignis: 'paket' }));
      }
    }

    // Echte Orte in der Nähe kommen ins Orte-Album
    if (echteOrte && t > stempelSperre && !dialogAktiv && !panelOffen) {
      stempelSperre = t + 0.3;
      for (const p of echteOrte.punkte) {
        if (Math.abs(p.x - spieler.x) > 16 || Math.abs(p.y - spieler.y) > 16 || ortBesucht(p)) continue;
        if (Math.hypot(p.x - spieler.x, p.y - spieler.y) > 16) continue;
        if (!stadtSammeln('orte', p.key)) continue;
        sound.stempel?.();
        popup(p.x, p.y - p.dach, `✓ ${p.art.icon} ${p.name || p.art.name}`, p.art.farbe);
        const n = anzahlOrte();
        if (n % 25 === 0) {
          vergibXp(10, { key: `album:${n}` });
          toast({ titel: `Orte-Album: ${n} Orte`, text: `Du kennst Heilbronn immer besser (+10 XP). Das Album findest du im Stadtplan.`, icon: '📒', art: 'ok' });
          meldeMeilensteine(meilensteinePruefen({ ereignis: 'album' }));
        }
        break;
      }
    }

    // Funken und Popups
    for (let i = funken.length - 1; i >= 0; i--) {
      const f = funken[i];
      if (t > f.bis) {
        funken.splice(i, 1);
        continue;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.h = Math.max(0, f.h + f.vh * dt);
      f.vh -= 30 * dt;
    }
    while (popups.length && t - popups[0].ab > 1.6) popups.shift();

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
    if (!breite || !hoehe) return; // Karte gerade unsichtbar (z. B. Stationsfenster offen)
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

    const ansicht = { welt2bild, kz: kamera.zoom, z, dpr, breite, hoehe, x0, y0, x1, y1, besucht: ortBesucht };
    wetter.zeichneBoden(ctx, ansicht);
    leben.zeichneBoden(ctx, ansicht, t);
    schiffe.zeichneBoden(ctx, ansicht, t);
    for (const sp of spuren) {
      const a = (t - sp.ab) / 40;
      if (a > 1) continue;
      const quer = sp.dir === 'links' || sp.dir === 'rechts';
      const [px, py] = welt2bild(sp.x + (quer ? 0 : sp.seite * 0.35), sp.y + (quer ? sp.seite * 0.25 : 0));
      ctx.fillStyle = `rgba(110,125,150,${0.45 * (1 - a)})`;
      ctx.beginPath();
      ctx.ellipse(px, py, (quer ? 0.45 : 0.28) * z, (quer ? 0.2 : 0.4) * z * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const wl of wellen) {
      const a = (t - wl.ab) / 1.6;
      if (a < 0) continue;
      const [px, py] = welt2bild(wl.x, wl.y);
      ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - a)})`;
      ctx.lineWidth = Math.max(1, 0.4 * z);
      ctx.beginPath();
      ctx.ellipse(px, py, (1.5 + a * 7) * wl.gross * z, (0.8 + a * 3.5) * wl.gross * z, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    zugZeichnen(z);
    // Stadtbahnen (von oben, als Zug entlang der Spur)
    for (const b of bahnen) {
      if (b.spur.length < 2) continue;
      if (b.x < x0 - 60 || b.x > x1 + 60 || b.y < y0 - 60 || b.y > y1 + 60) continue;
      const punkte = b.spur.map(([sx, sy]) => welt2bild(sx, sy));
      punkte.push(welt2bild(b.x, b.y));
      zeichneBahn(ctx, punkte, z, { nacht: zeit.dunkel, t: t + b.nr, halt: b.halt > 0, mitfahrer: bahnFahrt?.b === b });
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

    echteOrte?.zeichneStrassen(ctx, ansicht);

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

    // Störstellen auf dem Weg
    if (a0) {
      for (const k of getStadt().knoten?.[a0.id] || []) {
        if (k.geloest || k.x < x0 - 10 || k.x > x1 + 10 || k.y < y0 - 10 || k.y > y1 + 10) continue;
        const [px, py] = welt2bild(k.x, k.y);
        const p = 0.5 + 0.5 * Math.sin(t * 3 + k.x);
        ctx.save();
        // flackerndes Pixelfeld auf dem Boden
        ctx.fillStyle = `rgba(193,60,255,${0.16 + 0.1 * p})`;
        ctx.beginPath();
        ctx.ellipse(px, py, 5.5 * z, 3.2 * z, 0, 0, Math.PI * 2);
        ctx.fill();
        stoerPixel(px - 5 * z, py - 3 * z, 10 * z, 6 * z, k.x * 7 + k.y, 9, 0.9);
        const img = sigille[a0.gespinst] || sigille.knoten;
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
      if (e.art === 'fountain') zeichneFontaene(px + 5.5 * z, py + 1.5 * z, z, e.x);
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

    // Schilder der echten Orte (Cafés, Läden, Schulen …) auf den Dächern
    echteOrte?.zeichnePunkte(ctx, ansicht);

    // Staub und Schaum
    for (const st of staub) {
      const a = (t - st.ab) / 0.7;
      const [px, py] = welt2bild(st.x, st.y);
      ctx.globalAlpha = 0.55 * (1 - a);
      ctx.fillStyle = st.farbe;
      ctx.beginPath();
      ctx.ellipse(px, py - a * 1.5 * z, (st.r + a * 1.6) * z, (st.r + a * 1.6) * 0.6 * z, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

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
        const hops = t - p.huepf < 0.45 ? Math.sin(((t - p.huepf) / 0.45) * Math.PI) * 2.2 * z : p.fest ? Math.abs(Math.sin(t * 4.2)) * 0.6 * z : 0;
        const s = FIGUR * 0.92 * z;
        if (p.fest) zeichneMusik(p, px, py, s);
        drawAvatar(ctx, p.cfg, { x: px, y: py - hops, s, dir: p.dir, frame: p.fest || p.sagtBis > t ? -1 : Math.floor(p.phase) % 4 });
        if (p.fest) {
          ctx.font = `${Math.round(34 * s)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.save();
          ctx.translate(px + 4 * s, py - hops - 34 * s);
          ctx.rotate(-0.35 + Math.sin(t * 8.4) * 0.08);
          ctx.fillText(p.instr, 0, 0);
          ctx.restore();
        }
        const kopfY = py - hops - 72 * s;
        const wl = wetter.lage;
        if (wl.art === 'regen' && wl.staerke > 0.3 && p.id % 3 && !p.fest) {
          // Regenschirm
          const sx = px + (p.dir === 'links' ? -4 : 4) * s, sy = kopfY - 8 * s;
          ctx.strokeStyle = '#333';
          ctx.lineWidth = Math.max(1, 1.5 * s);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, sy + 34 * s);
          ctx.stroke();
          ctx.globalAlpha = Math.min(1, wl.staerke * 1.5);
          ctx.fillStyle = ['#e23c3c', '#3fb0ff', '#ffc53d', '#2f6b3a', '#9b8cff', '#ff8ad8'][p.id % 6];
          ctx.beginPath();
          ctx.moveTo(sx - 24 * s, sy);
          ctx.quadraticCurveTo(sx, sy - 26 * s, sx + 24 * s, sy);
          for (let i = 3; i >= 0; i--) ctx.quadraticCurveTo(sx - 18 * s + i * 12 * s, sy + 4 * s, sx - 24 * s + i * 12 * s, sy);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        if (wl.art === 'schnee' && wl.staerke > 0.3 && (t * 0.5 + p.id * 0.37) % 1 < 0.25) {
          const a = ((t * 0.5 + p.id * 0.37) % 1) / 0.25;
          ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - a)})`;
          ctx.beginPath();
          ctx.arc(px + (p.dir === 'links' ? -1 : 1) * (8 + a * 8) * s, kopfY + 20 * s - a * 4 * s, (3 + a * 4) * s, 0, Math.PI * 2);
          ctx.fill();
        }
        if (p.bitte && !(auftrag && auftrag.geber === p && !auftrag.gefunden)) {
          // Ausrufezeichen: braucht Hilfe (oder wartet auf das Fundstück)
          const hb = Math.abs(Math.sin(t * 4)) * 4 * s;
          const r = Math.max(11 * dpr, 11 * s);
          ctx.fillStyle = auftrag?.geber === p ? '#2fd27a' : '#ffc53d';
          ctx.strokeStyle = '#231c3a';
          ctx.lineWidth = Math.max(1.5, 2 * s);
          ctx.beginPath();
          ctx.arc(px, kopfY - 12 * s - hb - r, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#231c3a';
          ctx.font = `900 ${Math.round(r * 1.4)}px 'Unbounded Variable', sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(auftrag?.geber === p ? auftrag.ding.emoji : '!', px, kopfY - 12 * s - hb - r + r * 0.08);
        }
        // Gefühl über dem Kopf, solange die Person spricht
        if (p.sagtBis > t && p.emote) {
          const auf = Math.min(1, (t - p.huepf) * 5);
          ctx.font = `${Math.round(16 * dpr * auf + 2)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(p.emote, px + 7 * s * 3, kopfY + 6 * s);
        }
        if (p.sagtBis > t && p.sagt) blasen.push([px, kopfY, p.sagt, Math.min(1, (p.sagtBis - t) * 2), p.char ? `${p.name} · ${p.char.name}` : null]);
        else if (p === redePartner) {
          ctx.font = `700 ${11 * dpr}px 'Atkinson Hyperlegible', sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          const txt = `${p.char?.emoji || ''} ${p.name}`;
          const w = ctx.measureText(txt).width + 10 * dpr;
          ctx.fillStyle = 'rgba(15,12,31,0.75)';
          ctx.fillRect(px - w / 2, kopfY - 16 * dpr, w, 15 * dpr);
          ctx.fillStyle = '#fff';
          ctx.fillText(txt, px, kopfY - 5 * dpr);
        }
      } });
    }
    if (markt) {
      for (const b of markt.buden) {
        if (b.x < x0 - 10 || b.x > x1 + 10 || b.y < y0 - 5 || b.y > y1 + 15) continue;
        dinge.push({ y: b.y, zeichne: () => {
          const [px, py] = welt2bild(b.x, b.y);
          zeichneBude(ctx, px, py, z, b, t, zeit.dunkel);
        } });
      }
      const bm = markt.baum;
      if (bm.x > x0 - 15 && bm.x < x1 + 15 && bm.y > y0 - 5 && bm.y < y1 + 30) dinge.push({ y: bm.y, zeichne: () => {
        const [px, py] = welt2bild(bm.x, bm.y);
        zeichneBaum(ctx, px, py, z, t);
      } });
    }
    for (const p of passanten) {
      const h = p.hund;
      if (h && h.x > x0 - 5 && h.x < x1 + 5 && h.y > y0 - 5 && h.y < y1 + 8) dinge.push({ y: h.y, zeichne: () => {
        const [px, py] = welt2bild(h.x, h.y);
        const s = FIGUR * 0.92 * z;
        const kragen = zeichneHund(ctx, px, py, s, h, { rechts: h.rechts, lauf: h.lauf, laeuft: h.laeuft, t: t + p.id, freude: t - h.freude < 1.6 ? 1 : 0 });
        // Leine zur Hand
        const [ox, oy] = welt2bild(p.x, p.y);
        ctx.strokeStyle = 'rgba(60,30,20,0.85)';
        ctx.lineWidth = Math.max(1, 1.3 * s);
        ctx.beginPath();
        ctx.moveTo(kragen[0], kragen[1]);
        ctx.quadraticCurveTo((kragen[0] + ox) / 2, Math.max(kragen[1], oy - 30 * s) + 6 * s, ox + (h.x < p.x ? -9 : 9) * s, oy - 30 * s);
        ctx.stroke();
      } });
      const kz = p.katze;
      if (kz) dinge.push({ y: kz.y, zeichne: () => {
        const [px, py] = welt2bild(kz.x, kz.y);
        zeichneKatze(ctx, px, py, FIGUR * 0.92 * z, { rechts: kz.rechts, lauf: kz.lauf, laeuft: true, t });
      } });
    }
    if (auftrag) {
      const a = auftrag;
      if (!a.gefunden) dinge.push({ y: a.y, zeichne: () => {
        const [px, py] = welt2bild(a.x, a.y);
        const s = FIGUR * 0.92 * z;
        // leuchtender Ring am Boden
        const puls = (t * 0.9) % 1;
        ctx.strokeStyle = `rgba(255,197,61,${0.8 * (1 - puls)})`;
        ctx.lineWidth = Math.max(1.5 * dpr, 0.3 * z);
        ctx.beginPath();
        ctx.ellipse(px, py, (1 + puls * 3) * z, (1 + puls * 3) * z * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (a.ding.katze) zeichneKatze(ctx, px, py, s, { rechts: Math.sin(t * 0.4) > 0, t });
        else {
          ctx.font = `${Math.round(Math.max(18 * dpr, 2.6 * z))}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(a.ding.emoji, px, py - Math.abs(Math.sin(t * 3)) * 0.8 * z);
        }
      } });
      else if (a.katze) {
        const k = a.katze;
        dinge.push({ y: k.y, zeichne: () => {
          const [px, py] = welt2bild(k.x, k.y);
          zeichneKatze(ctx, px, py, FIGUR * 0.92 * z, { rechts: k.rechts, lauf: k.lauf, laeuft: k.laeuft, t });
        } });
      }
    }
    const schiebe = (d) => dinge.push({ y: d.y, zeichne: () => d.zeichne(ctx) });
    leben.dinge(ansicht, t, schiebe);
    licht.dinge(ansicht, t, schiebe, zeit.dunkel);
    schiffe.dinge(ansicht, t, schiebe);
    // Haltestellen der Stadtbahn
    for (const h of halte) {
      if (h.sx < x0 - 10 || h.sx > x1 + 10 || h.sy < y0 - 5 || h.sy > y1 + 15) continue;
      const kommt = bahnen.some((b) => b.halt <= 0 && Math.hypot(b.x - h.x, b.y - h.y) < 120);
      dinge.push({ y: h.sy, zeichne: () => {
        const [px, py] = welt2bild(h.sx, h.sy);
        if (h.nahStation === undefined) h.nahStation = stationen.some((s) => Math.hypot(s.wx - h.sx, s.wy - h.sy) < 45);
        // Steht direkt dahinter ein Wahrzeichen, zeigt das Haltestellenschild seinen Namen nur, wenn du daneben stehst oder mitfährst
        const nahDran = Math.hypot(h.sx - spieler.x, h.sy - spieler.y) < 14 || !!bahnFahrt;
        zeichneHaltestelle(ctx, px, py, z, h.name, { mitName: kamera.zoom >= 2.4 && (!h.nahStation || nahDran), dpr, wartet: kommt });
      } });
      const [ax, ay] = automatPos(h);
      dinge.push({ y: ay, zeichne: () => {
        const [px, py] = welt2bild(ax, ay);
        zeichneAutomat(ctx, px, py, z, { t, nah: Math.hypot(ax - spieler.x, ay - spieler.y) < 4, nacht: zeit.dunkel });
      } });
    }
    for (const p of pakete) {
      if (p.x < x0 - 5 || p.x > x1 + 5 || p.y < y0 - 5 || p.y > y1 + 10 || paketDa(p)) continue;
      dinge.push({ y: p.y, zeichne: () => zeichnePaket(p, z) });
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
    if (!bahnFahrt) dinge.push({ y: spieler.y, zeichne: () => {
      const [px, py] = welt2bild(spieler.x, spieler.y);
      const sf = FIGUR * 1.05 * z;
      if (rauswurf && t - rauswurf.ab < 0.8) {
        // aus der Bahn geworfen: im hohen Bogen mit Salto auf den Bahnsteig
        const k = (t - rauswurf.ab) / 0.8;
        const [ax, ay] = welt2bild(rauswurf.x0, rauswurf.y0);
        const fx = ax + (px - ax) * k, fy = ay + (py - ay) * k - Math.sin(k * Math.PI) * 9 * z;
        ctx.save();
        ctx.translate(fx, fy - 36 * sf);
        ctx.rotate(k * Math.PI * 2.5);
        drawAvatar(ctx, getAvatar(), { x: 0, y: 36 * sf, s: sf, dir: 'vorne', frame: 1 });
        ctx.restore();
        return;
      }
      if (unter) {
        // langsam versinken: Figur rutscht unter die Wasserlinie, Luftblasen steigen auf
        const k = Math.min(1, (t - unter.ab) / 1.1);
        ctx.save();
        ctx.beginPath();
        ctx.rect(px - 60 * sf, py - 140 * sf, 120 * sf, 140 * sf);
        ctx.clip();
        drawAvatar(ctx, getAvatar(), { x: px + Math.sin(t * 25) * 2 * sf * (1 - k), y: py + k * 78 * sf, s: sf, dir: 'vorne', frame: Math.floor(t * 12) % 4 });
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = Math.max(1, 0.25 * z);
        for (let i = 0; i < 6; i++) {
          const a = ((t - unter.ab) * 1.2 + i / 6) % 1;
          ctx.globalAlpha = 1 - a;
          ctx.beginPath();
          ctx.arc(px + Math.sin(i * 2.3 + t * 3) * 2 * z, py - a * 5 * z, (0.3 + (i % 3) * 0.15) * z, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        return;
      }
      if (boot) {
        zeichneBoot(ctx, px, py, bootW, z, t, spieler.laeuft);
        // sitzend: nur der Oberkörper schaut aus dem Boot
        ctx.save();
        ctx.beginPath();
        ctx.rect(px - 60 * sf, py - 140 * sf, 120 * sf, 140 * sf - 2.2 * z);
        ctx.clip();
        drawAvatar(ctx, getAvatar(), { x: px, y: py + 18 * sf, s: sf, dir: spieler.dir, frame: -1 });
        ctx.restore();
        return;
      }
      // Nach dem Auftauchen: kräftig schütteln wie ein nasser Hund
      const schuettel = t - auftauchen < 1 ? Math.sin((t - auftauchen) * 45) * (1 - (t - auftauchen)) * 3 * sf : 0;
      const hops = t - auftauchen < 0.4 ? Math.sin(((t - auftauchen) / 0.4) * Math.PI) * 4 * z : 0;
      if (roller) zeichneRoller(px, py, sf, spieler.dir);
      drawAvatar(ctx, getAvatar(), { x: px + schuettel, y: py - hops - (roller ? 7 * sf : 0), s: sf, dir: spieler.dir, frame: roller ? -1 : spieler.frame });
      if (rauswurf && t - rauswurf.ab < 4) {
        // benommen: Sterne kreisen um den Kopf
        ctx.font = `${Math.round(16 * sf)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < 3; i++) {
          const w = t * 5 + i * 2.1;
          ctx.fillText(i % 2 ? '💫' : '⭐', px + Math.cos(w) * 16 * sf, py - 80 * sf + Math.sin(w) * 5 * sf);
        }
      }
      if (auftrag?.gefunden && !auftrag.ding.katze) {
        ctx.font = `${Math.round(22 * sf)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(auftrag.ding.emoji, px, py - hops - 78 * sf - Math.abs(Math.sin(t * 4)) * 3 * sf);
      }
      if (wetter.lage.art === 'schnee' && wetter.lage.staerke > 0.3 && (t * 0.45) % 1 < 0.25) {
        const a = ((t * 0.45) % 1) / 0.25;
        ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - a)})`;
        ctx.beginPath();
        ctx.arc(px + (spieler.dir === 'links' ? -1 : 1) * (9 + a * 8) * sf, py - hops - 52 * sf - a * 4 * sf, (3 + a * 4) * sf, 0, Math.PI * 2);
        ctx.fill();
      }
      // Fahrtwind-Striche bei hohem Tempo
      if (spieler.laeuft && (spieler.tempo || 0) > TEMPO + 3) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = Math.max(1, 0.25 * z);
        ctx.lineCap = 'round';
        const rx = spieler.dir === 'links' ? 1 : spieler.dir === 'rechts' ? -1 : 0, ry = spieler.dir === 'hinten' ? 1 : spieler.dir === 'vorne' ? -1 : 0;
        for (let i = 0; i < 3; i++) {
          const ox = (i - 1) * 2.2 * z * (ry ? 1 : 0), oy = (i - 1) * 2.2 * z * (rx ? 1 : 0) - 5 * z;
          const l = (2 + ((t * 9 + i * 0.37) % 1) * 3) * z;
          ctx.beginPath();
          ctx.moveTo(px + ox + rx * 3 * z, py + oy + ry * 3 * z);
          ctx.lineTo(px + ox + rx * (3 * z + l), py + oy + ry * (3 * z + l));
          ctx.stroke();
        }
        ctx.restore();
      }
    } });
    dinge.push({ y: robby.y, zeichne: () => {
      if (!robby.bild.complete || !robby.bild.naturalWidth) return;
      const [px, py] = welt2bild(robby.x, robby.y);
      const h = 3.6 * z;
      const w = (h * robby.bild.naturalWidth) / robby.bild.naturalHeight;
      const schweben = Math.sin(t * 3) * 0.4 * z;
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(px, py, w * 0.35, w * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.drawImage(robby.bild, px - w / 2, py - h - 3.5 * z + schweben, w, h);
      if (robby.sagtBis > t && robby.sagt) blasen.push([px, py - h - 3.5 * z + schweben, robby.sagt, Math.min(1, (robby.sagtBis - t) * 2)]);
    } });
    const blasen = [];
    dinge.sort((p, q) => p.y - q.y);
    for (const d of dinge) d.zeichne();
    for (const b of baelle) {
      const k = (t - b.ab) / b.dauer;
      if (k < 0) continue;
      const x = b.x0 + (b.x1 - b.x0) * k, y = b.y0 + (b.y1 - b.y0) * k;
      const [px, py] = welt2bild(x, y);
      const hoch = (3.2 + Math.sin(k * Math.PI) * 3.5) * z;
      const r = Math.max(4.5 * dpr, 0.8 * z);
      ctx.fillStyle = 'rgba(40,50,70,0.2)';
      ctx.beginPath();
      ctx.ellipse(px, py, r, r * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(120,150,190,0.8)';
      ctx.lineWidth = Math.max(1, 0.12 * z);
      ctx.beginPath();
      ctx.arc(px, py - hoch, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    leben.zeichneWolken(ctx, ansicht, t);
    // Abend und Nacht: Lichtquellen schneiden Licht in die Dunkelheit
    if (zeit.dunkel > 0.02 || zeit.gold > 0.01) {
      const quellen = [{ x: spieler.x, y: spieler.y, r: 22, stark: 0.95, farbe: '255,230,190' }];
      for (const st of stationen) {
        const stat = status(st);
        const flacker = stat === 'befreit' ? 1 : 0.75 + 0.25 * Math.sin(t * 13 + st.i) * Math.sin(t * 3.1 + st.i);
        quellen.push({ x: st.wx, y: st.wy - 6, r: 34, stark: 0.9 * flacker, farbe: stat === 'befreit' ? '255,197,61' : stat === 'aktuell' ? '255,120,60' : '226,60,255' });
      }
      for (const p of pakete) if (!paketDa(p) && p.x > x0 - 10 && p.x < x1 + 10 && p.y > y0 - 10 && p.y < y1 + 10) quellen.push({ x: p.x, y: p.y, r: 8, stark: 0.8, farbe: '47,230,255' });
      for (const sc of schiffe.schiffe) quellen.push({ x: sc.x, y: sc.y, r: 26, stark: 0.8, farbe: '255,214,150' });
      for (const a of leben.autos) {
        if (a.x < x0 - 20 || a.x > x1 + 20 || a.y < y0 - 20 || a.y > y1 + 20) continue;
        const ox = -Math.sin(a.w) * 1.7 + Math.cos(a.w) * 8, oy = Math.cos(a.w) * 1.7 + Math.sin(a.w) * 8;
        quellen.push({ x: a.x + ox, y: a.y + oy, r: 9, stark: 0.75, farbe: '255,240,200' });
      }
      // Stadtbahnen: warm leuchtende Fenster und Scheinwerfer
      for (const b of bahnen) {
        if (b.x < x0 - 40 || b.x > x1 + 40 || b.y < y0 - 40 || b.y > y1 + 40 || b.spur.length < 3) continue;
        for (let i = 1; i < b.spur.length; i += 5) quellen.push({ x: b.spur[i][0], y: b.spur[i][1], r: 9, stark: 0.7, farbe: '255,226,150' });
        const [vx, vy] = b.spur[b.spur.length - 1];
        const d = Math.hypot(b.x - vx, b.y - vy) || 1;
        quellen.push({ x: b.x + ((b.x - vx) / d) * 7, y: b.y + ((b.y - vy) / d) * 7, r: 12, stark: 0.8, farbe: '255,244,210' });
      }
      for (const h of halte) if (h.sx > x0 - 20 && h.sx < x1 + 20 && h.sy > y0 - 20 && h.sy < y1 + 20) quellen.push({ x: h.sx, y: h.sy, r: 8, stark: 0.6, farbe: '120,255,170' });
      if (markt) {
        quellen.push({ x: markt.baum.x, y: markt.baum.y - 8, r: 22, stark: 0.9, farbe: '255,220,140' });
        for (const b of markt.buden) quellen.push({ x: b.x, y: b.y - 3, r: 12, stark: 0.7, farbe: '255,214,120' });
      }
      licht.zeichneNacht(ctx, ansicht, t, zeit, quellen);
    }
    wetter.zeichneHimmel(ctx, ansicht, t, welt2bild(0, 0));
    wetter.zeichneJahreszeit(ctx, ansicht, t, welt2bild(0, 0), zeit.dunkel);
    for (const f of funken) {
      const [px, py] = welt2bild(f.x, f.y);
      ctx.globalAlpha = Math.max(0, Math.min(1, (f.bis - t) * 2));
      ctx.fillStyle = f.farbe;
      const s = Math.max(2 * dpr, 0.6 * z);
      ctx.fillRect(px - s / 2, py - f.h * z * 0.6 - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const p of popups) {
      const a = (t - p.ab) / 1.6;
      const [px, py] = welt2bild(p.x, p.y);
      const y = py - (9 + a * 7 + p.stapel * 4) * z * 0.6 - 30 * dpr;
      ctx.globalAlpha = a < 0.15 ? a / 0.15 : a > 0.7 ? (1 - a) / 0.3 : 1;
      ctx.font = `800 ${13 * dpr}px 'Atkinson Hyperlegible', sans-serif`;
      ctx.strokeStyle = 'rgba(15,12,31,0.85)';
      ctx.lineWidth = 4 * dpr;
      ctx.strokeText(p.text, px, y);
      ctx.fillStyle = p.farbe;
      ctx.fillText(p.text, px, y);
    }
    ctx.restore();
    for (const [bx, by, text, alpha, kopf] of blasen) sprechblase(bx, by, text, alpha, kopf);

    // Abendlicht-Vignette
    const g = ctx.createRadialGradient(breite / 2, hoehe / 2, Math.min(breite, hoehe) * 0.35, breite / 2, hoehe / 2, Math.max(breite, hoehe) * 0.75);
    g.addColorStop(0, 'rgba(40,20,80,0)');
    g.addColorStop(1, 'rgba(40,20,80,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, breite, hoehe);

    // Pfeil zum Ziel, wenn es nicht im Bild ist (orange = Station, gold = Auftrag)
    const pfeile = [];
    if (a) pfeile.push([a.px, a.py, '#ff6b35', null]);
    if (auftrag) pfeile.push(auftrag.gefunden ? [auftrag.geber.x, auftrag.geber.y, '#ffc53d', auftrag.geber.char?.emoji || '🙂'] : [auftrag.x, auftrag.y, '#ffc53d', auftrag.ding.emoji]);
    for (const [zx, zy, farbe, icon] of pfeile) {
      const [px, py] = welt2bild(zx, zy);
      const rand = 40 * dpr;
      if (px < rand || py < rand || px > breite - rand || py > hoehe - rand) {
        const w = Math.atan2(py - hoehe / 2, px - breite / 2);
        const r = Math.min(breite, hoehe) / 2 - 50 * dpr;
        const ax = breite / 2 + Math.cos(w) * r, ay = hoehe / 2 + Math.sin(w) * r;
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(w);
        ctx.fillStyle = farbe;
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
        if (icon) {
          ctx.font = `${16 * dpr}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(icon, ax - Math.cos(w) * 26 * dpr, ay - Math.sin(w) * 26 * dpr);
        }
      }
    }
    zeichneMini();
  }

  // E-Roller unter der Figur (s = Figurenmaßstab wie bei drawAvatar)
  function zeichneRoller(px, py, s, dir) {
    ctx.save();
    ctx.lineCap = 'round';
    const seit = dir === 'links' || dir === 'rechts';
    const vor = dir === 'links' ? -1 : 1;
    ctx.fillStyle = 'rgba(20,15,40,0.28)';
    ctx.beginPath();
    ctx.ellipse(px, py + 1 * s, (seit ? 22 : 9) * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    if (seit) {
      // Trittbrett, Räder, Lenkstange
      ctx.strokeStyle = '#1d1b2e';
      ctx.lineWidth = 3.4 * s;
      ctx.beginPath();
      ctx.moveTo(px - 15 * s * vor, py - 3 * s);
      ctx.lineTo(px + 13 * s * vor, py - 3 * s);
      ctx.stroke();
      ctx.strokeStyle = '#2ee59d';
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(px + 13 * s * vor, py - 3 * s);
      ctx.lineTo(px + 17 * s * vor, py - 46 * s);
      ctx.lineTo(px + 11 * s * vor, py - 47 * s);
      ctx.stroke();
      ctx.fillStyle = '#1d1b2e';
      for (const wx of [-15, 15]) {
        ctx.beginPath();
        ctx.arc(px + wx * s * vor, py - 1 * s, 3.6 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = '#2ee59d';
      ctx.lineWidth = 2.4 * s;
      const hy = dir === 'hinten' ? -40 : -44;
      ctx.beginPath();
      ctx.moveTo(px, py - 2 * s);
      ctx.lineTo(px, py + hy * s);
      ctx.moveTo(px - 9 * s, py + hy * s);
      ctx.lineTo(px + 9 * s, py + hy * s);
      ctx.stroke();
      ctx.fillStyle = '#1d1b2e';
      ctx.fillRect(px - 4 * s, py - 6 * s, 8 * s, 8 * s);
    }
    ctx.restore();
  }

  // Sprechblase über einer Figur (Bildkoordinaten, Spitze zeigt nach unten auf by)
  // Datenpaket: schwebender, leuchtender Würfel
  function zeichnePaket(p, z) {
    const [px, py] = welt2bild(p.x, p.y);
    const s = Math.max(9 * dpr, 2.3 * z);
    const hub = (3.2 + Math.sin(t * 2.6 + p.phase) * 0.6) * z;
    ctx.save();
    // Lichtfleck am Boden
    const g = ctx.createRadialGradient(px, py, 0, px, py, s * 2.2);
    g.addColorStop(0, 'rgba(47,230,255,0.45)');
    g.addColorStop(1, 'rgba(47,230,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(px, py, s * 2.2, s * 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    // Würfel: drei Flächen, langsam drehend (Breite der Seiten wechselt)
    const cy = py - hub;
    const d = Math.sin(t * 1.8 + p.phase) * 0.35;
    const lx = s * (1 + d), rx = s * (1 - d);
    ctx.shadowColor = 'rgba(47,230,255,0.9)';
    ctx.shadowBlur = 10 * dpr;
    ctx.fillStyle = '#9ff4ff'; // oben
    ctx.beginPath();
    ctx.moveTo(px, cy - s * 0.55);
    ctx.lineTo(px + rx, cy - s * 0.05);
    ctx.lineTo(px, cy + s * 0.45);
    ctx.lineTo(px - lx, cy - s * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#2fe6ff'; // links
    ctx.beginPath();
    ctx.moveTo(px - lx, cy - s * 0.05);
    ctx.lineTo(px, cy + s * 0.45);
    ctx.lineTo(px, cy + s * 1.45);
    ctx.lineTo(px - lx, cy + s * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#16a3c4'; // rechts
    ctx.beginPath();
    ctx.moveTo(px + rx, cy - s * 0.05);
    ctx.lineTo(px, cy + s * 0.45);
    ctx.lineTo(px, cy + s * 1.45);
    ctx.lineTo(px + rx, cy + s * 0.95);
    ctx.closePath();
    ctx.fill();
    // Pixel-Muster auf der linken Seite
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    const q = s * 0.2;
    if (Math.sin(t * 5 + p.phase) > 0) ctx.fillRect(px - lx * 0.6, cy + s * 0.45, q, q);
    ctx.fillRect(px - lx * 0.35, cy + s * 0.75, q, q);
    ctx.restore();
  }

  function sprechblase(bx, by, text, alpha = 1, kopf = null) {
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
    let kb = 0;
    if (kopf) {
      ctx.font = `800 ${fs * 0.85}px 'Atkinson Hyperlegible', sans-serif`;
      kb = ctx.measureText(kopf).width;
      ctx.font = `600 ${fs}px 'Atkinson Hyperlegible', sans-serif`;
    }
    const kh = kopf ? fs * 1.15 : 0;
    const b = Math.max(kb, ...zeilen.map((z2) => ctx.measureText(z2).width)) + 20 * dpr;
    const h = zeilen.length * fs * 1.3 + 14 * dpr + kh;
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
    if (kopf) {
      ctx.font = `800 ${fs * 0.85}px 'Atkinson Hyperlegible', sans-serif`;
      ctx.fillStyle = '#7c5cf0';
      ctx.fillText(kopf, x + 10 * dpr, y + 7 * dpr);
      ctx.font = `600 ${fs}px 'Atkinson Hyperlegible', sans-serif`;
      ctx.fillStyle = '#1a1630';
    }
    zeilen.forEach((z2, i) => ctx.fillText(z2, x + 10 * dpr, y + 7 * dpr + kh + i * fs * 1.3));
    ctx.restore();
  }

  // Zufällige Pixelblöcke in Glitch-Farben, die im Takt springen (Bildkoordinaten)
  function stoerPixel(x0, y0, b, h, saat, anzahl, alpha = 1) {
    const takt = Math.floor(t * 10);
    const farben = ['#ff3cb0', '#2fe6ff', '#c13cff', '#ffffff'];
    for (let i = 0; i < anzahl; i++) {
      const r1 = zufall(saat + i * 1.37 + takt * 0.91), r2 = zufall(saat * 0.7 + i * 2.11 + takt * 1.3), r3 = zufall(saat + i * 3.3 + takt);
      if (r3 < 0.25) continue;
      const g = Math.max(2 * dpr, (0.06 + r3 * 0.09) * Math.min(b, h * 2));
      ctx.globalAlpha = alpha * (0.5 + r3 * 0.5);
      ctx.fillStyle = farben[i % farben.length];
      ctx.fillRect(x0 + r1 * (b - g), y0 + r2 * (h - g), g, g * (r3 > 0.7 ? 0.4 : 1));
    }
    ctx.globalAlpha = 1;
  }

  // Brunnen: kleines Becken, Wasserbögen und Tropfen
  function zeichneFontaene(px, py, z, saat) {
    const r = 3.2 * z;
    ctx.fillStyle = 'rgba(120,140,160,0.9)';
    ctx.beginPath();
    ctx.ellipse(px, py + 0.6 * z, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(70,150,220,0.85)';
    ctx.beginPath();
    ctx.ellipse(px, py + 0.5 * z, r * 0.82, r * 0.33, 0, 0, Math.PI * 2);
    ctx.fill();
    // Ringe auf dem Wasser
    const ring = (t * 0.8 + saat) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - ring)})`;
    ctx.lineWidth = Math.max(1, 0.15 * z);
    ctx.beginPath();
    ctx.ellipse(px, py + 0.5 * z, r * 0.8 * ring, r * 0.3 * ring, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Mittlere Fontäne
    const sp = 6 * z * (0.9 + 0.1 * Math.sin(t * 9 + saat));
    const gr = ctx.createLinearGradient(0, py - sp, 0, py);
    gr.addColorStop(0, "rgba(150,210,255,0.2)");
    gr.addColorStop(1, "rgba(63,160,240,0.85)");
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(px - 0.35 * z, py);
    ctx.quadraticCurveTo(px, py - sp * 1.15, px + 0.35 * z, py);
    ctx.fill();
    // Tropfen auf Parabeln
    for (let i = 0; i < 14; i++) {
      const a = (t * 1.1 + i / 14) % 1;
      const w = (i / 14) * Math.PI * 2 + saat;
      const dx = Math.cos(w) * r * 0.7 * a;
      const dy = Math.sin(w) * r * 0.25 * a;
      const h = (4 * a * (1 - a)) * 6 * z;
      ctx.fillStyle = `rgba(${i % 2 ? "63,160,240" : "150,210,255"},${0.95 - a * 0.45})`;
      ctx.beginPath();
      ctx.arc(px + dx, py + dy - h - 0.4 * z, Math.max(1, 0.22 * z), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Straßenmusik: schwebende Noten und ein offener Hut für Kleingeld
  function zeichneMusik(p, px, py, s) {
    ctx.fillStyle = '#3a2a20';
    ctx.beginPath();
    ctx.ellipse(px + 16 * s, py + 2 * s, 7 * s, 2.8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc53d';
    ctx.beginPath();
    ctx.arc(px + 15 * s, py + 1.4 * s, 1.4 * s, 0, Math.PI * 2);
    ctx.arc(px + 18 * s, py + 2.2 * s, 1.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 4; i++) {
      const a = (t * 0.5 + i / 4) % 1;
      const nx = px + 8 * s + a * 26 * s + Math.sin(t * 3 + i * 2) * 4 * s;
      const ny = py - 60 * s - a * 40 * s;
      ctx.globalAlpha = Math.sin(a * Math.PI);
      ctx.font = `700 ${Math.round((22 + i * 3) * s)}px sans-serif`;
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 3 * s;
      ctx.strokeText(i % 2 ? "♫" : "♪", nx, ny);
      ctx.fillStyle = ['#ff6b35', '#9b8cff', '#3fb0ff', '#ffc53d'][(i + p.id) % 4];
      ctx.fillText(i % 2 ? '♫' : '♪', nx, ny);
    }
    ctx.globalAlpha = 1;
  }

  function zeichneStation(st, z) {
    const stat = status(st);
    const [px, py] = welt2bild(st.wx, st.wy);
    const mz = z * 0.8;
    zeichneWahrzeichen(ctx, st.id, px, py, mz, { t, grau: stat === 'gesperrt' });
    const hoch = (HOEHE[st.id] || 25) * mz;
    // Glitchs Störung über Orten, die noch offline sind. Damit sie als Absicht lesbar ist und nicht wie ein
    // Grafikfehler aussieht: Warnschild „OFFLINE“ über dem Dach, Stromblitze am Gebäude, violetter Schein am
    // Boden – und nur in kurzen Stößen (alle paar Sekunden) verrutschte Farbstreifen.
    if (stat !== 'befreit') {
      const aktuellSt = stat === 'aktuell';
      const breiteW = 58 * mz, x0w = px - breiteW / 2, y0w = py - hoch * 1.02;
      ctx.save();
      ctx.globalAlpha = aktuellSt ? 1 : 0.65;
      // violetter Schein am Boden
      const puls = 0.5 + 0.5 * Math.sin(t * 2.4 + st.i);
      const g = ctx.createRadialGradient(px, py, 0, px, py, breiteW * 0.75);
      g.addColorStop(0, `rgba(193,60,255,${0.16 + puls * 0.12})`);
      g.addColorStop(1, 'rgba(193,60,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(px, py, breiteW * 0.75, breiteW * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      // kurzer Glitch-Stoß: alle ~2,6 s für 0,3 s
      const zyklus = (t + st.i * 0.37) % (aktuellSt ? 2.6 : 4.2);
      if (zyklus < 0.3) {
        const takt = Math.floor(t * 20);
        for (let k = 0; k < 3; k++) {
          const r1 = zufall(takt * 3.1 + k * 7 + st.i), r2 = zufall(takt * 5.7 + k * 3 + st.i);
          const sy = y0w + r2 * hoch * 0.9, sh = (0.6 + r1 * 1.4) * z, versatz = (r1 - 0.5) * 6 * z;
          ctx.fillStyle = k % 2 ? 'rgba(47,230,255,0.6)' : 'rgba(255,60,176,0.6)';
          ctx.fillRect(x0w + versatz, sy, breiteW, sh);
        }
        stoerPixel(x0w, y0w, breiteW, hoch, st.i * 13 + takt, 6, 0.9);
        ctx.globalAlpha = aktuellSt ? 1 : 0.65;
      }
      // Stromblitze am Dach: kurze Zickzacklinien
      const blitzTakt = Math.floor(t * 2.2 + st.i);
      if ((t * 2.2 + st.i) % 1 < 0.18 && aktuellSt) {
        ctx.save();
        ctx.strokeStyle = '#bff6ff';
        ctx.shadowColor = '#2fe6ff';
        ctx.shadowBlur = 10 * dpr;
        ctx.lineWidth = Math.max(1.2, 0.35 * z);
        const bx = x0w + zufall(blitzTakt * 1.7 + st.i) * breiteW, by = y0w + zufall(blitzTakt * 2.3) * hoch * 0.4;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        for (let k = 1; k <= 4; k++) ctx.lineTo(bx + (zufall(blitzTakt + k * 9) - 0.5) * 3 * z, by - k * 1.4 * z);
        ctx.stroke();
        ctx.restore();
      }
      // Warnschild „OFFLINE“ über dem Dach, mit Bildrauschen und leichtem Flackern
      const fs = Math.max(11 * dpr, 2.1 * z) * (aktuellSt ? 1 : 0.8);
      ctx.font = `800 ${fs}px 'Unbounded Variable', sans-serif`;
      const text = '⚠ OFFLINE';
      const sw = ctx.measureText(text).width + fs * 1.4, sh = fs * 1.9;
      const sx = px - sw / 2, sy = py - hoch - sh - 1.5 * z;
      const flacker = zufall(Math.floor(t * 12) + st.i) < 0.07 ? 0.45 : 1;
      ctx.globalAlpha *= flacker;
      ctx.fillStyle = 'rgba(22,10,40,0.92)';
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, fs * 0.45);
      ctx.fill();
      ctx.save();
      ctx.clip();
      const rausch = Math.floor(t * 14);
      for (let k = 0; k < 18; k++) {
        ctx.fillStyle = k % 3 ? 'rgba(255,60,176,0.22)' : 'rgba(47,230,255,0.22)';
        ctx.fillRect(sx + zufall(rausch + k * 3.3) * sw, sy + zufall(rausch * 1.7 + k) * sh, fs * 0.35, fs * 0.12);
      }
      ctx.restore();
      ctx.strokeStyle = '#ff3cb0';
      ctx.lineWidth = Math.max(1.5, 0.2 * z);
      ctx.stroke();
      ctx.fillStyle = '#ffd1ec';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, px, sy + sh / 2 + fs * 0.05);
      ctx.restore();
      // Der Bug schwebt über dem Schild
      const img = sigille[st.gespinst];
      if (img?.complete && aktuellSt) {
        const gr = Math.max(26 * dpr, 6 * z);
        const schw = Math.sin(t * 2.2 + st.i) * 0.8 * z;
        ctx.save();
        ctx.shadowColor = '#c13cff';
        ctx.shadowBlur = 18 * dpr;
        ctx.drawImage(img, px - gr / 2, sy - gr - 0.6 * z + schw, gr, gr);
        ctx.restore();
      }
    } else {
      // Goldfunken steigen auf
      for (let i = 0; i < 9; i++) {
        const a = (t * 0.45 + i / 9 + zufall(st.i * 9 + i) * 0.3) % 1;
        const fx = px + (zufall(st.i * 31 + i) - 0.5) * 44 * mz + Math.sin(t * 2 + i * 1.7) * 2 * mz;
        const fy = py - a * (hoch + 12 * mz);
        const fr = Math.max(2.5 * dpr, (1 + zufall(i * 7 + st.i) * 0.9) * mz) * (1 - a * 0.5);
        ctx.globalAlpha = Math.sin(a * Math.PI) * 0.9;
        ctx.fillStyle = 'rgba(255,214,90,0.35)';
        ctx.beginPath();
        ctx.arc(fx, fy, fr * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = i % 3 ? '#ffd23f' : '#fffbe6';
        ctx.beginPath();
        ctx.moveTo(fx, fy - fr * 1.8);
        ctx.lineTo(fx + fr * 0.6, fy);
        ctx.lineTo(fx, fy + fr * 1.8);
        ctx.lineTo(fx - fr * 0.6, fy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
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
    mctx.fillStyle = '#2fe6ff';
    for (const p of pakete) {
      if (Math.abs(p.x - spieler.x) > 450 || Math.abs(p.y - spieler.y) > 450 || paketDa(p)) continue;
      const [px, py] = m2(p.x, p.y);
      mctx.fillRect(px - 2, py - 2, 4, 4);
    }
    if (auftrag) {
      const [px, py] = auftrag.gefunden ? m2(auftrag.geber.x, auftrag.geber.y) : m2(auftrag.x, auftrag.y);
      mctx.fillStyle = '#ffc53d';
      mctx.strokeStyle = '#231c3a';
      mctx.lineWidth = 1.5;
      mctx.beginPath();
      mctx.arc(px, py, 4 + Math.abs(Math.sin(t * 4)) * 2, 0, Math.PI * 2);
      mctx.fill();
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
  let schleifeFehler = 0;
  function schleife(jetzt) {
    if (!laufend) return;
    // rAF-Zeitstempel können vor dem ersten performance.now() liegen: nie rückwärts laufen
    const dt = Math.max(0, Math.min(0.05, (jetzt - vorher) / 1000));
    vorher = Math.max(vorher, jetzt);
    // Ein Fehler in einem Bild darf die Stadt nicht einfrieren
    try {
      update(dt);
      zeichne();
    } catch (err) {
      if (!schleifeFehler++) console.error('Stadt:', err);
    }
    requestAnimationFrame(schleife);
  }
  requestAnimationFrame(schleife);
  cv.focus();
  setTimeout(() => app.querySelector('#hilfe')?.classList.add('weg'), 7000);

  /* ------------------------------------------------------------ Story beim Betreten */
  (async () => {
    const st = getStadt();
    if (!st.prolog) {
      if (ankunftModus) {
        untertitel(hn.ankunft.zeilen || []);
        await new Promise((r) => (vorplatzErreicht = r));
        await dialog(hn.prolog.slice(1));
      } else await dialog(hn.prolog);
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
