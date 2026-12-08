// Sigille und Figurenbilder. Jede Figur aus figuren.json hat ein flaches SVG-Sigil
// (Bugs und Glitch – intern gespinst/seidra) oder einen Buchstaben-Avatar (Verbündete). Liegt unter
// public/figuren/<id>/<pose>.webp ein gezeichnetes Bild (scripts/grafiken-erzeugen.mjs),
// wird es bevorzugt – das Manifest public/figuren/manifest.json sagt, welche es gibt.

import { escapeHtml } from './markdown.js';
import { avatarPortrait, NPC } from '../stadt/avatar.js';

// Verbündete ohne gezeichnetes Bild: ihre Figur aus der Stadt als Porträt (einmal je Größe gezeichnet)
const portraitCache = new Map();
export function npcPortrait(id, px) {
  const key = `${id}@${px}`;
  if (!portraitCache.has(key)) portraitCache.set(key, avatarPortrait(NPC[id], px));
  return portraitCache.get(key);
}

// Innenleben der Sigille (viewBox 0 0 100 100). currentColor = Figurenfarbe.
// Die Bugs sind Pixel-Wesen (11 × 8 Raster): X = Körper, o = Auge.
function pixel(zeilen) {
  const zelle = 8, ox = 6, oy = 18;
  let koerper = '', augen = '';
  zeilen.forEach((z, r) =>
    [...z].forEach((c, k) => {
      const q = `M${ox + k * zelle} ${oy + r * zelle}h${zelle}v${zelle}h-${zelle}z`;
      if (c === 'X') koerper += q;
      else if (c === 'o') augen += q;
    })
  );
  return `<path d="${koerper}" fill="currentColor"/><path d="${augen}" fill="#fff"/>`;
}

const SIGILLE = {
  knoten: pixel(['..X.....X..', '...X...X...', '..XXXXXXX..', '.XXoXXXoXX.', 'XXXXXXXXXXX', 'X.XXXXXXX.X', 'X.X.....X.X', '...XX.XX...']),
  krakel: pixel(['....XXX....', '..XXXXXXX..', '.XXXXXXXXX.', 'XXoXXXXXoXX', 'XXXXXXXXXXX', '..XX.X.XX..', '.XX.....XX.', 'XX.......XX']),
  luecke: pixel(['.X.......X.', '..X.....X..', '.XXXXXXXXX.', 'XXoX...XoXX', 'XXXX...XXXX', 'XXXXXXXXXXX', '.X.X...X.X.', 'X.........X']),
  zerr: pixel(['...X...X...', 'XXXXXXXXXXX', 'X.X.X.X.X.X', 'XXoXXXXXoXX', 'X.X.X.X.X.X', 'XXXXXXXXXXX', '.X.X...X.X.', 'X.X.....X.X']),
  schwindel: pixel(['...XXXXX...', '.XXXXXXXXX.', 'XXXXXXXXXXX', 'XooXXXXXooX', 'XXXXXXXXXXX', 'XX.XXXXX.XX', '.XX..X..XX.', '..X.....X..']),
  blass: pixel(['...XXXXX...', '.XXXXXXXXX.', 'XXXXXXXXXXX', 'XXoXXXXXoXX', 'XXXXXXXXXXX', 'XXXXXXXXXXX', 'XXXXXXXXXXX', 'X.XX.X.XX.X']),
  streu: pixel(['X...X...X..', '..XXXXXXX.X', '.XXXXXXXXX.', 'XXoXXXXXoXX', '.XXXXXXXXX.', 'X.XXXXXXX..', '..X..X..X.X', '.X...X...X.']),
  quetsch: pixel(['...........', '...........', 'X.........X', 'XXXXXXXXXXX', 'XXoXXXXXoXX', 'XXXXXXXXXXX', '.X.X.X.X.X.', 'X.X.X.X.X.X']),
  starr: pixel(['.....X.....', '.....X.....', '.XXXXXXXXX.', '.XooXXXooX.', '.XXXXXXXXX.', '.XX.XXX.XX.', '.XXXXXXXXX.', '.XX.....XX.']),
  // Glitch: ein alter Röhrenbildschirm mit Gesicht, Bild verrutscht in Cyan und Magenta
  seidra:
    '<path d="M38 20 L30 8 M62 20 L72 6" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="12" y="20" width="76" height="58" rx="10" fill="currentColor"/>' +
    '<rect x="20" y="27" width="60" height="43" rx="5" fill="#0b0820"/>' +
    '<g opacity="0.9"><rect x="29" y="37" width="11" height="11" fill="#2fe6ff"/><rect x="60" y="37" width="11" height="11" fill="#2fe6ff"/></g>' +
    '<g opacity="0.85"><rect x="32" y="39" width="11" height="11" fill="#ff3cb0"/><rect x="63" y="39" width="11" height="11" fill="#ff3cb0"/></g>' +
    '<rect x="34" y="41" width="4" height="4" fill="#fff"/><rect x="65" y="41" width="4" height="4" fill="#fff"/>' +
    '<path d="M32 61 h6 v-4 h6 v4 h6 v-4 h6 v4 h6 v-4 h6" fill="none" stroke="#ff3cb0" stroke-width="3.2" stroke-linejoin="miter"/>' +
    '<rect x="4" y="44" width="30" height="5" fill="currentColor"/><rect x="70" y="32" width="26" height="4" fill="#2fe6ff" opacity="0.8"/><rect x="62" y="66" width="30" height="4" fill="#ff3cb0" opacity="0.8"/>' +
    '<rect x="42" y="78" width="16" height="8" fill="currentColor"/><rect x="30" y="86" width="40" height="6" rx="3" fill="currentColor"/>',
  funke: '<path d="M50 8 l9 28 28 9 -28 9 -9 28 -9 -28 -28 -9 28 -9 z" fill="currentColor"/><circle cx="50" cy="54" r="8" fill="#1a1200"/>',
};

const FARBEN = { sam: '#ffc53d', ayla: '#3fb0ff', jonas: '#9b8cff', robby: '#2ee59d', knoten: '#e23cff', krakel: '#ff5fd0', luecke: '#c43cff', zerr: '#ff3cb0', schwindel: '#b04dff', blass: '#9a93b8', streu: '#d14bff', quetsch: '#ff4d8d', starr: '#5fc8ff', seidra: '#c13cff', funke: '#ffc53d' };
const KURZ = { sam: 'S', ayla: 'A', jonas: 'J', robby: 'R' };
const ROBBY_POSEN = ['erfolg-pokal', 'erklaeren', 'gut-gemacht', 'hallo-einstieg', 'hallo-winken', 'idee-tipp', 'jubel-geschafft', 'motivation-herz', 'nachdenken', 'programmieren', 'sicherheit'];

// Verfügbare gezeichnete Bilder: "<id>/<pose>" (aus public/figuren/manifest.json)
let bilder = new Set();
let geladen = false;

export async function ladeFigurenBilder() {
  if (geladen) return bilder;
  geladen = true;
  try {
    const res = await fetch(new URL('figuren/manifest.json', document.baseURI));
    if (res.ok) {
      const m = await res.json();
      bilder = new Set(m.bilder || []);
    }
  } catch {
    /* kein Manifest – Sigille */
  }
  return bilder;
}

export function farbeVon(id) {
  return FARBEN[id] || '#e23cff';
}

export function hatBild(id, pose = 'neutral') {
  if (id === 'robby') return ROBBY_POSEN.includes(pose) || bilder.has(`robby/${pose}`);
  return bilder.has(`${id}/${pose}`);
}

function bildUrl(id, pose) {
  if (id === 'robby' && ROBBY_POSEN.includes(pose) && !bilder.has(`robby/${pose}`)) return new URL(`figuren/robby/${pose}.png`, document.baseURI).href;
  return new URL(`figuren/${id}/${pose}.webp`, document.baseURI).href;
}

/**
 * sigilSvg(id, { groesse, klasse, titel }) – flaches Sigil im Kreis (Bugs, Glitch, Funke)
 */
export function sigilSvg(id, { groesse = 64, klasse = '', titel = '' } = {}) {
  const innen = SIGILLE[id] || SIGILLE.funke;
  const size = typeof groesse === 'number' ? `${groesse}px` : groesse;
  const art = id === 'funke' || KURZ[id] ? 'sigil-licht' : 'sigil-schatten';
  return `<span class="sigil ${art} ${klasse}" style="--f:${farbeVon(id)};width:${size};height:${size}" role="img" aria-label="${escapeHtml(titel || id)}"><svg viewBox="0 0 100 100" style="color:${farbeVon(id)}">${innen}</svg></span>`;
}

/**
 * figurBild(id, { pose, groesse, klasse, titel }) – gezeichnetes Bild, sonst Avatar/Sigil
 */
export function figurBild(id, { pose = 'neutral', groesse = 64, klasse = '', titel = '' } = {}) {
  const size = typeof groesse === 'number' ? `${groesse}px` : groesse;
  if (hatBild(id, pose) || (id === 'robby' && hatBild('robby', 'erklaeren'))) {
    const p = hatBild(id, pose) ? pose : 'erklaeren';
    return `<img class="figur-bild ${klasse}" src="${bildUrl(id, p)}" alt="${escapeHtml(titel || id)}" style="width:${size};height:${size}" loading="lazy">`;
  }
  if (KURZ[id] && NPC[id] && typeof groesse === 'number') {
    return `<span class="avatar avatar-npc ${klasse}" style="--f:${farbeVon(id)};width:${size};height:${size}" role="img" aria-label="${escapeHtml(titel || id)}"><img src="${npcPortrait(id, groesse)}" alt=""></span>`;
  }
  if (KURZ[id]) {
    return `<span class="avatar ${klasse}" style="--f:${farbeVon(id)};width:${size};height:${size}" role="img" aria-label="${escapeHtml(titel || id)}">${KURZ[id]}</span>`;
  }
  return sigilSvg(id, { groesse, klasse, titel });
}

export const SIGIL_IDS = Object.keys(SIGILLE);
