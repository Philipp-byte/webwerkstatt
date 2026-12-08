// Geld von der Stadt Heilbronn: Der (erfundene) Bürgermeister bezahlt jede erledigte Aufgabe.
// Fehlerfrei gibt es eine Prämie, Fehler und Tipps kosten etwas. Mit dem Geld kauft man
// Fahrkarten für die Stadtbahn (src/views/stadt-view.js).

import { verdiene, euro, heute, getState } from '../store.js';
import { sound } from './sound.js';
import { escapeHtml } from '../engine/markdown.js';

export const BUERGERMEISTER = { name: 'Bürgermeister Bruno Brückner', kurz: 'Herr Brückner' };

const BASIS = import.meta.env?.BASE_URL || '/';
export function bild(stimmung = 'freude') {
  return `${BASIS}figuren/stadt/buergermeister-${stimmung === 'sorge' ? 'sorge' : 'freude'}.webp`;
}
export const KONTROLLEUR_BILD = `${BASIS}figuren/stadt/kontrolleur.webp`;
export const AUTOMAT_BILD = `${BASIS}figuren/stadt/automat.webp`;

const waehle = (l) => l[Math.floor(Math.random() * l.length)];

const LOB = [
  'Hervorragend! Fehlerfrei – genau so brauchen wir das für Heilbronn.',
  'Saubere Arbeit! Das spart der Stadt jede Menge Nacharbeit.',
  'Bravo! Ohne einen einzigen Fehler. Dafür gibt’s die Prämie.',
  'Tipptopp! Wenn alle so arbeiten würden, wär Heilbronn längst wieder online.',
];
const KRITIK = [
  'Erledigt, danke! Aber {f} – das kostet die Stadt Nacharbeit, das muss ich abziehen.',
  'Ordentlich, aber {f}. Nächstes Mal genauer prüfen, dann gibt’s die Fehlerfrei-Prämie!',
  'Geschafft! Nur {f} – die ziehe ich dir leider ab. Fehlerfrei lohnt sich mehr.',
];

function fehlerText(fehler, tipps) {
  const teile = [];
  if (fehler) teile.push(`${fehler} Fehler`);
  if (tipps) teile.push(`${tipps} Tipp${tipps > 1 ? 's' : ''}`);
  return teile.join(' und ');
}

// Lohn für eine Lektion. erster = zum ersten Mal geschafft. key = Lektionsschlüssel.
export function lohnLektion({ key, erster, fehler = 0, tipps = 0, loesungGesehen = false, titel = '' }) {
  const fehlerfrei = !fehler && !tipps && !loesungGesehen;
  const posten = [];
  let stimmung = fehlerfrei ? 'freude' : 'sorge';
  let satz;
  if (erster) {
    posten.push(['Lohn für den Auftrag', 300]);
    if (loesungGesehen) {
      posten.push(['Musterlösung angesehen', -250]);
      satz = 'Du hast in die Musterlösung geschaut – das zahlt die Stadt nur zum kleinen Teil. Beim nächsten Mal selbst knobeln!';
    } else if (fehlerfrei) {
      posten.push(['⭐ Fehlerfrei-Prämie', 200]);
      satz = waehle(LOB);
    } else {
      if (fehler) posten.push([`Abzug: ${fehler} Fehler × 0,50 €`, -50 * fehler]);
      if (tipps) posten.push([`Abzug: ${tipps} Tipp${tipps > 1 ? 's' : ''} × 0,25 €`, -25 * tipps]);
      satz = waehle(KRITIK).replace('{f}', fehlerText(fehler, tipps));
    }
  } else if (fehlerfrei) {
    posten.push(['Wiederholung fehlerfrei', 100]);
    satz = 'Wiederholt und fehlerfrei – das ist mir einen Euro wert. Einmal am Tag je Lektion.';
  } else {
    satz = `Wiederholung mit ${fehlerText(fehler, tipps) || 'Hilfe'}: diesmal gibt’s kein Geld. Fehlerfrei zahle ich dir 1 €.`;
    stimmung = 'sorge';
  }
  let summe = posten.reduce((a, [, c]) => a + c, 0);
  if (posten.length && summe < 50) summe = 50;
  const k = erster ? `${key}#lohn` : `${key}#wdh:${heute()}`;
  const gezahlt = summe > 0 ? verdiene(summe, { key: k, grund: titel ? `Lektion „${titel}“` : 'Lektion' }) : 0;
  if (summe > 0 && !gezahlt && !erster) satz = 'Heute hast du für diese Lektion schon einen Euro bekommen. Morgen wieder!';
  return { posten: gezahlt ? posten : [], summe: gezahlt, stimmung, satz };
}

// Lohnzettel als HTML (mit Bürgermeister-Bild und Sprechblase)
export function lohnzettel({ posten = [], summe = 0, stimmung = 'freude', satz = '', titel = 'Auszahlung der Stadt Heilbronn' }) {
  return `<div class="lohnzettel ${stimmung}">
    <img class="lohn-bild" src="${bild(stimmung)}" alt="${escapeHtml(BUERGERMEISTER.name)}" width="120" height="120" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'lohn-bild lohn-ersatz',textContent:'🎩'}))">
    <div class="lohn-rechts">
      <div class="lohn-kopf"><span class="lohn-wappen">🏛️</span> ${escapeHtml(titel)}</div>
      <p class="lohn-satz">„${escapeHtml(satz)}“ <small>– ${escapeHtml(BUERGERMEISTER.name)}</small></p>
      ${posten.length ? `<ul class="lohn-posten">${posten.map(([t, c]) => `<li class="${c < 0 ? 'minus' : ''}"><span>${escapeHtml(t)}</span><span>${c < 0 ? '−' : '+'}${euro(Math.abs(c))}</span></li>`).join('')}</ul>` : ''}
      <div class="lohn-summe"><span>Auszahlung</span><b data-summe="${summe}">${summe ? `+${euro(summe)}` : '0,00 €'}</b></div>
      <div class="lohn-stand">Guthaben jetzt: <b>${euro(getState().geld.cent)}</b> · 🎫 Einzelfahrt ${euro(200)}</div>
    </div>
  </div>`;
}

// Münzen fliegen vom Element (oder Punkt) zur Geld-Pille oben rechts
export function muenzenFliegen(von, cent) {
  if (!cent) return;
  sound.kasse?.();
  const ziel = document.querySelector('.geld-pille');
  const ruhig = document.documentElement.dataset.motion === 'aus' || !ziel || !Element.prototype.animate;
  if (ruhig) return;
  const r = von instanceof Element ? von.getBoundingClientRect() : { left: von.x, top: von.y, width: 0, height: 0 };
  const zr = ziel.getBoundingClientRect();
  const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
  const x1 = zr.left + 14, y1 = zr.top + zr.height / 2;
  const n = Math.min(12, 3 + Math.round(cent / 60));
  for (let i = 0; i < n; i++) {
    const m = document.createElement('span');
    m.className = 'muenze-flug';
    m.textContent = i % 3 === 2 ? '💶' : '🪙';
    m.style.left = `${x0}px`;
    m.style.top = `${y0}px`;
    document.body.appendChild(m);
    const dx = (Math.random() - 0.5) * 160, dy = -60 - Math.random() * 90;
    const a = m.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0.4)', opacity: 0 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.2) rotate(${dx}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(calc(-50% + ${x1 - x0}px), calc(-50% + ${y1 - y0}px)) scale(0.5) rotate(${dx * 3}deg)`, opacity: 0.9 },
      ],
      { duration: 900 + i * 70, delay: i * 60, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' },
    );
    a.onfinish = () => {
      m.remove();
      if (i === n - 1) {
        ziel.classList.remove('klimper');
        void ziel.offsetWidth;
        ziel.classList.add('klimper');
      }
    };
  }
}
