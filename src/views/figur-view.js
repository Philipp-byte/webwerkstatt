// Die Garderobe: eigene Figur erstellen und anziehen. Große Vorschau (dreht sich, läuft auf
// Wunsch), Bereiche als Reiter, jedes Teil mit kleiner Vorschau. Teile, die es erst als
// Belohnung an einer Station gibt, sind mit Schloss und Stationsname markiert.

import { drawAvatar, KATALOG, BEREICHE, HAUT, HAARFARBEN, STOFFE, AUGENFARBEN, STANDARD, teilFrei, passant } from '../stadt/avatar.js';
import { getAvatar, setAvatar, getStadt, getState, setName } from '../store.js';
import { loadHeilbronn } from '../content.js';
import { escapeHtml } from '../engine/markdown.js';
import { sound } from '../gamification/sound.js';
import { toast } from '../gamification/celebrate.js';

const FARB_FELDER = {
  haut: { name: 'Hautton', farben: HAUT },
  augenfarbe: { name: 'Augenfarbe', farben: AUGENFARBEN },
  haarfarbe: { name: 'Haarfarbe', farben: HAARFARBEN },
  oberteilFarbe: { name: 'Farbe', farben: STOFFE },
  akzentFarbe: { name: 'Akzent', farben: STOFFE },
  hoseFarbe: { name: 'Hosenfarbe', farben: ['#1f2a44', '#3d5a80', '#2b2b2b', '#7a8b99', '#8d6e4f', '#2f6b4f', '#5b3a8a', '#ff4d6d', '#f4f1ea', '#c9b38f'] },
  schuhFarbe: { name: 'Schuhfarbe', farben: ['#f4f1ea', '#2b2b2b', '#ff6b35', '#3fb0ff', '#2ee59d', '#ff4d6d', '#ffc53d', '#8d6e4f'] },
  kopfFarbe: { name: 'Farbe der Mütze', farben: STOFFE },
};
const TEIL_NAMEN = { augen: 'Augen', frisur: 'Frisur', oberteil: 'Oberteil', hose: 'Hose', schuhe: 'Schuhe', kopf: 'Kopf', brille: 'Brille', hals: 'Hals', ruecken: 'Rücken', hand: 'Hand' };

export async function renderFigur(app) {
  const hn = await loadHeilbronn().catch(() => ({ stationen: [] }));
  const neu = !getAvatar();
  let cfg = { ...STANDARD, ...(getAvatar() || {}) };
  let bereich = BEREICHE[0].id;
  const belohnungen = () => getStadt().belohnungen || [];
  const stationFuer = (belohnung) => hn.stationen.find((s) => s.belohnung === belohnung);

  app.innerHTML = `
    <div class="figur-seite auftritt">
      <div class="figur-kopf">
        ${neu ? '' : '<a class="zurueck" href="#/">← Zurück in die Stadt</a>'}
        <h1>${neu ? 'Erstelle deine Figur' : '👕 Garderobe'}</h1>
        <p>${neu ? 'So läufst du gleich durch Heilbronn – vom Hauptbahnhof bis zur Johann-Jakob-Widmann-Schule. Alles lässt sich später ändern.' : 'An jeder befreiten Station gibt es ein neues Teil. Hier ziehst du es an.'}</p>
      </div>
      <div class="figur-lage">
        <div class="figur-buehne karte">
          <canvas id="vorschau" width="560" height="620" aria-label="Vorschau deiner Figur"></canvas>
          <div class="figur-drehen">
            <button class="btn btn-geist btn-klein" type="button" data-dir="links">◀</button>
            <button class="btn btn-geist btn-klein" type="button" id="laufen">🚶 Laufen</button>
            <button class="btn btn-geist btn-klein" type="button" data-dir="rechts">▶</button>
          </div>
          <label class="figur-name">Dein Name<input id="name" type="text" maxlength="24" placeholder="Wie sollen dich alle nennen?" value="${escapeHtml(getState().name || '')}"></label>
        </div>
        <div class="figur-wahl karte">
          <div class="figur-reiter" role="tablist">${BEREICHE.map((b) => `<button type="button" role="tab" data-bereich="${b.id}">${b.name}</button>`).join('')}</div>
          <div id="felder"></div>
        </div>
      </div>
      <div class="figur-unten">
        <button class="btn btn-sekundaer" type="button" id="zufall">🎲 Zufall</button>
        <button class="btn btn-primaer btn-gross" type="button" id="fertig">${neu ? 'Los geht\'s – ab zum Hauptbahnhof ›' : 'Fertig – zurück in die Stadt ›'}</button>
      </div>
    </div>`;

  const cv = app.querySelector('#vorschau');
  const ctx = cv.getContext('2d');
  const dirs = ['vorne', 'links', 'hinten', 'rechts'];
  let dirIndex = 0;
  let laeuft = false;
  let phase = 0;
  let aktiv = true;

  function zeichneVorschau() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    // Boden
    const g = ctx.createRadialGradient(280, 560, 20, 280, 560, 260);
    g.addColorStop(0, 'rgba(255,197,61,0.35)');
    g.addColorStop(1, 'rgba(255,197,61,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 300, 560, 320);
    drawAvatar(ctx, cfg, { x: 280, y: 560, s: 7.2, dir: dirs[dirIndex], frame: laeuft ? Math.floor(phase) % 4 : -1 });
  }
  function animation() {
    if (!aktiv) return;
    if (laeuft) {
      phase += 0.12;
      zeichneVorschau();
    }
    requestAnimationFrame(animation);
  }
  requestAnimationFrame(animation);

  function miniBild(teilCfg) {
    const c = document.createElement('canvas');
    c.width = c.height = 120;
    const x = c.getContext('2d');
    drawAvatar(x, teilCfg, { x: 60, y: 150, s: 2.15, dir: 'vorne', frame: -1, schatten: false });
    return c;
  }

  function felder() {
    const b = BEREICHE.find((x) => x.id === bereich);
    app.querySelectorAll('[data-bereich]').forEach((x) => x.classList.toggle('aktiv', x.dataset.bereich === bereich));
    const el = app.querySelector('#felder');
    el.innerHTML = '';
    for (const feld of b.felder) {
      const block = document.createElement('div');
      block.className = 'figur-feld';
      if (FARB_FELDER[feld]) {
        if (feld === 'kopfFarbe' && !['cap', 'beanie', 'barett', 'kopfhoerer'].includes(cfg.kopf)) continue;
        if (feld === 'akzentFarbe' && !['jacke', 'pulli', 'hoodie', 'hemd', 'erkerweste', 'campushoodie', 'glitzerjacke'].includes(cfg.oberteil) && cfg.ruecken !== 'rucksack') continue;
        const f = FARB_FELDER[feld];
        block.innerHTML = `<h3>${f.name}</h3><div class="figur-farben">${f.farben.map((c) => `<button type="button" class="farbe ${cfg[feld] === c ? 'aktiv' : ''}" style="--c:${c}" data-feld="${feld}" data-wert="${c}" aria-label="${f.name} ${c}"></button>`).join('')}</div>`;
      } else {
        const teile = KATALOG[feld] || [];
        block.innerHTML = `<h3>${TEIL_NAMEN[feld] || feld}</h3><div class="figur-teile"></div>`;
        const box = block.querySelector('.figur-teile');
        for (const t of teile) {
          const frei = teilFrei(feld, t.id, belohnungen());
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `teil ${cfg[feld] === t.id ? 'aktiv' : ''} ${frei ? '' : 'gesperrt'}`;
          btn.dataset.feld = feld;
          btn.dataset.wert = t.id;
          const st = t.belohnung ? stationFuer(t.belohnung) : null;
          btn.title = frei ? t.name : `${t.name} – Belohnung an Station ${st?.nr || '?'}: ${st?.name || ''}`;
          const probe = { ...cfg, [feld]: t.id };
          if (feld === 'kopf' && t.id !== 'keine') probe.frisur = cfg.frisur;
          btn.appendChild(miniBild(probe));
          const name = document.createElement('span');
          name.textContent = frei ? t.name : `🔒 ${st ? `Station ${st.nr}` : 'später'}`;
          btn.appendChild(name);
          if (!frei) btn.disabled = true;
          box.appendChild(btn);
        }
      }
      el.appendChild(block);
    }
    el.querySelectorAll('[data-feld]').forEach((btn) =>
      btn.addEventListener('click', () => {
        cfg[btn.dataset.feld] = btn.dataset.wert;
        sound.klick();
        zeichneVorschau();
        felder();
      })
    );
  }

  app.querySelectorAll('[data-bereich]').forEach((b) =>
    b.addEventListener('click', () => {
      bereich = b.dataset.bereich;
      felder();
    })
  );
  app.querySelectorAll('[data-dir]').forEach((b) =>
    b.addEventListener('click', () => {
      dirIndex = (dirIndex + (b.dataset.dir === 'links' ? 3 : 1)) % 4;
      zeichneVorschau();
    })
  );
  app.querySelector('#laufen').addEventListener('click', (e) => {
    laeuft = !laeuft;
    e.currentTarget.textContent = laeuft ? '⏸ Stehen' : '🚶 Laufen';
    zeichneVorschau();
  });
  app.querySelector('#zufall').addEventListener('click', () => {
    const p = passant(Math.floor(Math.random() * 100000));
    const behalten = {};
    for (const feld of ['kopf', 'brille', 'hals', 'ruecken', 'hand']) behalten[feld] = teilFrei(feld, p[feld], belohnungen()) ? p[feld] : 'keine';
    cfg = { ...cfg, ...p, ...behalten };
    sound.wusch?.();
    zeichneVorschau();
    felder();
  });
  app.querySelector('#name').addEventListener('change', (e) => setName(e.target.value.trim()));
  app.querySelector('#fertig').addEventListener('click', () => {
    setName(app.querySelector('#name').value.trim());
    setAvatar(cfg);
    sound.fanfare();
    if (neu) toast({ titel: 'Willkommen in Heilbronn!', text: 'Du stehst am Hauptbahnhof. Folge der goldenen Spur.', icon: '🚉', art: 'ok' });
    location.hash = '#/';
  });

  zeichneVorschau();
  felder();
  return {
    destroy() {
      aktiv = false;
    },
  };
}
