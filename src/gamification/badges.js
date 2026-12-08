// Meilensteine auf dem Weg durch Heilbronn. Die Bedingungen werten den Spielstand
// aus; `ctx` liefert das auslösende Ereignis.

const RUNENMARK = ['02-html-erste-schritte', '03-text', '04-listen', '05-links', '06-bilder-und-medien', '07-tabellen', '08-struktur-und-attribute', '09-formulare'];
const KASKADIA = ['10-css-grundlagen', '11-selektoren', '12-schrift-und-text', '13-box-modell', '14-flexbox', '15-recht-im-web'];
const FUNKENLAND = ['16-javascript-start', '17-javascript-dom'];
const befreit = (s, ids) => ids.every((id) => s.boss[id]?.passed);

export const MEILENSTEINE = [
  { id: 'quelle', icon: '🌊', titel: 'Angekommen', text: 'Hauptbahnhof befreit – du weißt, wie das Web funktioniert.', check: (s) => befreit(s, ['01-wie-das-web-funktioniert']) },
  { id: 'runenmark', icon: '🟧', titel: 'Neckar & Markt sind frei', text: 'Alle acht Stationen vom Neckarbogen bis zum Rathaus befreit – HTML sitzt.', check: (s) => befreit(s, RUNENMARK) },
  { id: 'kaskadia', icon: '🟦', titel: 'Die Altstadt leuchtet', text: 'Alle sechs Stationen von der Kilianskirche bis zur Harmonie befreit – CSS sitzt.', check: (s) => befreit(s, KASKADIA) },
  { id: 'funkenland', icon: '🟨', titel: 'Strom an der Allee', text: 'Stadtbahn und Theater befreit – JavaScript bewegt die Seite.', check: (s) => befreit(s, FUNKENLAND) },
  { id: 'funkenfest', icon: '🎆', titel: 'Funkenfest', text: 'Glitch an der Schule besiegt – die Störung ist vorbei, die Website geht live.', check: (s) => befreit(s, ['18-showtime']) },
  { id: 'entdecker-10', icon: '🔍', titel: 'Entdecker', text: '10 Orte in Heilbronn entdeckt – Brunnen, Kunstwerke, Bühnen.', check: (s) => Object.keys(s.stadt?.entdeckt || {}).length >= 10 },
  { id: 'stadtkenner-30', icon: '🧭', titel: 'Stadtprofi', text: '30 Orte in Heilbronn entdeckt. Dir zeigt keiner mehr den Weg.', check: (s) => Object.keys(s.stadt?.entdeckt || {}).length >= 30 },
  { id: 'datensammler-25', icon: '💠', titel: 'Datensammler', text: '25 Datenpakete eingesammelt, die Glitch in der Stadt verstreut hat.', check: (s) => Object.keys(s.stadt?.pakete || {}).length >= 25 },
  { id: 'datensammler-100', icon: '🗄️', titel: 'Datenretter', text: '100 Datenpakete eingesammelt – Glitch gehen die Verstecke aus.', check: (s) => Object.keys(s.stadt?.pakete || {}).length >= 100 },
  { id: 'album-50', icon: '📒', titel: 'Ortskundig', text: '50 echte Orte im Orte-Album – Cafés, Läden, Haltestellen.', check: (s) => Object.keys(s.stadt?.orte || {}).length >= 50 },
  { id: 'album-250', icon: '🏙️', titel: 'Heilbronn-Insider', text: '250 echte Orte im Orte-Album. Du kennst die Stadt wie deine Westentasche.', check: (s) => Object.keys(s.stadt?.orte || {}).length >= 250 },
  { id: 'helfer-3', icon: '🤝', titel: 'Gute Seele', text: 'Drei Leuten in Heilbronn geholfen, etwas Verlorenes wiederzufinden.', check: (s) => (s.stats.auftraege || 0) >= 3 },
  { id: 'helfer-10', icon: '🦸', titel: 'Held von Heilbronn', text: 'Zehn Fundsachen zurückgebracht – die ganze Stadt kennt dich.', check: (s) => (s.stats.auftraege || 0) >= 10 },
  { id: 'schneeball-10', icon: '☃️', titel: 'Schneeballschlacht', text: 'Zehn Schneebälle ins Ziel gebracht. Wer hat angefangen?', check: (s) => (s.stats.schneeball || 0) >= 10 },
  { id: 'hundefreund-5', icon: '🐶', titel: 'Hundefreund', text: 'Fünfmal einen Hund gestreichelt. Wuff!', check: (s) => (s.stats.streicheln || 0) >= 5 },
  { id: 'bahn-5', icon: '🚋', titel: 'Stammgast der Stadtbahn', text: 'Fünfmal mit der Stadtbahn durch Heilbronn gefahren. Bitte nicht hinauslehnen!', check: (s) => (s.stats.bahnfahrten || 0) >= 5 },
  { id: 'baden-3', icon: '🛟', titel: 'Wasserratte', text: 'Dreimal in den Neckar gefallen. Vielleicht doch lieber das Boot (B)?', check: (s) => (s.stats.baden || 0) >= 3 },
  { id: 'wanderer-5', icon: '👟', titel: 'Fünf Kilometer', text: '5 km zu Fuß durch Heilbronn gelaufen.', check: (s) => (s.stadt?.schritte || 0) >= 5000 },
  { id: 'soundcheck-100', icon: '🎚️', titel: 'Hundert Mal sicher', text: '100 Soundcheck-Fragen richtig beantwortet.', check: (s) => (s.stats.soundcheckCorrect || 0) >= 100 },
  { id: 'hinterhalt-50', icon: '⭐', titel: 'Fünfzig Sterne', text: '50 Sterne in Hinterhalten gesammelt.', check: (s) => (s.stats.hinterhaltSterne || 0) >= 50 },
  { id: 'erster-versuch-3', icon: '🥇', titel: 'Beim ersten Mal', text: 'Drei Duelle beim ersten Versuch gewonnen.', check: (s) => Object.values(s.boss).filter((b) => b.ersterVersuch).length >= 3 },
];

export function pruefeMeilensteine(state, ctx) {
  const neu = [];
  for (const a of MEILENSTEINE) {
    if (state.badges[a.id]) continue;
    let ok = false;
    try {
      ok = !!a.check(state, ctx);
    } catch {
      ok = false;
    }
    if (ok) {
      state.badges[a.id] = Date.now();
      neu.push(a);
    }
  }
  return neu;
}
