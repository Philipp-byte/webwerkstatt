// Die Leute von Heilbronn: Jede Person in der Stadt hat einen Charakter – nett, witzig,
// grummelig, schwäbisch, gestresst, nerdig, neugierig, alt oder jung. Wer hingeht und mit
// ihr redet (E, Antippen oder der Knopf unten), bekommt ein kleines Gespräch; wer sie
// anrempelt, hört eine passende Antwort. Texte ohne echte Personen, alles erfunden.

export const NAMEN = ['Kim', 'Alex', 'Mika', 'Robin', 'Luca', 'Noah', 'Emil', 'Mila', 'Jo', 'Toni', 'Nele', 'Yusuf', 'Hanna', 'Deniz', 'Ella', 'Finn', 'Aylin', 'Ben', 'Lio', 'Selin', 'Paul', 'Lara', 'Can', 'Jana', 'Elif', 'Max', 'Sophie', 'Milan', 'Ida', 'Leon', 'Gerda', 'Walter', 'Inge', 'Karl', 'Ömer', 'Marija'];

// gespraeche: kleine Szenen aus 2–3 Sätzen, nacheinander beim Weiterreden
export const CHARAKTERE = [
  {
    id: 'nett', name: 'freundlich', emoji: '😊', tempo: 1,
    gruss: ['Hallo! Schöner Tag heute, oder?', 'Na, wohin des Wegs?', 'Grüß dich! Viel Erfolg heute!'],
    gespraeche: [
      ['Oh, hallo! Du bist doch die Person mit dem kleinen Roboter, oder?', 'Ich find’s toll, dass jemand gegen diese Störungen was macht.', 'Wenn du Hilfe brauchst: Am Neckar ist es immer schön zum Nachdenken.'],
      ['Darf ich dir was verraten? Am Marktplatz gibt’s das beste Eis der Stadt.', 'Aber erst die Hausaufgaben, gell? 😉'],
      ['Du siehst aus, als würdest du was Wichtiges vorhaben.', 'Ich drück dir die Daumen!'],
    ],
    rempler: ['Oh! Nichts passiert, alles gut.', 'Hoppla! Entschuldigung!'],
    nass: ['Oh je, du bist ja klitschnass! Hast du ein Handtuch?', 'Ach herrje, ab nach Hause und umziehen!'],
  },
  {
    id: 'witzig', name: 'Spaßvogel', emoji: '😄', tempo: 1.1,
    gruss: ['Na, auch auf der Suche nach dem WLAN-Passwort?', 'Hey! Schöne Schuhe. Wo gibt’s die – im Online-Shop?'],
    gespraeche: [
      ['Warum war das HTML traurig?', 'Es hatte keine <body>-Spannung! 😂', '…okay, ich übe noch.'],
      ['Weißt du, warum Programmierer im Dunkeln sitzen?', 'Weil Licht Bugs anzieht! Hahaha!'],
      ['Ich hab meinem Kühlschrank CSS beigebracht.', 'Jetzt ist alles schön zentriert. Na ja, fast.', 'Die Milch hat ein margin von 3 Metern.'],
      ['Was macht ein Pirat am Computer?', 'Er drückt die Enter-Taste! Arrr!'],
    ],
    rempler: ['Whoa! Ich dachte schon, ich werd angerempelt – ach, ich wurde ja angerempelt!', 'Achtung, menschliches Hindernis! 😄'],
    nass: ['Ah, du warst schwimmen! Neues Outfit: „Nasser Pudel“?', 'Haha, kleiner Tipp: Der Neckar ist kein Gehweg!'],
  },
  {
    id: 'grummel', name: 'Grantler', emoji: '😠', tempo: 0.85,
    gruss: ['Hmpf.', 'Was guckst du so?', 'Immer diese Hektik heutzutage …'],
    gespraeche: [
      ['Was willst du? Ich hab keine Zeit für Smalltalk.', 'Seit heute Morgen flackert mein Fernseher. Alles Pixelbrei!', 'Früher hat sowas einfach funktioniert. Hmpf.'],
      ['Diese E-Roller überall! Mitten auf dem Gehweg!', 'Und dann noch diese Jugend mit ihren Handys …', '…aber du scheinst ja ganz in Ordnung zu sein. Ausnahmsweise.'],
      ['Weißt du, was mich ärgert? Websites, die ewig laden.', 'Riesige Bilder, kein Alt-Text, alles blinkt!', 'Wenn du sowas mal besser machst, hast du meinen Respekt.'],
    ],
    rempler: ['He! Pass doch auf, wo du hinläufst!', 'Unverschämtheit! Hast du keine Augen im Kopf?', 'Na toll. Jetzt ist mein Kaffee übergeschwappt!'],
    nass: ['Tropf mir bloß nicht auf die Schuhe!', 'Pff. Wer läuft denn bitte in den Neckar?'],
  },
  {
    id: 'schwaebisch', name: 'schwäbisches Urgestein', emoji: '🥨', tempo: 0.9,
    gruss: ['Grüß Gott! Hosch scho gessa?', 'Ha jetzt, wo goht’s na?', 'Des isch fei a schöner Dag heit!'],
    gespraeche: [
      ['Ha, grüß di! Bisch du net der mit dem Roboterle?', 'Des isch fei gscheit, dass du so viel lernsch.', 'Ned gschimpft isch globt gnug – also: guat gmacht!'],
      ['Woisch was? Am Samstag isch Markt am Marktplatz.', 'Do gibt’s Brezla, Kartoffelsalat ond Maultäschle.', 'Komm halt vorbei, gell!'],
      ['Mei Enkele macht au was mit Internet.', 'I versteh do koi Wort. Aber er verdient guat! 😄'],
    ],
    rempler: ['Ha noi! Gugg doch, wo du nalaufsch!', 'Jetzetle! Fascht hätt’s mi umghaua!'],
    nass: ['Ha, du bisch jo pflatschnass! Hosch koin Schirm?', 'Oh mei, gang hoim ond zieh di um!'],
  },
  {
    id: 'stress', name: 'in Eile', emoji: '😰', tempo: 1.6,
    gruss: ['Sorry, keine Zeit!', 'Muss zur Bahn, muss zur Bahn …'],
    gespraeche: [
      ['Kann nicht reden – meine S-Bahn fährt in zwei Minuten!', 'Wobei … die hat eh Verspätung. Wegen der Störung.', 'Okay, tschüss, ich renn trotzdem!'],
      ['Mein Handy zeigt nur noch Bildrauschen!', 'Wie soll ich da den Weg zur Arbeit finden?!', 'Du hast nicht zufällig einen Stadtplan? Ach, egal, ich frag die Bahn!'],
    ],
    rempler: ['Sorry, sorry, sorry! Bin spät dran!', 'Uff – Entschuldigung, hab’s eilig!'],
    nass: ['Keine Zeit für Mitleid, aber: Du bist nass!'],
  },
  {
    id: 'nerd', name: 'Informatik-Fan', emoji: '🤓', tempo: 1,
    gruss: ['Hi! Schon mal den Quelltext dieser Stadt angeschaut?', 'Hallo Welt! Äh, hallo du!'],
    gespraeche: [
      ['Wusstest du, dass die erste Website 1991 online ging?', 'Die gibt’s heute noch – und sie lädt schneller als die meisten Seiten!', 'Weniger ist manchmal mehr.'],
      ['Ich hab die Störung analysiert: Das ist kein normaler Bug.', 'Da steckt eine KI dahinter, die alles durcheinanderbringt.', 'Wenn du die Stationen repariert kriegst, schreib ich dir einen Pull-Request. Äh, ein Dankeschön!'],
      ['Mein Lieblings-Tag in HTML? <main>.', 'Weil es wichtig ist. Wie Hauptsache. Verstehst du? …Okay.'],
      ['Flexbox oder Grid?', 'Beides! Flexbox für Reihen, Grid für Raster.', 'Merk dir das, das kommt bestimmt noch.'],
    ],
    rempler: ['Autsch! Kollisionserkennung fehlgeschlagen!', 'Error 409: Konflikt! 😅'],
    nass: ['Wasser und Elektronik – schlechte Kombi! Pass auf deinen Robby auf!'],
  },
  {
    id: 'tourist', name: 'zu Besuch', emoji: '📸', tempo: 0.8,
    gruss: ['Hello! Äh, hallo! Schöne Stadt!', 'Entschuldigung, wo ist hier die Kilianskirche?'],
    gespraeche: [
      ['Ich bin zum ersten Mal in Heilbronn!', 'Die Kilianskirche ist toll. Oben sitzt so ein komisches Männle!', 'Kennst du noch einen Geheimtipp?'],
      ['Ich wollte ein Foto vom Rathaus machen,', 'aber auf meinem Bild ist nur Pixelsalat!', 'Ist das hier normal? Komische Stadt …'],
      ['Wo gibt es hier ein gutes Café?', 'Ah, ich seh schon die Schilder mit den Tassen. Danke!'],
    ],
    rempler: ['Oh, sorry! I mean, Entschuldigung!', 'Oops! Ich hab nur auf den Stadtplan geguckt.'],
    nass: ['Oh! Ist das hier ein Brauch? Ins Wasser springen?'],
  },
  {
    id: 'oma', name: 'Senior', emoji: '👵', tempo: 0.6,
    gruss: ['Guten Tag, junger Mensch!', 'Na, so flott unterwegs?'],
    gespraeche: [
      ['Früher hatten wir kein Internet.', 'Da hat man Briefe geschrieben. Mit Briefmarke!', 'Aber Videotelefonieren mit den Enkeln – das find ich schon schön.'],
      ['Weißt du, was mir heute passiert ist?', 'Mein Tablet hat plötzlich nur noch geflackert.', 'Mein Enkel sagt, das ist ein Glitch. Klingt wie eine Süßigkeit.'],
      ['Setz dich doch mal auf eine Bank und schau auf den Neckar.', 'Das hilft beim Denken. Hat mir schon immer geholfen.'],
    ],
    rempler: ['Na, na, na! Langsam, junger Mensch!', 'Huch! Fast wär mein Stock weggeflogen!'],
    nass: ['Ach Gottchen, du holst dir ja den Tod! Schnell abtrocknen!'],
  },
  {
    id: 'kind', name: 'Kid', emoji: '🧒', tempo: 1.3,
    gruss: ['Krass, ist das dein Roboter?!', 'Hey! Wie heißt dein Roboter?'],
    gespraeche: [
      ['Ist das ein echter Roboter?! Kann der fliegen?', 'Voll cool! Ich will auch so einen!', 'Ich nenn meinen dann Robby Zwei.'],
      ['Hast du schon die leuchtenden Würfel gesehen?', 'Ich hab schon drei gesammelt! Glaub ich.', 'Wer zuerst alle hat!'],
      ['Ich bau später auch Websites!', 'Mit ganz viel Glitzer und Katzen!'],
    ],
    rempler: ['Eyyy! Du hast mich angerempelt!', 'Hey, nicht drängeln!'],
    nass: ['HAHAHA, du bist ins Wasser gefallen! Nochmal, nochmal!'],
  },
];

// Charakter und Name für einen Passanten (aus seiner Zufallszahl, also immer gleich)
export function charakterFuer(n) {
  const r = (k) => {
    const x = Math.sin(n * 47.3 + k * 9.1) * 43758.5453;
    return x - Math.floor(x);
  };
  return { char: CHARAKTERE[Math.floor(r(1) * CHARAKTERE.length)], name: NAMEN[Math.floor(r(2) * NAMEN.length)], gespraechNr: Math.floor(r(3) * 10) };
}

// Straßenmusik: feste Musiker an belebten Plätzen (nicht im Zufallspool)
export const MUSIK = {
  id: 'musik', name: 'Straßenmusik', emoji: '🎶', tempo: 0,
  gruss: ['♪ La-la-laa … oh, hallo! ♪', 'Wünsch dir ein Lied!', 'Musik macht jede Stadt schöner, oder?'],
  gespraeche: [
    ['Ich spiel hier jeden Tag. Heute läuft’s richtig gut!', 'Wenn die Leute stehen bleiben, weiß ich: Das Lied ist gut.', 'Willst du ein Lied über Heilbronn hören? ♪ Am Neckar, am Neckar … ♪'],
    ['Weißt du, was Musik und Code gemeinsam haben?', 'Beide haben Takt – und wenn eine Note fehlt, merkt man’s sofort!'],
    ['Seit die Störungen da sind, piepst mein Verstärker komisch.', 'Klingt fast wie Dubstep. Ist aber kaputt.', 'Wenn du den Glitch erwischst: Grüß ihn von mir!'],
  ],
  rempler: ['Hey, Vorsicht – mein Instrument!', 'Huch! Fast hätt ich die Saite verloren!'],
  nass: ['Du tropfst ja! Pass auf, Wasser und Gitarre vertragen sich nicht.'],
};

// Nebenaufträge: Jemand hat etwas verloren. {wo} wird durch Richtung und Entfernung ersetzt.
// katze: läuft nach dem Finden hinter dir her statt getragen zu werden
export const FUNDSACHEN = {
  nett: { emoji: '🐈', name: 'Katze Mimi', katze: true, bitte: 'Hast du meine Katze Mimi gesehen? Sie ist mir ausgebüxt – {wo}, glaub ich. Bringst du sie mir zurück?', danke: 'Mimi! Da bist du ja! Danke, danke, danke! 🥰' },
  witzig: { emoji: '📕', name: 'Witzebuch', bitte: 'Katastrophe! Mein Witzebuch ist weg. Ohne das bin ich nur … normal. Es muss {wo} liegen!', danke: 'Mein Witzebuch! Zur Belohnung ein Witz: Was ist grün und klopft? Ein Klopfsalat! 😂' },
  grummel: { emoji: '🔑', name: 'Schlüsselbund', bitte: 'Hmpf. Mein Schlüsselbund ist weg. {wo} hab ich ihn zuletzt gehabt. Nicht, dass du mir helfen musst … aber wenn doch.', danke: 'Mein Schlüssel. Na gut. Danke. Du bist … ganz in Ordnung. Hmpf.' },
  schwaebisch: { emoji: '👛', name: 'Geldbeutel', bitte: 'Heilandsack! Mei Geldbeutel isch weg! Do sin no 2 Euro 50 drin! {wo} muss er liega!', danke: 'Mei Geldbeutel! Ond älles no do! Du bisch a Guade, gell!' },
  stress: { emoji: '📱', name: 'Handy', bitte: 'Mein Handy! Ich hab gleich ein Meeting! Es muss {wo} rausgefallen sein. Bitte, schnell!', danke: 'Mein Handy! 47 neue Nachrichten … egal, DANKE! Du hast meinen Tag gerettet!' },
  nerd: { emoji: '💾', name: 'USB-Stick', bitte: 'Mein USB-Stick ist weg – da ist mein ganzes Projekt drauf. Ohne Backup! Ich weiß, ich weiß. {wo} hatte ich ihn noch.', danke: 'Mein Stick! Ab heute mach ich Backups. Versprochen. Na ja … wahrscheinlich.' },
  tourist: { emoji: '📷', name: 'Kamera', bitte: 'Excuse me – ähm, Entschuldigung! Meine Kamera ist weg. Alle Fotos von Heilbronn! {wo} war ich gerade.', danke: 'My camera! Danke schön! Ich mach gleich ein Foto von dir – lächeln! 📸' },
  oma: { emoji: '👓', name: 'Brille', bitte: 'Kind, hast du meine Brille gesehen? Ohne sie seh ich gar nix. {wo} hab ich mich auf ein Bänkle gesetzt …', danke: 'Meine Brille! Jetzt seh ich dich ja endlich richtig. Was für ein nettes Gesicht! 😊' },
  kind: { emoji: '⚽', name: 'Fußball', bitte: 'Mein Ball ist weggerollt! {wo} muss er sein! Holst du ihn? Bitteeee!', danke: 'MEIN BALL! Danke! Du bist voll cool! Willst du mitspielen? ⚽' },
};

// Richtung und Entfernung in Worten (Welt: y wächst nach Süden)
export function woText(dx, dy) {
  const n = ['im Osten', 'im Südosten', 'im Süden', 'im Südwesten', 'im Westen', 'im Nordwesten', 'im Norden', 'im Nordosten'];
  const w = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  const d = Math.hypot(dx, dy);
  const weit = d < 80 ? 'nicht weit von hier' : d < 120 ? 'ein Stück von hier' : 'ziemlich weit von hier';
  return `${weit} ${n[(w + 8) % 8]}`;
}

// Was die Leute zum Wetter und zur Jahreszeit sagen
export const WETTER_SPRUECHE = {
  schnee: ['Schnee in Heilbronn! Gleich Schneeballschlacht am Neckar?', 'Brrr, zieh dir ’ne Mütze an!', 'Pass auf, glatt hier!', 'Ich bau nachher einen Schneemann. Mit Karottennase!'],
  regen: ['Schon wieder Regen … Gut, dass ich meinen Schirm dabeihab.', 'Bei dem Wetter bleibt man am besten drinnen und programmiert.', 'Die Enten freuen sich wenigstens.', 'Pfützenspringen ist erlaubt, oder?'],
  advent: ['Warst du schon auf dem Weihnachtsmarkt? Am Marktplatz duftet’s nach gebrannten Mandeln!', 'Ich hol mir gleich einen Kinderpunsch am Markt.', 'Hast du den großen Baum am Marktplatz gesehen? Der leuchtet!'],
};

// Schneeball abbekommen: Wie reagiert wer? zurueck = wirft zurück (Wahrscheinlichkeit)
export const SCHNEEBALL = {
  nett: { zurueck: 0.6, text: ['Hey! 😄 Na warte!', 'Volltreffer! Okay, jetzt bin ich dran!'] },
  witzig: { zurueck: 0.9, text: ['SCHNEEBALLSCHLACHT! Du hast es so gewollt!', 'Ha! Das war erst die Aufwärmrunde!'] },
  grummel: { zurueck: 0, text: ['Ey! Lass das gefälligst!', 'Ich hab gerade meine Jacke gewaschen! Hmpf!'] },
  schwaebisch: { zurueck: 0.3, text: ['Ja spinnsch du?! Des isch kalt!', 'Na wart, des gibt Ärger, gell!'] },
  stress: { zurueck: 0, text: ['Dafür hab ich jetzt echt KEINE Zeit!', 'Mein Anzug! Ich muss ins Meeting!'] },
  nerd: { zurueck: 0.5, text: ['Treffer! Flugbahn: perfekte Parabel. Respekt.', 'Hey! Okay … ich berechne meinen Gegenwurf.'] },
  tourist: { zurueck: 0.4, text: ['Oh! Snow fight? Is this German tradition?', 'Haha, das mach ich zu Hause auch!'] },
  oma: { zurueck: 0.2, text: ['Na hör mal! In meinem Alter!', 'Hihi, früher war ich die Beste im Werfen!'] },
  kind: { zurueck: 1, text: ['JAAA! Schneeballschlacht!!!', 'Du kriegst so was von zurück!'] },
  musik: { zurueck: 0, text: ['Nicht aufs Instrument! Bitte!'] },
};
