#!/bin/sh
# Baut ein Upload-Paket für den Schulserver: deploy/webwerkstatt-schulserver.zip
# Inhalt: dist/ (App mit Basis "/") und server/ (Flask + SQLite), ohne Datenbank.
set -e
cd "$(dirname "$0")/.."
# MSYS_NO_PATHCONV: Git Bash unter Windows machte sonst aus "/" den Pfad "C:/Program Files/Git/".
MSYS_NO_PATHCONV=1 WEBWERKSTATT_BASE=/ npx vite build --outDir deploy/paket/dist >/dev/null
rm -rf deploy/paket/server && mkdir -p deploy/paket/server
cp server/*.py server/schema.sql server/requirements.txt server/start.sh server/README.md deploy/paket/server/
# Linux-Zeilenenden erzwingen: ein Windows-Checkout mit CRLF würde start.sh auf dem Server brechen.
for f in deploy/paket/server/*; do tr -d '\r' < "$f" > "$f.lf" && mv "$f.lf" "$f"; done
cp docs/DEPLOY-MITTWALD.md deploy/paket/ANLEITUNG.md
rm -f deploy/webwerkstatt-schulserver.zip
if command -v zip >/dev/null 2>&1; then
  (cd deploy/paket && zip -qr ../webwerkstatt-schulserver.zip .)
else
  # z. B. Git Bash unter Windows: dort fehlt zip, Python kann es auch.
  PY=python3; "$PY" -c "" 2>/dev/null || PY=python
  (cd deploy/paket && "$PY" -c '
import os, zipfile
with zipfile.ZipFile("../webwerkstatt-schulserver.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for ordner, _, dateien in os.walk("."):
        for name in dateien:
            pfad = os.path.join(ordner, name)
            z.write(pfad, os.path.relpath(pfad, ".").replace(os.sep, "/"))
')
fi
rm -rf deploy/paket
ls -lh deploy/webwerkstatt-schulserver.zip
