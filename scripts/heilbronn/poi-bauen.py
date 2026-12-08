#!/usr/bin/env python3
"""Echte Orte und Straßennamen für die Stadt Heilbronn.

Liest dieselben OSM-Kacheln wie karte-bauen.py (scripts/heilbronn/osm-laden.sh) und schreibt
public/heilbronn/poi.json:
  - punkte:   Cafés, Läden, Apotheken, Schulen, Kirchen … mit Symbol (Schild am Gebäude)
  - strassen: Beschriftungspunkte für Straßennamen (Mitte langer Abschnitte, mit Winkel)

  python3 scripts/heilbronn/poi-bauen.py /tmp/heilbronn-osm/tiles

Daten © OpenStreetMap-Mitwirkende, ODbL 1.0. Gleicher Ausschnitt und gleiche Projektion wie
karte-bauen.py (Einheit 0,5 m, Ursprung Nordwestecke).
"""
import glob
import json
import math
import os
import sys
import xml.etree.ElementTree as ET
from datetime import date

LON0, LON1, LAT0, LAT1 = 9.1985, 9.2335, 49.1355, 49.1585
M_LAT = 111320.0
M_LON = 111320.0 * math.cos(math.radians((LAT0 + LAT1) / 2))
EINHEIT = 0.5
ZIEL = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'heilbronn', 'poi.json')


def proj(lat, lon):
    return (round((lon - LON0) * M_LON / EINHEIT), round((LAT1 - lat) * M_LAT / EINHEIT))


# [OSM-Merkmal, Symbol, Gruppe, Bezeichnung] – die Gruppe bestimmt die Farbe des Schilds
ARTEN = [
    ['amenity=restaurant', '🍽️', 'essen', 'Restaurant'],
    ['amenity=fast_food', '🍔', 'essen', 'Imbiss'],
    ['amenity=cafe', '☕', 'essen', 'Café'],
    ['amenity=ice_cream', '🍦', 'essen', 'Eisdiele'],
    ['amenity=bar', '🍸', 'essen', 'Bar'],
    ['amenity=pub', '🍺', 'essen', 'Kneipe'],
    ['amenity=biergarten', '🍺', 'essen', 'Biergarten'],
    ['shop=bakery', '🥨', 'essen', 'Bäckerei'],
    ['shop=pastry', '🧁', 'essen', 'Konditorei'],
    ['shop=confectionery', '🍬', 'essen', 'Süßwaren'],
    ['shop=butcher', '🥩', 'essen', 'Metzgerei'],
    ['shop=deli', '🧀', 'essen', 'Feinkost'],
    ['shop=beverages', '🧃', 'laden', 'Getränke'],
    ['shop=wine', '🍷', 'laden', 'Weinhandlung'],
    ['shop=supermarket', '🛒', 'laden', 'Supermarkt'],
    ['shop=convenience', '🏪', 'laden', 'Kiosk'],
    ['shop=kiosk', '🏪', 'laden', 'Kiosk'],
    ['shop=greengrocer', '🍎', 'laden', 'Obst und Gemüse'],
    ['shop=clothes', '👕', 'laden', 'Mode'],
    ['shop=shoes', '👟', 'laden', 'Schuhe'],
    ['shop=bag', '👜', 'laden', 'Taschen'],
    ['shop=jewelry', '💍', 'laden', 'Schmuck'],
    ['shop=watches', '⌚', 'laden', 'Uhren'],
    ['shop=hairdresser', '💇', 'laden', 'Friseur'],
    ['shop=beauty', '💅', 'laden', 'Kosmetik'],
    ['shop=cosmetics', '💄', 'laden', 'Kosmetik'],
    ['shop=chemist', '🧴', 'laden', 'Drogerie'],
    ['shop=perfumery', '🧴', 'laden', 'Parfümerie'],
    ['shop=optician', '👓', 'laden', 'Optiker'],
    ['shop=hearing_aids', '👂', 'laden', 'Hörgeräte'],
    ['shop=mobile_phone', '📱', 'laden', 'Handyladen'],
    ['shop=electronics', '🔌', 'laden', 'Elektronik'],
    ['shop=computer', '💻', 'laden', 'Computer'],
    ['shop=books', '📚', 'laden', 'Buchhandlung'],
    ['shop=stationery', '✏️', 'laden', 'Schreibwaren'],
    ['shop=toys', '🧸', 'laden', 'Spielwaren'],
    ['shop=games', '🎲', 'laden', 'Spiele'],
    ['shop=video_games', '🎮', 'laden', 'Videospiele'],
    ['shop=gift', '🎁', 'laden', 'Geschenke'],
    ['shop=florist', '💐', 'laden', 'Blumen'],
    ['shop=bicycle', '🚲', 'laden', 'Fahrradladen'],
    ['shop=sports', '⚽', 'laden', 'Sport'],
    ['shop=music', '🎵', 'laden', 'Musik'],
    ['shop=musical_instrument', '🎸', 'laden', 'Instrumente'],
    ['shop=furniture', '🛋️', 'laden', 'Möbel'],
    ['shop=interior_decoration', '🖼️', 'laden', 'Einrichtung'],
    ['shop=department_store', '🏬', 'laden', 'Kaufhaus'],
    ['shop=mall', '🏬', 'laden', 'Einkaufszentrum'],
    ['shop=variety_store', '🛍️', 'laden', 'Kaufladen'],
    ['shop=tattoo', '🖋️', 'laden', 'Tattoo-Studio'],
    ['shop=travel_agency', '✈️', 'laden', 'Reisebüro'],
    ['shop=ticket', '🎫', 'laden', 'Tickets'],
    ['shop=car', '🚗', 'laden', 'Autohaus'],
    ['shop=car_repair', '🔧', 'laden', 'Autowerkstatt'],
    ['shop=motorcycle', '🏍️', 'laden', 'Motorräder'],
    ['shop=tailor', '🧵', 'laden', 'Schneiderei'],
    ['shop=dry_cleaning', '👔', 'laden', 'Reinigung'],
    ['shop=photo', '📷', 'laden', 'Fotoladen'],
    ['shop=copyshop', '🖨️', 'laden', 'Copyshop'],
    ['shop=pet', '🐾', 'laden', 'Tierbedarf'],
    ['shop=hardware', '🔨', 'laden', 'Baumarkt'],
    ['shop=doityourself', '🔨', 'laden', 'Baumarkt'],
    ['amenity=pharmacy', '💊', 'dienst', 'Apotheke'],
    ['amenity=doctors', '🩺', 'dienst', 'Arztpraxis'],
    ['amenity=dentist', '🦷', 'dienst', 'Zahnarzt'],
    ['amenity=clinic', '🏥', 'dienst', 'Klinik'],
    ['amenity=hospital', '🏥', 'dienst', 'Krankenhaus'],
    ['amenity=bank', '🏦', 'dienst', 'Bank'],
    ['amenity=atm', '🏧', 'dienst', 'Geldautomat'],
    ['amenity=post_office', '📮', 'dienst', 'Post'],
    ['amenity=police', '🚓', 'dienst', 'Polizei'],
    ['amenity=fire_station', '🚒', 'dienst', 'Feuerwehr'],
    ['amenity=townhall', '🏛️', 'dienst', 'Rathaus'],
    ['amenity=courthouse', '⚖️', 'dienst', 'Gericht'],
    ['office=government', '🏛️', 'dienst', 'Amt'],
    ['amenity=fuel', '⛽', 'dienst', 'Tankstelle'],
    ['amenity=charging_station', '🔌', 'dienst', 'Ladesäule'],
    ['amenity=car_sharing', '🚙', 'dienst', 'Carsharing'],
    ['amenity=taxi', '🚕', 'dienst', 'Taxistand'],
    ['amenity=bicycle_rental', '🚲', 'dienst', 'Fahrradverleih'],
    ['amenity=toilets', '🚻', 'dienst', 'Toiletten'],
    ['amenity=driving_school', '🚘', 'dienst', 'Fahrschule'],
    ['amenity=parking', '🅿️', 'dienst', 'Parkhaus'],
    ['amenity=school', '🏫', 'bildung', 'Schule'],
    ['amenity=university', '🎓', 'bildung', 'Hochschule'],
    ['amenity=college', '🎓', 'bildung', 'Hochschule'],
    ['amenity=kindergarten', '🧸', 'bildung', 'Kita'],
    ['amenity=library', '📚', 'bildung', 'Bibliothek'],
    ['amenity=public_bookcase', '📖', 'bildung', 'Bücherschrank'],
    ['amenity=community_centre', '🤝', 'bildung', 'Treffpunkt'],
    ['amenity=youth_centre', '🛹', 'bildung', 'Jugendhaus'],
    ['amenity=place_of_worship', '⛪', 'kultur', 'Kirche'],
    ['religion=muslim', '🕌', 'kultur', 'Moschee'],
    ['religion=jewish', '🕍', 'kultur', 'Synagoge'],
    ['amenity=theatre', '🎭', 'kultur', 'Theater'],
    ['amenity=cinema', '🎬', 'kultur', 'Kino'],
    ['amenity=arts_centre', '🎨', 'kultur', 'Kunsthaus'],
    ['amenity=nightclub', '🪩', 'kultur', 'Club'],
    ['amenity=events_venue', '🎤', 'kultur', 'Veranstaltungsort'],
    ['tourism=museum', '🏛️', 'kultur', 'Museum'],
    ['tourism=gallery', '🖼️', 'kultur', 'Galerie'],
    ['tourism=hotel', '🏨', 'kultur', 'Hotel'],
    ['tourism=hostel', '🛏️', 'kultur', 'Hostel'],
    ['tourism=guest_house', '🛏️', 'kultur', 'Pension'],
    ['tourism=information', 'ℹ️', 'kultur', 'Tourist-Info'],
    ['leisure=fitness_centre', '🏋️', 'kultur', 'Fitnessstudio'],
    ['leisure=sports_centre', '🏅', 'kultur', 'Sportzentrum'],
    ['leisure=stadium', '🏟️', 'kultur', 'Stadion'],
]
INDEX = {a[0]: i for i, a in enumerate(ARTEN)}
OHNE_NAMEN_OK = {'amenity=atm', 'amenity=toilets', 'amenity=charging_station', 'amenity=parking', 'amenity=taxi',
                 'amenity=public_bookcase', 'amenity=bicycle_rental'}
STRASSEN_KLASSE = {'primary': 0, 'secondary': 1, 'tertiary': 2, 'pedestrian': 3, 'residential': 4,
                   'living_street': 4, 'unclassified': 4}


def art_von(tags):
    for k in ('amenity', 'shop', 'tourism', 'leisure', 'office'):
        if k not in tags:
            continue
        key = f'{k}={tags[k]}'
        if key not in INDEX:
            continue
        # Parkplätze nur als Parkhaus/Tiefgarage, Info nur als Büro
        if key == 'amenity=parking' and tags.get('parking') not in ('multi-storey', 'underground'):
            return -1
        if key == 'tourism=information' and tags.get('information') != 'office':
            return -1
        if key == 'amenity=place_of_worship' and f"religion={tags.get('religion')}" in INDEX:
            return INDEX[f"religion={tags['religion']}"]
        return INDEX[key]
    return -1


def main(ordner):
    dateien = sorted(glob.glob(os.path.join(ordner, '*.osm')))
    if not dateien:
        sys.exit(f'Keine .osm-Dateien in {ordner} – erst scripts/heilbronn/osm-laden.sh ausführen.')
    knoten = {}
    objekte = {}  # (typ, id) -> (tags, [knoten-ids] oder (lat, lon))
    for d in dateien:
        for el in ET.parse(d).getroot():
            if el.tag == 'node':
                lat, lon = float(el.get('lat')), float(el.get('lon'))
                knoten[el.get('id')] = (lat, lon)
                tags = {t.get('k'): t.get('v') for t in el.findall('tag')}
                if tags:
                    objekte[('n', el.get('id'))] = (tags, (lat, lon))
            elif el.tag == 'way':
                tags = {t.get('k'): t.get('v') for t in el.findall('tag')}
                if tags:
                    objekte[('w', el.get('id'))] = (tags, [nd.get('ref') for nd in el.findall('nd')])

    punkte = []
    strassen_teile = {}
    for (typ, _), (tags, geo) in objekte.items():
        a = art_von(tags)
        if a >= 0:
            if typ == 'n':
                lat, lon = geo
            else:
                pts = [knoten[r] for r in geo if r in knoten]
                if not pts:
                    continue
                lat = sum(p[0] for p in pts) / len(pts)
                lon = sum(p[1] for p in pts) / len(pts)
            if not (LAT0 <= lat <= LAT1 and LON0 <= lon <= LON1):
                continue
            name = (tags.get('name') or tags.get('brand') or '').strip()
            if not name and ARTEN[a][0] not in OHNE_NAMEN_OK:
                continue
            x, y = proj(lat, lon)
            punkte.append([x, y, a, name] if name else [x, y, a])
        if typ == 'w' and tags.get('highway') in STRASSEN_KLASSE and tags.get('name'):
            pts = [proj(*knoten[r]) for r in geo if r in knoten]
            s = strassen_teile.setdefault(tags['name'].strip(), {'klasse': 9, 'teile': []})
            s['klasse'] = min(s['klasse'], STRASSEN_KLASSE[tags['highway']])
            for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                l = math.hypot(x1 - x0, y1 - y0)
                if l * EINHEIT >= 28:
                    s['teile'].append(((x0 + x1) / 2, (y0 + y1) / 2, math.atan2(y1 - y0, x1 - x0), l))

    # gleiche Orte aus Nachbarkacheln nur einmal
    gesehen = set()
    eindeutig = []
    for p in sorted(punkte, key=lambda p: (p[1], p[0])):
        k = (p[0] // 4, p[1] // 4, p[2], p[3] if len(p) > 3 else '')
        if k in gesehen:
            continue
        gesehen.add(k)
        eindeutig.append(p)

    strassen = []
    for name, s in sorted(strassen_teile.items()):
        gewaehlt = []
        for (x, y, w, l) in sorted(s['teile'], key=lambda t: -t[3]):
            if any(math.hypot(gx - x, gy - y) * EINHEIT < 220 for gx, gy, *_ in gewaehlt):
                continue
            if w > math.pi / 2:
                w -= math.pi
            if w < -math.pi / 2:
                w += math.pi
            gewaehlt.append((x, y, w))
            if len(gewaehlt) >= 6:
                break
        for x, y, w in gewaehlt:
            if 0 <= x * EINHEIT <= (LON1 - LON0) * M_LON and 0 <= y * EINHEIT <= (LAT1 - LAT0) * M_LAT:
                strassen.append([round(x), round(y), round(w, 2), s['klasse'], name])

    os.makedirs(os.path.dirname(ZIEL), exist_ok=True)
    with open(ZIEL, 'w', encoding='utf-8') as f:
        json.dump({
            'quelle': 'Kartendaten © OpenStreetMap-Mitwirkende, ODbL 1.0',
            'stand': date.today().isoformat(),
            'arten': ARTEN,
            'punkte': eindeutig,
            'strassen': strassen,
        }, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{len(eindeutig)} Orte mit Symbol, {len(strassen)} Straßenbeschriftungen ({len(strassen_teile)} Straßen)')
    print(f'geschrieben: {os.path.normpath(ZIEL)} ({os.path.getsize(ZIEL) // 1024} KB)')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '/tmp/heilbronn-osm/tiles')
