#!/usr/bin/env bash
# Removes the app. Your data (~/.local/share/huntervault) is kept unless you pass --purge.
set -euo pipefail
PREFIX="${PREFIX:-$HOME/.local}"
rm -rf "$PREFIX/share/huntervault-app"
rm -f "$PREFIX/bin/huntervault" "$PREFIX/share/applications/huntervault.desktop" "$PREFIX/share/icons/hicolor/scalable/apps/huntervault.svg"
echo "✓ HunterVault removed."
if [[ "${1:-}" == "--purge" ]]; then
  read -r -p "Delete ALL data in ${HUNTERVAULT_HOME:-$HOME/.local/share/huntervault}? Type YES: " ok
  [[ "$ok" == "YES" ]] && rm -rf "${HUNTERVAULT_HOME:-$HOME/.local/share/huntervault}" && echo "✓ Data deleted."
else
  echo "  Data kept in ${HUNTERVAULT_HOME:-$HOME/.local/share/huntervault}"
fi
