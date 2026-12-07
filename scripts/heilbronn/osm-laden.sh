#!/bin/sh
# Lädt die OpenStreetMap-Daten der Heilbronner Innenstadt (Hauptbahnhof bis JJWS) in 16 Kacheln
# über die offizielle OSM-API. Ergebnis: <ordner>/tiles/*.osm (nicht im Repo, ca. 45 MB).
# Danach: python3 scripts/heilbronn/karte-bauen.py <ordner>/tiles
# Daten © OpenStreetMap-Mitwirkende, ODbL 1.0.
set -e
ORDNER=${1:-/tmp/heilbronn-osm}
mkdir -p "$ORDNER/tiles"
python3 - "$ORDNER" <<'PY'
import sys
lon0,lon1,lat0,lat1=9.1985,9.2335,49.1355,49.1585
with open(sys.argv[1]+'/tiles.txt','w') as f:
    for i in range(4):
        for j in range(4):
            a=lon0+(lon1-lon0)*i/4; b=lon0+(lon1-lon0)*(i+1)/4
            c=lat0+(lat1-lat0)*j/4; d=lat0+(lat1-lat0)*(j+1)/4
            f.write(f"{i}_{j} {a:.5f},{c:.5f},{b:.5f},{d:.5f}\n")
PY
while read n bb; do
  [ -s "$ORDNER/tiles/$n.osm" ] && continue
  curl -s --max-time 120 -A "WebWerkstatt-Schulprojekt/1.0" "https://api.openstreetmap.org/api/0.6/map?bbox=$bb" -o "$ORDNER/tiles/$n.osm"
  echo "$n $(wc -c < "$ORDNER/tiles/$n.osm")"
  sleep 1
done < "$ORDNER/tiles.txt"
