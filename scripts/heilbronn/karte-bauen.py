#!/usr/bin/env python3
"""Baut aus den OSM-Kacheln (scripts/heilbronn/osm-laden.sh) die kompakte Spielkarte
public/heilbronn/karte.json für die Stadt-Ansicht.

Projektion: lokal flach (equirektangular) um die Innenstadt, x nach Osten, y nach Süden,
Einheit 0,5 m (ganze Zahlen). Ursprung = Nordwestecke des Ausschnitts.

Inhalt (alle Koordinatenlisten flach: x0,y0,x1,y1,...):
  gebaeude  [art, hoehe_m, coords]           art siehe GEBAEUDE_ARTEN
  strassen  [klasse, flags, coords]          flags: 1 Brücke, 2 Tunnel, 4 Fußweg, 8 Treppe
  flaechen  [art, coords]                    Plätze, Parks, Wiesen, Gleisfelder, Parkplätze …
  wasser    [[ring], [ring], …]              Neckar und Becken (äußere Ringe; Löcher als weitere Ringe)
  gleise    [art, coords]                    art 0 Eisenbahn, 1 Stadtbahn
  baeume    [x, y, x, y, …]
  orte      {name: [x, y, art]}              benannte Punkte (Brunnen, Denkmäler, Museen …)

Daten © OpenStreetMap-Mitwirkende, ODbL 1.0 (https://www.openstreetmap.org/copyright).
Aufruf: python3 scripts/heilbronn/karte-bauen.py <tiles-ordner> [ziel.json]
"""

import glob
import json
import math
import os
import sys
import xml.etree.ElementTree as ET

TILES = sys.argv[1] if len(sys.argv) > 1 else '/tmp/heilbronn-osm/tiles'
ZIEL = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'heilbronn', 'karte.json')

LON0, LON1, LAT0, LAT1 = 9.1985, 9.2335, 49.1355, 49.1585
MITTE_LAT = (LAT0 + LAT1) / 2
M_LAT = 111320.0
M_LON = 111320.0 * math.cos(math.radians(MITTE_LAT))
EINHEIT = 0.5  # Meter je Koordinateneinheit
RAND = 60  # Meter außerhalb des Ausschnitts, die noch mitkommen

BREITE_M = (LON1 - LON0) * M_LON
HOEHE_M = (LAT1 - LAT0) * M_LAT


def proj(lat, lon):
    return ((lon - LON0) * M_LON, (LAT1 - lat) * M_LAT)


def q(v):
    return int(round(v / EINHEIT))


def im_ausschnitt(pts):
    return any(-RAND <= x <= BREITE_M + RAND and -RAND <= y <= HOEHE_M + RAND for x, y in pts)


def rdp(pts, eps, fest=None):
    """Douglas-Peucker; Punkte mit Index in `fest` bleiben immer erhalten."""
    if len(pts) < 3:
        return pts
    fest = fest or set()
    # an festen Punkten aufteilen
    teile = [0] + sorted(i for i in fest if 0 < i < len(pts) - 1) + [len(pts) - 1]
    out = [pts[0]]
    for a, b in zip(teile, teile[1:]):
        out.extend(_rdp(pts[a:b + 1], eps)[1:])
    return out


def _rdp(pts, eps):
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    lang = math.hypot(dx, dy)
    dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        x, y = pts[i]
        # geschlossene Ringe: Anfang = Ende → Abstand zum Punkt statt zur Geraden
        d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / lang if lang > 1e-6 else math.hypot(x - x1, y - y1)
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        return _rdp(pts[:idx + 1], eps)[:-1] + _rdp(pts[idx:], eps)
    return [pts[0], pts[-1]]


def flach(pts):
    out = []
    for x, y in pts:
        out += [q(x), q(y)]
    return out


# ---------------------------------------------------------------- einlesen
nodes, ways, rels = {}, {}, {}
for f in sorted(glob.glob(os.path.join(TILES, '*.osm'))):
    for _, el in ET.iterparse(f):
        if el.tag == 'node':
            tags = {t.get('k'): t.get('v') for t in el.findall('tag')}
            nodes[int(el.get('id'))] = (float(el.get('lat')), float(el.get('lon')), tags or None)
            el.clear()
        elif el.tag == 'way':
            ways[int(el.get('id'))] = ([int(n.get('ref')) for n in el.findall('nd')], {t.get('k'): t.get('v') for t in el.findall('tag')})
            el.clear()
        elif el.tag == 'relation':
            rels[int(el.get('id'))] = ([(m.get('type'), int(m.get('ref')), m.get('role')) for m in el.findall('member')], {t.get('k'): t.get('v') for t in el.findall('tag')})
            el.clear()
print(f'{len(nodes)} Knoten, {len(ways)} Wege, {len(rels)} Relationen', file=sys.stderr)

P = {i: proj(la, lo) for i, (la, lo, _) in nodes.items()}


def weg_pts(wid):
    return [P[n] for n in ways[wid][0] if n in P]


# ---------------------------------------------------------------- Gebäude
GEBAEUDE_ARTEN = ['wohnen', 'gewerbe', 'oeffentlich', 'kirche', 'industrie', 'schule', 'bahnhof', 'garage', 'sonstig', 'denkmal']


def gebaeude_art(t):
    b = t.get('building', 'yes')
    a = t.get('amenity', '')
    if b in ('church', 'cathedral', 'chapel') or a == 'place_of_worship':
        return 3
    if b in ('school', 'university', 'college') or a in ('school', 'university', 'college'):
        return 5
    if b in ('train_station', 'transportation') or t.get('railway') == 'station':
        return 6
    if b in ('garage', 'garages', 'carport', 'parking', 'roof', 'shed', 'hut'):
        return 7
    if b in ('industrial', 'warehouse', 'storage_tank', 'silo', 'manufacture'):
        return 4
    if b in ('civic', 'public', 'government', 'townhall', 'hospital', 'museum') or a in ('townhall', 'theatre', 'library', 'arts_centre', 'events_venue') or t.get('tourism') == 'museum':
        return 2
    if b in ('commercial', 'retail', 'office', 'hotel', 'supermarket', 'kiosk'):
        return 1
    if t.get('historic') in ('building', 'tower', 'city_gate', 'castle') or t.get('man_made') == 'tower':
        return 9
    if b in ('residential', 'apartments', 'house', 'detached', 'terrace', 'semidetached_house', 'dormitory'):
        return 0
    return 8


def hoehe(t, art):
    for k in ('height', 'building:height'):
        if k in t:
            try:
                return max(2, min(90, float(t[k].split()[0].replace(',', '.'))))
            except ValueError:
                pass
    if 'building:levels' in t:
        try:
            return max(2, min(90, float(t['building:levels'].replace(',', '.')) * 3.2 + 1))
        except ValueError:
            pass
    return {3: 18, 7: 3, 4: 9, 6: 12, 9: 16}.get(art, 11)


gebaeude = []
for wid, (nd, t) in ways.items():
    if 'building' not in t or t.get('building') == 'no' or len(nd) < 4 or nd[0] != nd[-1]:
        continue
    if t.get('layer', '0').startswith('-') or t.get('location') == 'underground':
        continue
    pts = weg_pts(wid)
    if not im_ausschnitt(pts):
        continue
    art = gebaeude_art(t)
    gebaeude.append([art, round(hoehe(t, art)), flach(rdp(pts[:-1], 0.35))])
for rid, (mem, t) in rels.items():
    if t.get('type') != 'multipolygon' or 'building' not in t:
        continue
    art = gebaeude_art(t)
    for typ, ref, rolle in mem:
        if typ == 'way' and rolle == 'outer' and ref in ways:
            pts = weg_pts(ref)
            if len(pts) >= 4 and im_ausschnitt(pts) and ways[ref][0][0] == ways[ref][0][-1]:
                gebaeude.append([art, round(hoehe(t, art)), flach(rdp(pts[:-1], 0.35))])

# ---------------------------------------------------------------- Straßen und Wege
KLASSEN = {  # Klasse: (Index, Breite m)
    'primary': 0, 'secondary': 1, 'tertiary': 2, 'residential': 3, 'unclassified': 3, 'living_street': 4,
    'service': 5, 'pedestrian': 6, 'footway': 7, 'path': 7, 'cycleway': 8, 'steps': 9, 'track': 10,
    'primary_link': 0, 'secondary_link': 1, 'tertiary_link': 2, 'trunk': 0, 'trunk_link': 0, 'platform': 7, 'corridor': 7,
}
# Knoten, die von mehreren Wegen benutzt werden (Kreuzungen) – bleiben beim Vereinfachen erhalten
nutzung = {}
for wid, (nd, t) in ways.items():
    if t.get('highway') in KLASSEN:
        for n in set(nd):
            nutzung[n] = nutzung.get(n, 0) + 1

strassen = []
flaechen = []
for wid, (nd, t) in ways.items():
    hw = t.get('highway')
    if hw not in KLASSEN or len(nd) < 2:
        continue
    pts = weg_pts(wid)
    if not im_ausschnitt(pts):
        continue
    if t.get('area') == 'yes' and nd[0] == nd[-1]:
        flaechen.append(['platz', flach(rdp(pts[:-1], 0.4))])
        continue
    flags = 0
    if t.get('bridge') and t.get('bridge') != 'no':
        flags |= 1
    if t.get('tunnel') and t.get('tunnel') != 'no':
        flags |= 2
    if hw in ('footway', 'path', 'pedestrian', 'steps', 'platform', 'corridor', 'living_street'):
        flags |= 4
    if hw == 'steps':
        flags |= 8
    fest = {i for i, n in enumerate(nd) if nutzung.get(n, 0) > 1}
    strassen.append([KLASSEN[hw], flags, flach(rdp(pts, 0.6, fest))])

# Fußgängerflächen (area:highway) und Plätze
for wid, (nd, t) in ways.items():
    if nd[0] != nd[-1] or len(nd) < 4:
        continue
    pts = weg_pts(wid)
    if not im_ausschnitt(pts):
        continue
    art = None
    if t.get('area:highway') in ('pedestrian', 'footway') or (t.get('place') == 'square'):
        art = 'platz'
    elif t.get('leisure') in ('park', 'garden'):
        art = 'park'
    elif t.get('landuse') in ('grass', 'meadow', 'village_green', 'recreation_ground', 'allotments') or t.get('natural') in ('grassland', 'scrub', 'wetland'):
        art = 'wiese'
    elif t.get('landuse') in ('forest',) or t.get('natural') == 'wood':
        art = 'wald'
    elif t.get('leisure') in ('playground',):
        art = 'spielplatz'
    elif t.get('leisure') in ('pitch', 'track', 'sports_centre', 'stadium'):
        art = 'sport'
    elif t.get('landuse') == 'railway':
        art = 'gleisfeld'
    elif t.get('amenity') == 'parking' and t.get('parking', 'surface') == 'surface':
        art = 'parkplatz'
    elif t.get('landuse') == 'cemetery' or t.get('amenity') == 'grave_yard':
        art = 'friedhof'
    elif t.get('leisure') == 'swimming_pool' or t.get('water') in ('basin', 'pond'):
        art = 'becken'
    elif t.get('railway') == 'platform' or t.get('public_transport') == 'platform':
        art = 'bahnsteig'
    elif t.get('landuse') in ('vineyard',):
        art = 'weinberg'
    elif t.get('landuse') == 'construction':
        art = 'baustelle'
    if art:
        flaechen.append([art, flach(rdp(pts[:-1], 0.6))])
for rid, (mem, t) in rels.items():
    if t.get('type') != 'multipolygon':
        continue
    art = 'park' if t.get('leisure') == 'park' else 'wiese' if t.get('landuse') in ('grass', 'meadow') else 'weinberg' if t.get('landuse') == 'vineyard' else None
    if not art:
        continue
    for typ, ref, rolle in mem:
        if typ == 'way' and rolle == 'outer' and ref in ways and ways[ref][0][0] == ways[ref][0][-1]:
            pts = weg_pts(ref)
            if im_ausschnitt(pts):
                flaechen.append([art, flach(rdp(pts[:-1], 0.6))])

# ---------------------------------------------------------------- Wasser (Neckar als Fläche)


def ringe_aus(member_ways):
    """Setzt offene Wegstücke zu geschlossenen Ringen zusammen."""
    stuecke = [list(ways[w][0]) for w in member_ways if w in ways]
    ringe = []
    while stuecke:
        ring = stuecke.pop(0)
        weiter = True
        while ring[0] != ring[-1] and weiter:
            weiter = False
            for i, s in enumerate(stuecke):
                if s[0] == ring[-1]:
                    ring += s[1:]
                elif s[-1] == ring[-1]:
                    ring += list(reversed(s))[1:]
                elif s[-1] == ring[0]:
                    ring = s[:-1] + ring
                elif s[0] == ring[0]:
                    ring = list(reversed(s))[:-1] + ring
                else:
                    continue
                stuecke.pop(i)
                weiter = True
                break
        ringe.append(ring)
    return ringe


wasser = []
for rid, (mem, t) in rels.items():
    if t.get('type') == 'multipolygon' and (t.get('natural') == 'water' or t.get('waterway') == 'riverbank'):
        alle = []
        for rolle in ('outer', 'inner'):
            for ring in ringe_aus([ref for typ, ref, r in mem if typ == 'way' and (r or 'outer') == rolle]):
                pts = [P[n] for n in ring if n in P]
                if len(pts) >= 4:
                    alle.append(flach(rdp(pts, 0.8)))
        if alle:
            wasser.append(alle)
for wid, (nd, t) in ways.items():
    if (t.get('natural') == 'water' or t.get('waterway') == 'riverbank') and nd[0] == nd[-1]:
        pts = weg_pts(wid)
        if im_ausschnitt(pts):
            wasser.append([flach(rdp(pts, 0.8))])

# ---------------------------------------------------------------- Gleise, Bäume, benannte Orte
gleise = []
for wid, (nd, t) in ways.items():
    r = t.get('railway')
    if r in ('rail', 'tram', 'light_rail') and t.get('tunnel') not in ('yes',):
        pts = weg_pts(wid)
        if im_ausschnitt(pts):
            gleise.append([1 if r in ('tram', 'light_rail') else 0, flach(rdp(pts, 0.5))])

baeume = []
for i, (la, lo, t) in nodes.items():
    if t and t.get('natural') == 'tree':
        x, y = P[i]
        if 0 <= x <= BREITE_M and 0 <= y <= HOEHE_M:
            baeume += [q(x), q(y)]
# Baumreihen: alle 9 m ein Baum
for wid, (nd, t) in ways.items():
    if t.get('natural') == 'tree_row':
        pts = weg_pts(wid)
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            n = max(1, int(math.hypot(x2 - x1, y2 - y1) / 9))
            for k in range(n):
                baeume += [q(x1 + (x2 - x1) * k / n), q(y1 + (y2 - y1) * k / n)]

orte = {}
WICHTIG = ('museum', 'attraction', 'monument', 'memorial', 'fountain', 'theatre', 'place_of_worship', 'townhall', 'artwork', 'viewpoint', 'library', 'castle', 'tower', 'city_gate', 'station', 'school', 'university', 'arts_centre', 'events_venue')


def merke(name, x, y, art):
    if name and 0 <= x <= BREITE_M and 0 <= y <= HOEHE_M and name not in orte:
        orte[name] = [q(x), q(y), art]


for i, (la, lo, t) in nodes.items():
    if not t or 'name' not in t:
        continue
    art = t.get('tourism') or t.get('historic') or t.get('amenity') or t.get('man_made') or t.get('railway')
    if art in WICHTIG:
        x, y = P[i]
        merke(t['name'], x, y, art)
for wid, (nd, t) in ways.items():
    if 'name' not in t or nd[0] != nd[-1]:
        continue
    art = t.get('tourism') or t.get('historic') or t.get('amenity') or t.get('man_made') or t.get('building')
    if art in WICHTIG or art in ('church', 'train_station', 'civic', 'public'):
        pts = weg_pts(wid)
        x = sum(p[0] for p in pts) / len(pts)
        y = sum(p[1] for p in pts) / len(pts)
        merke(t['name'], x, y, art)

karte = {
    'meta': {
        'lat0': LAT1, 'lon0': LON0, 'mProLat': round(M_LAT, 3), 'mProLon': round(M_LON, 3), 'einheit': EINHEIT,
        'breite': round(BREITE_M), 'hoehe': round(HOEHE_M),
        'gebaeudeArten': GEBAEUDE_ARTEN,
        'quelle': 'Kartendaten © OpenStreetMap-Mitwirkende, ODbL 1.0',
    },
    'gebaeude': gebaeude, 'strassen': strassen, 'flaechen': flaechen, 'wasser': wasser,
    'gleise': gleise, 'baeume': baeume, 'orte': orte,
}
os.makedirs(os.path.dirname(ZIEL), exist_ok=True)
with open(ZIEL, 'w', encoding='utf-8') as f:
    json.dump(karte, f, ensure_ascii=False, separators=(',', ':'))
print(f'{ZIEL}: {os.path.getsize(ZIEL) / 1024:.0f} KB · {len(gebaeude)} Gebäude, {len(strassen)} Wege, {len(flaechen)} Flächen, '
      f'{len(wasser)} Wasserflächen, {len(gleise)} Gleise, {len(baeume) // 2} Bäume, {len(orte)} benannte Orte', file=sys.stderr)
