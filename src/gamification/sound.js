// Kleine Klangkulisse, komplett synthetisch über die Web Audio API – keine
// Audiodateien nötig. Stummschalten über die Einstellungen (localStorage).

const KEY = 'webwerkstatt.ton';
let ctx = null;
let stumm = false;
try {
  stumm = localStorage.getItem(KEY) === 'aus';
} catch {
  stumm = false;
}

function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function ton({ freq = 440, dauer = 0.15, typ = 'sine', vol = 0.18, start = 0, gleit = null, decay = true }) {
  const ac = audio();
  if (!ac || stumm) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = typ;
  const t0 = ac.currentTime + start;
  osc.frequency.setValueAtTime(freq, t0);
  if (gleit) osc.frequency.exponentialRampToValueAtTime(gleit, t0 + dauer);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  if (decay) gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
  else gain.gain.setValueAtTime(vol, t0 + dauer - 0.02), gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dauer + 0.05);
}

export const sound = {
  istStumm: () => stumm,
  setStumm(wert) {
    stumm = !!wert;
    try {
      localStorage.setItem(KEY, stumm ? 'aus' : 'an');
    } catch {
      /* egal */
    }
  },
  klick() {
    ton({ freq: 660, dauer: 0.05, typ: 'triangle', vol: 0.08 });
  },
  richtig() {
    ton({ freq: 523, dauer: 0.12, typ: 'triangle' });
    ton({ freq: 784, dauer: 0.18, typ: 'triangle', start: 0.09 });
  },
  falsch() {
    ton({ freq: 220, dauer: 0.22, typ: 'sawtooth', vol: 0.08, gleit: 150 });
  },
  xp() {
    ton({ freq: 880, dauer: 0.08, typ: 'sine', vol: 0.1 });
    ton({ freq: 1174, dauer: 0.1, typ: 'sine', vol: 0.1, start: 0.06 });
  },
  fanfare() {
    [523, 659, 784, 1046].forEach((f, i) => ton({ freq: f, dauer: 0.22, typ: 'triangle', start: i * 0.11, vol: 0.16 }));
    ton({ freq: 1318, dauer: 0.5, typ: 'triangle', start: 0.45, vol: 0.14 });
  },
  levelup() {
    [392, 523, 659, 784, 1046, 1318].forEach((f, i) => ton({ freq: f, dauer: 0.3, typ: 'square', start: i * 0.07, vol: 0.06 }));
  },
  abzeichen() {
    ton({ freq: 987, dauer: 0.12, typ: 'sine', vol: 0.12 });
    ton({ freq: 1318, dauer: 0.12, typ: 'sine', vol: 0.12, start: 0.1 });
    ton({ freq: 1975, dauer: 0.3, typ: 'sine', vol: 0.1, start: 0.2 });
  },
  tick() {
    ton({ freq: 1200, dauer: 0.03, typ: 'square', vol: 0.04 });
  },
  alarm() {
    ton({ freq: 330, dauer: 0.35, typ: 'sawtooth', vol: 0.07, gleit: 240 });
  },
  kasse() {
    // Münzen klimpern: „Ka-tsching“
    [0, 0.07, 0.14].forEach((st, i) => ton({ freq: 1760 + i * 220, dauer: 0.12, typ: 'triangle', vol: 0.06, start: st }));
    ton({ freq: 2637, dauer: 0.35, typ: 'sine', vol: 0.07, start: 0.22 });
  },
  drucker() {
    // Fahrkartenautomat druckt: kurzes Rattern
    for (let i = 0; i < 9; i++) ton({ freq: 180 + (i % 2) * 60, dauer: 0.04, typ: 'square', vol: 0.03, start: i * 0.055 });
  },
  pfiff() {
    // Kontrolleur: kurzer Pfiff
    ton({ freq: 2200, dauer: 0.18, typ: 'sine', vol: 0.06, gleit: 2600 });
    ton({ freq: 2600, dauer: 0.3, typ: 'sine', vol: 0.06, start: 0.2, gleit: 2300 });
  },
  plumps() {
    ton({ freq: 160, dauer: 0.25, typ: 'sine', vol: 0.12, gleit: 60 });
  },
  gong() {
    // Haltestellen-Ansage: „Ding-dong“
    ton({ freq: 784, dauer: 0.5, typ: 'sine', vol: 0.07 });
    ton({ freq: 622, dauer: 0.7, typ: 'sine', vol: 0.07, start: 0.32 });
  },
  bimmel() {
    // Stadtbahn-Klingel: zweimal „ding-ding“
    [0, 0.16, 0.42, 0.58].forEach((st, i) => ton({ freq: i % 2 ? 1318 : 1568, dauer: 0.22, typ: 'triangle', vol: 0.05, start: st }));
  },
  plapper() {
    // kurzes „Hallo“-Geräusch beim Ansprechen
    ton({ freq: 520, dauer: 0.07, typ: 'triangle', vol: 0.05, gleit: 640 });
    ton({ freq: 600, dauer: 0.08, typ: 'triangle', vol: 0.05, start: 0.08, gleit: 480 });
  },
  wusch() {
    ton({ freq: 200, dauer: 0.25, typ: 'sine', vol: 0.06, gleit: 900 });
  },
  hupe() {
    // kurzes „Mööp“ eines Autos
    ton({ freq: 392, dauer: 0.18, typ: 'square', vol: 0.035, decay: false });
    ton({ freq: 494, dauer: 0.18, typ: 'square', vol: 0.025, decay: false });
  },
  quak() {
    ton({ freq: 700, dauer: 0.12, typ: 'sawtooth', vol: 0.03, gleit: 420 });
    ton({ freq: 680, dauer: 0.12, typ: 'sawtooth', vol: 0.03, gleit: 400, start: 0.16 });
  },
  flatter() {
    for (let i = 0; i < 7; i++) ton({ freq: 180 + (i % 2) * 60, dauer: 0.04, typ: 'triangle', vol: 0.04, start: i * 0.045 });
  },
  paket() {
    // Datenpaket eingesammelt: schnelles Aufwärts-Blip
    [988, 1319, 1760].forEach((f, i) => ton({ freq: f, dauer: 0.07, typ: 'square', vol: 0.035, start: i * 0.045 }));
  },
  horn() {
    // Schiffshorn: tief und lang
    ton({ freq: 110, dauer: 0.9, typ: 'sawtooth', vol: 0.04, decay: false });
    ton({ freq: 165, dauer: 0.9, typ: 'triangle', vol: 0.05, decay: false });
  },
  platsch() {
    ton({ freq: 900, dauer: 0.25, typ: 'sawtooth', vol: 0.05, gleit: 120 });
    ton({ freq: 300, dauer: 0.3, typ: 'triangle', vol: 0.06, gleit: 80, start: 0.03 });
  },
  blubb() {
    [0, 0.18, 0.31, 0.5].forEach((st, i) => ton({ freq: 260 + i * 70, dauer: 0.08, typ: 'sine', vol: 0.06, gleit: 520 + i * 90, start: st }));
  },
  motor() {
    ton({ freq: 70, dauer: 0.35, typ: 'sawtooth', vol: 0.03, gleit: 120 });
  },
  rempler() {
    ton({ freq: 180, dauer: 0.08, typ: 'square', vol: 0.05, gleit: 110 });
  },
  stempel() {
    ton({ freq: 300, dauer: 0.06, typ: 'triangle', vol: 0.07, gleit: 160 });
    ton({ freq: 1568, dauer: 0.09, typ: 'sine', vol: 0.04, start: 0.05 });
  },
  wuff() {
    // kurzes Bellen: zweimal tief gleitend
    ton({ freq: 420, dauer: 0.11, typ: 'sawtooth', vol: 0.045, gleit: 210 });
    ton({ freq: 460, dauer: 0.12, typ: 'sawtooth', vol: 0.04, gleit: 220, start: 0.17 });
  },
  schnee() {
    // weiches „Pflopp“ eines Schneeballs
    ton({ freq: 240, dauer: 0.09, typ: 'triangle', vol: 0.07, gleit: 90 });
    ton({ freq: 1200, dauer: 0.05, typ: 'sine', vol: 0.015, start: 0.01 });
  },
  klingel() {
    // Fahrradklingel: zweimal hell „Kling-kling“
    [0, 0.14].forEach((st) => {
      ton({ freq: 2093, dauer: 0.16, typ: 'sine', vol: 0.04, start: st });
      ton({ freq: 2637, dauer: 0.12, typ: 'sine', vol: 0.02, start: st });
    });
  },
  miau() {
    ton({ freq: 520, dauer: 0.45, typ: 'triangle', vol: 0.05, gleit: 880 });
    ton({ freq: 880, dauer: 0.3, typ: 'sine', vol: 0.03, gleit: 600, start: 0.3 });
  },
};
