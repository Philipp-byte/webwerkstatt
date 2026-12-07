// Entdeckungen: benannte Orte aus OpenStreetMap (Brunnen, Kunstwerke, Bühnen, Museen …),
// die man beim Herumlaufen findet – zusätzlich zu den 18 Stationen. Gedenkorte und
// Stolpersteine sind bewusst ausgenommen (keine Sammelobjekte), ebenso die Stationen selbst.

export const ARTEN = {
  fountain: { icon: '⛲', name: 'Brunnen', text: ['Früher holte man hier Wasser, heute trifft man sich hier.', 'Einer der vielen Brunnen in der Heilbronner Innenstadt.'] },
  artwork: { icon: '🗿', name: 'Kunstwerk', text: ['Kunst im öffentlichen Raum – schau sie dir ruhig von allen Seiten an.', 'Ein Kunstwerk mitten in der Stadt. Was will es dir sagen?', 'Kunst zum Anfassen nah – ganz ohne Eintritt.'] },
  theatre: { icon: '🎭', name: 'Bühne', text: ['Eine Bühne der Heilbronner Kulturszene.'] },
  museum: { icon: '🏛️', name: 'Museum', text: ['Ein Ort zum Entdecken und Staunen.'] },
  library: { icon: '📚', name: 'Bibliothek', text: ['Lesen, lernen, Ruhe finden.'] },
  viewpoint: { icon: '👀', name: 'Aussicht', text: ['Von hier hat man einen schönen Blick.'] },
  attraction: { icon: '⭐', name: 'Sehenswürdigkeit', text: ['Ein beliebter Ort in Heilbronn.'] },
  events_venue: { icon: '🎶', name: 'Veranstaltungsort', text: ['Hier wird gefeiert, gespielt und getanzt.'] },
  memorial: { icon: '🗽', name: 'Denkmal', text: ['Ein Denkmal in der Stadt.'] },
};

// Ausnahmen von der Regel „keine Gedenkorte“ und eigene Texte
const EXTRA = new Set(['Robert Mayer']);
const TEXTE = {
  'Robert Mayer': 'Denkmal für Robert Mayer (1814–1878), Heilbronner Arzt und Naturforscher. Er beschrieb als einer der Ersten, dass Energie nicht verloren geht, sondern nur ihre Form wechselt.',
  'Robert-Mayer-Sternwarte': 'Die Volkssternwarte der Stadt, benannt nach dem Heilbronner Naturforscher Robert Mayer.',
  'Weisse Flotte Heilbronn': 'Von hier legen die Ausflugsschiffe ab – den Neckar hinauf und hinunter.',
  'Theaterschiff Heilbronn': 'Ein Theater auf einem Schiff, das im Neckar liegt.',
  'Städtisches Lapidarium': 'Eine Sammlung alter Steine: Grabplatten, Wappen und Bauteile aus dem alten Heilbronn.',
  'Haus der Stadtgeschichte / Otto Rettenmaier Haus': 'Sitz des Stadtarchivs – hier wird die Geschichte Heilbronns gesammelt und gezeigt.',
  Stadtbibliothek: 'Bücher, Filme, Spiele und Computerplätze – mitten in der Stadt.',
  Komödienhaus: 'Die kleine Spielstätte des Theaters Heilbronn.',
  'Geologische Trias-Pyramide': 'Gesteine aus der Trias – der Erdzeit, aus der der Boden rund um Heilbronn stammt.',
  Siebenröhrenbrunnen: 'Ein historischer Brunnen, aus dem das Wasser aus sieben Röhren fließt.',
};
// Schon Stationen, doppelt oder missverständlich
const AUS = new Set(['Neckarbogen', 'Götzenturm', 'experimenta', 'Kilianskirche', 'Hafenmarktturm', 'Theater Heilbronn', 'Bollwerksturm', 'Harmonie', 'Kunsthalle Vogelmann', 'Museum im Deutschhof', '12/88']);

export function entdeckungenAus(W) {
  const liste = [];
  for (const [name, o] of Object.entries(W.orte || {})) {
    if (AUS.has(name) || /^Foto-Spot/.test(name)) continue;
    if (o.art === 'memorial' ? !EXTRA.has(name) : !ARTEN[o.art]) continue;
    if (o.x < 0 || o.y < 0 || o.x > W.breite || o.y > W.hoehe) continue;
    const art = ARTEN[o.art];
    let h = 0;
    for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    liste.push({ name, x: o.x, y: o.y, art: o.art, icon: art.icon, artName: art.name, text: TEXTE[name] || art.text[h % art.text.length] });
  }
  return liste;
}
