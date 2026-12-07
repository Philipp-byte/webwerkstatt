// Lädt die Fotos der 18 Stationen von Wikimedia Commons (nur freie Lizenzen) nach
// public/heilbronn/fotos/<id>.jpg und schreibt public/heilbronn/fotos.json mit Autor, Lizenz und Quelle.
// Die App zeigt die Fotos im Stationsfenster und auf der Stationsseite, jeweils mit Bildnachweis.
//
// Aufruf:  npm run fotos                     alle fehlenden Fotos laden
//          npm run fotos -- --nur hbf,rathaus nur diese Stationen
//          npm run fotos -- --neu             vorhandene Fotos neu laden
//
// Bei Stationen mit `suche` statt `datei` nimmt das Skript den ersten Treffer mit freier Lizenz.
// Bitte das Ergebnis einmal ansehen und bei Bedarf eine feste `datei` eintragen.
// Wikimedia drosselt schnelle Abfragen (HTTP 429); das Skript wartet dann geduldig.

import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ORDNER = join(WURZEL, 'public', 'heilbronn', 'fotos');
const JSON_PFAD = join(WURZEL, 'public', 'heilbronn', 'fotos.json');
const UA = 'WebWerkstatt-Schulprojekt/1.0 (Lernspiel; Node)';
const BREITE = 960;

// Feste Auswahl (Dateiname auf Commons) oder Suchbegriff
const LISTE = [
  { id: 'hbf', datei: 'Heilbronn Hauptbahnhof 20070313.jpg' },
  { id: 'neckarbogen', datei: 'Neckarbogen Heilbronn mit Blick auf den Floßhafen.jpg' },
  { id: 'bildungscampus', datei: 'Heilbronn Bildungscampus 2021-04-11 1.jpg' },
  { id: 'hagenbucher', datei: 'Hagenbucher-heilbronn.JPG' },
  { id: 'bruecke', datei: 'Heilbronn Neckar mit Friedrich-Ebert-Bruecke Inselhotel und Theaterschiff 20130612.jpg' },
  { id: 'experimenta', datei: 'Experimenta.jpg' },
  { id: 'bollwerksturm', datei: 'Bollwerksturm Heilbronn.jpg' },
  { id: 'kaethchenhaus', datei: 'KäthchenHaus HN01.JPG' },
  { id: 'rathaus', datei: 'HN-Rathaus-Kunstuhr-2015.jpg' },
  { id: 'kilianskirche', suche: 'Kilianskirche Heilbronn Westturm' },
  { id: 'deutschhof', suche: 'Deutschhof Heilbronn' },
  { id: 'goetzenturm', datei: 'GötzenturmHeilbronn2024 1.jpg' },
  { id: 'hafenmarktturm', suche: 'Hafenmarktturm Heilbronn' },
  { id: 'kunsthalle', datei: 'Heilbronn-vogelmann-kunsthalle.jpg' },
  { id: 'harmonie', datei: 'Heilbronn-harmonie2011.JPG' },
  { id: 'stadtbahn', datei: 'Stadtbahnhaltestelle Heilbronn Theater.jpg' },
  { id: 'theater', suche: 'Theater Heilbronn Berliner Platz' },
  { id: 'jjws', suche: 'Johann-Jakob-Widmann-Schule Heilbronn' },
];

const FREI = /^(cc0|public domain|pd|cc by(-sa)? [1-4]\.0|cc by(-sa)? 2\.5|fal)/i;

// Proxy (z. B. in der Cloud-Umgebung) über undici, sonst das eingebaute fetch
let holen = fetch;
if (process.env.HTTPS_PROXY || process.env.https_proxy) {
  try {
    const undici = await import('undici');
    const agent = new undici.ProxyAgent(process.env.HTTPS_PROXY || process.env.https_proxy);
    holen = (url, init = {}) => undici.fetch(url, { ...init, dispatcher: agent });
  } catch {
    /* ohne Proxy versuchen */
  }
}

const schlafen = (ms) => new Promise((r) => setTimeout(r, ms));

async function geduldig(url, art = 'json') {
  for (let versuch = 1; versuch <= 15; versuch++) {
    const r = await holen(url, { headers: { 'User-Agent': UA } }).catch((e) => ({ ok: false, status: e.message }));
    if (r.ok) return art === 'json' ? r.json() : Buffer.from(await r.arrayBuffer());
    const warte = Math.min(300, 20 * versuch);
    console.log(`  … ${r.status}, warte ${warte} s`);
    await schlafen(warte * 1000);
  }
  throw new Error(`aufgegeben: ${url}`);
}

const ohneHtml = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function info(titel) {
  const p = new URLSearchParams({
    action: 'query', format: 'json', titles: `File:${titel}`, prop: 'imageinfo',
    iiprop: 'url|extmetadata|mime', iiurlwidth: String(BREITE), iiextmetadatafilter: 'LicenseShortName|Artist',
  });
  const d = await geduldig(`https://commons.wikimedia.org/w/api.php?${p}`);
  const seite = Object.values(d.query?.pages || {})[0];
  const ii = seite?.imageinfo?.[0];
  if (!ii) return null;
  const m = ii.extmetadata || {};
  return {
    titel,
    url: ii.thumburl || ii.url,
    quelle: ii.descriptionurl,
    autor: ohneHtml(m.Artist?.value) || 'unbekannt',
    lizenz: ohneHtml(m.LicenseShortName?.value) || '?',
    mime: ii.mime,
  };
}

async function suche(begriff) {
  const p = new URLSearchParams({ action: 'query', format: 'json', list: 'search', srsearch: begriff, srnamespace: '6', srlimit: '10' });
  const d = await geduldig(`https://commons.wikimedia.org/w/api.php?${p}`);
  for (const t of d.query?.search || []) {
    const i = await info(t.title.replace(/^File:/, ''));
    if (i && /jpeg|png/.test(i.mime) && FREI.test(i.lizenz)) return i;
    await schlafen(2000);
  }
  return null;
}

const args = process.argv.slice(2);
const nurArg = args.indexOf('--nur');
const nur = nurArg >= 0 ? new Set(args[nurArg + 1].split(',')) : null;
const neu = args.includes('--neu');

await mkdir(ORDNER, { recursive: true });
const fotos = JSON.parse(await readFile(JSON_PFAD, 'utf8').catch(() => '{}'));
const da = (p) => access(p).then(() => true, () => false);

for (const eintrag of LISTE) {
  if (nur && !nur.has(eintrag.id)) continue;
  const ziel = join(ORDNER, `${eintrag.id}.jpg`);
  if (!neu && fotos[eintrag.id] && (await da(ziel))) continue;
  console.log(`${eintrag.id}: ${eintrag.datei || `Suche „${eintrag.suche}“`}`);
  const i = eintrag.datei ? await info(eintrag.datei) : await suche(eintrag.suche);
  if (!i) {
    console.log('  nicht gefunden');
    continue;
  }
  if (!FREI.test(i.lizenz)) {
    console.log(`  übersprungen: Lizenz „${i.lizenz}“`);
    continue;
  }
  const bytes = await geduldig(i.url, 'bytes');
  await writeFile(ziel, bytes);
  fotos[eintrag.id] = { datei: `${eintrag.id}.jpg`, autor: i.autor, lizenz: i.lizenz, quelle: i.quelle, titel: i.titel };
  await writeFile(JSON_PFAD, `${JSON.stringify(fotos, null, 2)}\n`);
  console.log(`  ✓ ${Math.round(bytes.length / 1024)} KB · ${i.autor} · ${i.lizenz}`);
  await schlafen(3000);
}
console.log(`Fertig: ${Object.keys(fotos).length} Fotos in public/heilbronn/fotos.json`);
