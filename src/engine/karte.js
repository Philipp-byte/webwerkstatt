// Die Karte von Hyperia: fünf Regionen, achtzehn Orte an der Lichtstraße, Glitchs Störung
// über allem, was noch nicht befreit ist. Reines SVG, keine Bilder nötig.

import { escapeHtml } from './markdown.js';
import { sigilSvg } from './sigil.js';

// Positionen der 18 Orte (viewBox 560 × 640), von der Quelle (unten links) zum Funkenfest (oben)
export const POSITIONEN = [
  [70, 580], [150, 552], [200, 500], [160, 430], [130, 360], [175, 285], [240, 282], [300, 330], [300, 400],
  [350, 470], [400, 440], [425, 380], [395, 320], [420, 260], [455, 210], [430, 150], [440, 90], [360, 24],
];

const REGION_FLAECHEN = {
  quelle: 'M30 560 Q 60 470 150 500 Q 230 520 250 600 Q 170 640 60 620 Z',
  runenmark: 'M60 180 Q 160 120 300 200 Q 360 250 330 360 Q 250 380 150 340 Q 70 300 60 180 Z',
  kaskadia: 'M150 380 Q 260 330 400 420 Q 470 470 420 560 Q 300 600 250 520 Q 200 470 150 380 Z',
  funkenland: 'M330 60 Q 450 40 520 140 Q 540 230 470 300 Q 400 320 340 260 Q 300 180 330 60 Z',
  festgelaende: 'M400 330 Q 500 300 540 380 Q 550 450 490 470 Q 430 460 400 400 Z',
};
const REGION_LABEL = { quelle: [120, 636], runenmark: [92, 170], kaskadia: [330, 600], funkenland: [540, 500], festgelaende: null };

function pfad(bis = POSITIONEN.length) {
  let d = `M ${POSITIONEN[0][0]} ${POSITIONEN[0][1]}`;
  for (let i = 1; i < bis; i++) {
    const [x0, y0] = POSITIONEN[i - 1];
    const [x1, y1] = POSITIONEN[i];
    const dx = (x1 - x0) * 0.5;
    d += ` C ${x0 + dx} ${y0 + (y1 - y0) * 0.2}, ${x1 - dx} ${y1 - (y1 - y0) * 0.2}, ${x1} ${y1}`;
  }
  return d;
}

/**
 * karteSvg(orte, regionen, staende, { klein })
 * - orte: welt.json orte (18), regionen: welt.json regionen
 * - staende: Map chapter → { befreit, jetzt, frei }
 */
export function karteSvg(orte, regionen, staende, { klein = false } = {}) {
  const jetztIdx = orte.findIndex((o) => staende.get(o.chapter)?.jetzt);
  const befreitBis = orte.filter((o) => staende.get(o.chapter)?.befreit).length;
  const goldBis = Math.max(1, jetztIdx >= 0 ? jetztIdx + 1 : befreitBis);
  const regionenSvg = regionen
    .map((r) => `<path d="${REGION_FLAECHEN[r.id] || ''}" fill="${r.farbe}" opacity="${klein ? 0.12 : 0.14}"/>`)
    .join('');
  const labels = klein
    ? ''
    : regionen
        .map((r) => {
          const p = REGION_LABEL[r.id];
          return p ? `<text x="${p[0]}" y="${p[1]}" fill="#8b84ad" font-size="10" letter-spacing="2" text-anchor="${r.id === 'funkenland' ? 'end' : 'start'}" font-family="Unbounded Variable, sans-serif" font-weight="700">${escapeHtml(r.name.toUpperCase())}</text>` : '';
        })
        .join('');
  // Glitchs Störung: verrutschte Pixelstreifen über der Karte, ausgehend von Glitchs Position (oben)
  const netz = `<g opacity="0.75">
      <path d="M360 20 l-18 0 0 6 -30 0 M300 120 h-60 v4 h-40 M430 160 h70 v-4 h30 M180 260 h90 v5 h40 M330 330 h-80 v4 h-50 M420 410 h90 M140 470 h70 v4 h60 M220 560 h-80" fill="none" stroke="#c13cff" stroke-width="3"/>
      <g fill="#2fe6ff"><rect x="252" y="96" width="9" height="9"/><rect x="496" y="250" width="7" height="7"/><rect x="118" y="318" width="8" height="8"/><rect x="470" y="356" width="6" height="6"/><rect x="210" y="430" width="9" height="9"/></g>
      <g fill="#ff3cb0"><rect x="320" y="60" width="7" height="7"/><rect x="380" y="226" width="9" height="9"/><rect x="90" y="250" width="6" height="6"/><rect x="360" y="508" width="8" height="8"/><rect x="520" y="430" width="7" height="7"/></g>
    </g>`;
  const knoten = orte
    .map((o, i) => {
      const [x, y] = POSITIONEN[i];
      const st = staende.get(o.chapter) || {};
      const klasse = st.befreit ? 'ort-frei' : st.jetzt ? 'ort-jetzt' : st.frei ? 'ort-offen' : 'ort-schatten';
      const istSeidra = i === orte.length - 1;
      const r = st.jetzt ? 17 : 13;
      const nameZeigen = !klein && (st.befreit || st.jetzt);
      const labelX = x + (x > 300 ? -22 : 22);
      const labelAnchor = x > 300 ? 'end' : 'start';
      let kern;
      if (istSeidra && !st.befreit) {
        kern = `<foreignObject x="${x - 24}" y="${y - 22}" width="48" height="48">${sigilSvg('seidra', { groesse: 48, titel: 'Glitch' })}</foreignObject>`;
      } else {
        kern = `<circle cx="${x}" cy="${y}" r="${r}" class="ort-kreis"/><text x="${x}" y="${y + (st.jetzt ? 4.5 : 3.6)}" text-anchor="middle" class="ort-nr" font-size="${st.jetzt ? 12 : 10}">${o.nr}</text>`;
      }
      return `<g class="ort ${klasse}" data-chapter="${o.chapter}" tabindex="${st.frei || st.befreit ? 0 : -1}" role="${st.frei || st.befreit ? 'link' : 'img'}" aria-label="Station ${o.nr}: ${escapeHtml(o.name)}${st.befreit ? ' (befreit)' : st.jetzt ? ' (jetzt)' : ' (offline)'}">
        ${st.jetzt ? `<circle cx="${x}" cy="${y}" r="26" class="ort-puls"/>` : ''}
        ${kern}
        ${nameZeigen ? `<text x="${labelX}" y="${y + 4}" text-anchor="${labelAnchor}" class="ort-name" font-size="${st.jetzt ? 11 : 10}">${escapeHtml(o.name)}</text>` : ''}
        <title>Ort ${o.nr} · ${escapeHtml(o.name)}</title>
      </g>`;
    })
    .join('');
  return `<svg class="hyperia-karte ${klein ? 'klein' : ''}" viewBox="0 0 560 640" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Karte von Hyperia: ${befreitBis} von ${orte.length} Orten befreit">
    ${regionenSvg}
    ${netz}
    <path d="${pfad()}" fill="none" stroke="#4a3a7a" stroke-width="4" stroke-dasharray="6 8" stroke-linecap="round"/>
    <path d="${pfad(goldBis)}" fill="none" stroke="#ffc53d" stroke-width="4" stroke-linecap="round" opacity="0.95"/>
    ${labels}
    ${knoten}
  </svg>`;
}

// Klick/Tastatur auf Orte verdrahten
export function karteAktivieren(wurzel, { frei, ziel = (ch) => `#/ort/${ch}` } = {}) {
  wurzel.querySelectorAll('.hyperia-karte .ort').forEach((el) => {
    const ch = el.dataset.chapter;
    const geh = () => {
      if (frei(ch)) location.hash = ziel(ch);
    };
    el.addEventListener('click', geh);
    el.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), geh()));
  });
}
