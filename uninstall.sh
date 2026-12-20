#!/usr/bin/env bash
# Removes the app. Your data (~/.local/share/huntervault) is kept unless you pass --purge.
set -euo pipefail
PREFIX="${PREFIX:-$HOME/.local}"
rm -rf "$PREFIX/share/huntervault-app"
rm -f "$PREFIX/bin/huntervault" "$PREFIX/share/applications/huntervault.desktop" "$PREFIX/share/icons/hicolor/scalable/apps/huntervault.svg"
for size in 48 64 128 256 512; do rm -f "$PREFIX/share/icons/hicolor/${size}x${size}/apps/huntervault.png"; done
DESKTOP_DIR="${DESKTOP_DIR:-$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")}"
if [[ -f "$DESKTOP_DIR/huntervault.desktop" ]] && grep -q '^Name=HunterVault$' "$DESKTOP_DIR/huntervault.desktop"; then rm -f "$DESKTOP_DIR/huntervault.desktop"; fi
echo "✓ HunterVault removed."
if [[ "${1:-}" == "--purge" ]]; then
  read -r -p "Delete ALL data in ${HUNTERVAULT_HOME:-$HOME/.local/share/huntervault}? Type YES: " ok
  [[ "$ok" == "YES" ]] && rm -rf "${HUNTERVAULT_HOME:-$HOME/.local/share/huntervault}" && echo "✓ Data deleted."
else
  echo "  Data kept in ${HUNTERVAULT_HOME:-$HOME/.local/share/huntervault}"
fi
