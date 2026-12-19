#!/usr/bin/env bash
# Run HunterVault straight from the cloned repo (no install needed).
HERE="$(cd "$(dirname "$0")" && pwd)"
[ -f "$HERE/huntervault/static/fonts/Inter.ttf" ] || "$HERE/fonts.sh" || true
exec python3 "$HERE/huntervault/server.py" "$@"
